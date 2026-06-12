"use client";

import React, { useEffect, useMemo, useState } from "react";
import PaymentModal from "./expenses/PaymentModal";
import PaymentHistoryModal from "./expenses/PaymentHistoryModal";
import ExpenseFormModal from "./expenses/ExpenseFormModal";
import { addActivity } from "../lib/activityLog";

type Owner = "Mélissa Paulin" | "Jean Nadeau" | "Nicole Parent";

type Payment = {
  id: number;
  owner: Owner;
  amount: number;
  paidAt: string;
  note?: string;
  receiptName?: string;
  receiptData?: string;
};

type Expense = {
  id: number;
  title: string;
  category: string;
  amount: number;
  date: string;
  payments: Payment[];
};

const EXPENSES_KEY = "varna_expenses";

const owners: Owner[] = ["Mélissa Paulin", "Jean Nadeau", "Nicole Parent"];

const emptyAmounts: Record<Owner, string> = {
  "Mélissa Paulin": "",
  "Jean Nadeau": "",
  "Nicole Parent": "",
};

const defaultExpenses: Expense[] = [
  { id: 1, title: "Hypothèque", category: "Obligation mensuelle", amount: 2450, date: "13 juin 2026", payments: [] },
  { id: 2, title: "Frais de condo", category: "Obligation mensuelle", amount: 320.41, date: "1 juin 2026", payments: [] },
  { id: 3, title: "Assurance habitation", category: "Obligation mensuelle", amount: 44.42, date: "1 juin 2026", payments: [] },
];

export default function ExpensesManager() {
  const [expenses, setExpenses] = useState<Expense[]>(defaultExpenses);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [showAllOthers, setShowAllOthers] = useState(false);
  const [showPaidExpenses, setShowPaidExpenses] = useState(false);

  const [selectedExpenseId, setSelectedExpenseId] = useState<number | null>(null);
  const [editingPaymentId, setEditingPaymentId] = useState<number | null>(null);
  const [editingExpenseId, setEditingExpenseId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Autre");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");

  const [paymentOwners, setPaymentOwners] = useState<Owner[]>([]);
  const [paymentPerOwner, setPaymentPerOwner] = useState<Record<Owner, string>>(emptyAmounts);
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentNote, setPaymentNote] = useState("");
  const [paymentReceiptName, setPaymentReceiptName] = useState("");
  const [paymentReceiptData, setPaymentReceiptData] = useState("");

  useEffect(() => {
    loadExpenses();
  }, []);

  const saveExpenses = (updated: Expense[]) => {
    setExpenses(updated);
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("varna-payments-updated"));
  };

  const loadExpenses = () => {
    try {
      const saved = localStorage.getItem(EXPENSES_KEY);

      if (!saved) {
        saveExpenses(defaultExpenses);
        return;
      }

      const parsed = JSON.parse(saved) as Expense[];

      setExpenses(
        parsed.map((expense) => ({
          ...expense,
          payments: (expense.payments || []).map((payment) => ({
            ...payment,
            paidAt: payment.paidAt || new Date().toISOString(),
            note: payment.note || "",
            receiptName: payment.receiptName || "",
            receiptData: payment.receiptData || "",
          })),
        }))
      );
    } catch {
      setExpenses(defaultExpenses);
    }
  };

  const fmt = (value: number) =>
    new Intl.NumberFormat("fr-CA", {
      style: "currency",
      currency: "CAD",
    }).format(value);

  const cleanMoney = (value: string) => Number(value.replace(",", "."));

  const formatDate = (value: string) => {
    if (!value) return "";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;

    return parsed.toLocaleDateString("fr-CA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const parseExpenseDate = (value: string) => {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;

    const months: Record<string, number> = {
      janvier: 0,
      février: 1,
      fevrier: 1,
      mars: 2,
      avril: 3,
      mai: 4,
      juin: 5,
      juillet: 6,
      août: 7,
      aout: 7,
      septembre: 8,
      octobre: 9,
      novembre: 10,
      décembre: 11,
      decembre: 11,
    };

    const parts = value.toLowerCase().split(" ");
    const day = Number(parts[0]);
    const month = months[parts[1]];
    const year = Number(parts[2]);

    if (!day || month === undefined || !year) return null;

    return new Date(year, month, day);
  };

  const dateInputValue = (value?: string) => {
    if (!value) return new Date().toISOString().slice(0, 10);

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return new Date().toISOString().slice(0, 10);

    return parsed.toISOString().slice(0, 10);
  };

  const selectedExpense = expenses.find((expense) => expense.id === selectedExpenseId);

  const getPaidTotal = (expense: Expense) =>
    expense.payments.reduce((sum, payment) => sum + payment.amount, 0);

  const getRemaining = (expense: Expense) => Math.max(expense.amount - getPaidTotal(expense), 0);

  const isPaid = (expense: Expense) => getRemaining(expense) <= 0;

  const recurringExpenses = useMemo(
    () => expenses.filter((expense) => expense.category === "Obligation mensuelle"),
    [expenses]
  );

  const otherExpenses = useMemo(
    () => expenses.filter((expense) => expense.category !== "Obligation mensuelle"),
    [expenses]
  );

  const visibleRecurringExpenses = showPaidExpenses
    ? recurringExpenses
    : recurringExpenses.filter((expense) => !isPaid(expense));

  const filteredOtherExpenses = showPaidExpenses
    ? otherExpenses
    : otherExpenses.filter((expense) => !isPaid(expense));

  const visibleOtherExpenses = showAllOthers
    ? filteredOtherExpenses
    : filteredOtherExpenses.slice(0, 5);

  const archivedPaidCount = expenses.filter(isPaid).length;

  const totalRecurring = recurringExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalOthers = otherExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalAll = totalRecurring + totalOthers;

  const getLatestPayment = (expense: Expense) =>
    [...expense.payments].sort(
      (a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime()
    )[0];

  const getSmartStatus = (expense: Expense) => {
    const paidTotal = getPaidTotal(expense);
    const remaining = getRemaining(expense);

    if (paidTotal >= expense.amount) return { label: "Payé", className: "status-green" };
    if (paidTotal > 0 && remaining > 0) return { label: "Partiel", className: "status-blue" };

    const dueDate = parseExpenseDate(expense.date);
    if (!dueDate) return { label: "À payer", className: "status-orange" };

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);

    const daysUntilDue = Math.ceil(
      (dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntilDue < 0) return { label: "En retard", className: "status-red" };
    if (daysUntilDue <= 5) return { label: "À payer", className: "status-orange" };

    return { label: "À venir", className: "status-muted" };
  };

  const openAddExpenseModal = () => {
    setEditingExpenseId(null);
    setTitle("");
    setCategory("Autre");
    setAmount("");
    setDate("");
    setExpenseModalOpen(true);
  };

  const openEditExpenseModal = (expense: Expense) => {
    setEditingExpenseId(expense.id);
    setTitle(expense.title);
    setCategory(expense.category);
    setAmount(String(expense.amount).replace(".", ","));
    setDate(dateInputValue(expense.date));
    setExpenseModalOpen(true);
  };

  const closeExpenseModal = () => {
    setExpenseModalOpen(false);
    setEditingExpenseId(null);
    setTitle("");
    setCategory("Autre");
    setAmount("");
    setDate("");
  };

  const saveExpenseForm = () => {
    const cleanAmount = cleanMoney(amount);

    if (!title.trim() || !cleanAmount || !date) {
      alert("Remplis la description, le montant et la date.");
      return;
    }

    if (editingExpenseId) {
      const updated = expenses.map((expense) =>
        expense.id === editingExpenseId
          ? {
              ...expense,
              title: title.trim(),
              category,
              amount: Math.round(cleanAmount * 100) / 100,
              date,
            }
          : expense
      );

      saveExpenses(updated);

      addActivity({
        type: "expense",
        title: "Dépense modifiée",
        description: title.trim(),
      });

      closeExpenseModal();
      return;
    }

    const newExpense: Expense = {
      id: Date.now(),
      title: title.trim(),
      category,
      amount: Math.round(cleanAmount * 100) / 100,
      date,
      payments: [],
    };

    saveExpenses([newExpense, ...expenses]);

    addActivity({
      type: "expense",
      title: "Dépense ajoutée",
      description: `${newExpense.title} · ${fmt(newExpense.amount)}`,
    });

    closeExpenseModal();

    saveExpenses([duplicated, ...expenses]);

    addActivity({
      type: "expense",
      title: "Dépense dupliquée",
      description: duplicated.title,
    });
  };

  const handleReceiptUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setPaymentReceiptName(file.name);
      setPaymentReceiptData(String(reader.result));
    };

    reader.readAsDataURL(file);
  };

  const openPaymentModal = (expenseId: number, payment?: Payment) => {
    setSelectedExpenseId(expenseId);
    setEditingPaymentId(payment?.id ?? null);
    setPaymentOwners(payment ? [payment.owner] : []);
    setPaymentPerOwner(
      payment ? { ...emptyAmounts, [payment.owner]: String(payment.amount) } : emptyAmounts
    );
    setPaymentDate(dateInputValue(payment?.paidAt));
    setPaymentNote(payment?.note ?? "");
    setPaymentReceiptName(payment?.receiptName ?? "");
    setPaymentReceiptData(payment?.receiptData ?? "");
    setPaymentModalOpen(true);
  };

  const openHistory = (expenseId: number) => {
    setSelectedExpenseId(expenseId);
    setHistoryModalOpen(true);
  };

  const toggleOwner = (owner: Owner) => {
    setPaymentOwners((current) =>
      current.includes(owner) ? current.filter((item) => item !== owner) : [...current, owner]
    );
  };

  const savePayment = () => {
    if (!selectedExpenseId || paymentOwners.length === 0) {
      alert("Sélectionne au moins une personne.");
      return;
    }

    const paidAt = new Date(`${paymentDate}T00:00:00`).toISOString();

    const paymentsFromForm = paymentOwners
      .map((owner, index) => {
        const cleanAmount = cleanMoney(paymentPerOwner[owner] || "");
        if (!cleanAmount) return null;

        return {
          id: editingPaymentId && paymentOwners.length === 1 ? editingPaymentId : Date.now() + index,
          owner,
          amount: Math.round(cleanAmount * 100) / 100,
          paidAt,
          note: paymentNote.trim(),
          receiptName: paymentReceiptName,
          receiptData: paymentReceiptData,
        };
      })
      .filter(Boolean) as Payment[];

    if (paymentsFromForm.length === 0) {
      alert("Inscris au moins un montant payé.");
      return;
    }

    const updated = expenses.map((expense) => {
      if (expense.id !== selectedExpenseId) return expense;

      const remainingPayments = editingPaymentId
        ? expense.payments.filter((payment) => payment.id !== editingPaymentId)
        : expense.payments;

      return {
        ...expense,
        payments: [...remainingPayments, ...paymentsFromForm],
      };
    });

    saveExpenses(updated);

    addActivity({
      type: "payment",
      title: editingPaymentId ? "Paiement modifié" : "Paiement ajouté",
      description: `${selectedExpense?.title || "Dépense"} · ${paymentsFromForm
        .map((payment) => `${payment.owner} ${fmt(payment.amount)}`)
        .join(", ")}`,
    });

    resetPaymentModal();
  };

  const resetPaymentModal = () => {
    setPaymentModalOpen(false);
    setSelectedExpenseId(null);
    setEditingPaymentId(null);
    setPaymentOwners([]);
    setPaymentPerOwner(emptyAmounts);
    setPaymentDate(new Date().toISOString().slice(0, 10));
    setPaymentNote("");
    setPaymentReceiptName("");
    setPaymentReceiptData("");
  };

  const deletePayment = (expenseId: number, paymentId: number) => {
    const expense = expenses.find((item) => item.id === expenseId);
    const payment = expense?.payments.find((item) => item.id === paymentId);

    saveExpenses(
      expenses.map((expense) =>
        expense.id === expenseId
          ? {
              ...expense,
              payments: expense.payments.filter((payment) => payment.id !== paymentId),
            }
          : expense
      )
    );

    addActivity({
      type: "payment",
      title: "Paiement retiré",
      description: `${expense?.title || "Dépense"} · ${payment?.owner || ""}`,
    });
  };

  const editPaymentFromHistory = (payment: Payment) => {
    if (!selectedExpense) return;

    setHistoryModalOpen(false);

    setTimeout(() => {
      openPaymentModal(selectedExpense.id, payment);
    }, 120);
  };
  const deleteExpense = (expenseId: number) => {
  const expense = expenses.find((item) => item.id === expenseId);

  if (!expense) return;

  const confirmed = window.confirm(
    `Supprimer définitivement "${expense.title}" et tous ses paiements liés ?`
  );

  if (!confirmed) return;

  saveExpenses(
    expenses.filter((item) => item.id !== expenseId)
  );

  addActivity({
    type: "expense",
    title: "Dépense supprimée",
    description: expense.title,
  });
};

  return (
    <section className="expenses-page">
      <div className="expenses-hero">
        <div>
          <p className="eyebrow">Dépenses</p>
          <h2>Dépenses</h2>
          <p>Gérez vos paiements récurrents et vos autres dépenses facilement.</p>
        </div>

        <div className="expenses-hero-actions">
          <button
            className={`archive-toggle ${showPaidExpenses ? "active" : ""}`}
            onClick={() => setShowPaidExpenses((current) => !current)}
          >
            {showPaidExpenses
              ? "Masquer les payées"
              : `Afficher les payées (${archivedPaidCount})`}
          </button>

          <button className="primary-button" onClick={openAddExpenseModal}>
            + Ajouter une dépense
          </button>
        </div>
      </div>

      <div className="expenses-kpis">
        <div className="expense-kpi-card green">
          <div className="kpi-icon">📈</div>
          <div>
            <span>Total dépenses ce mois</span>
            <strong>{fmt(totalAll)}</strong>
            <small>Toutes dépenses confondues</small>
          </div>
        </div>

        <div className="expense-kpi-card orange">
          <div className="kpi-icon">🧾</div>
          <div>
            <span>Paiements récurrents</span>
            <strong>{fmt(totalRecurring)}</strong>
            <small>{recurringExpenses.length} paiements</small>
          </div>
        </div>

        <div className="expense-kpi-card blue">
          <div className="kpi-icon">💳</div>
          <div>
            <span>Autres dépenses</span>
            <strong>{fmt(totalOthers)}</strong>
            <small>{otherExpenses.length} dépenses</small>
          </div>
        </div>
      </div>

      <div className="expenses-layout">
        <section className="expense-section-card">
          <div className="expense-section-header">
            <h3>
              Paiements récurrents <span className="count-pill">{visibleRecurringExpenses.length}</span>
            </h3>

            <button className="secondary-button compact" onClick={openAddExpenseModal}>
              + Ajouter
            </button>
          </div>

          <div className="recurring-list">
            {visibleRecurringExpenses.length === 0 ? (
              <div className="smart-empty">
                <div className="smart-empty-icon">💳</div>
                <strong>Aucun paiement actif</strong>
                <p>
                  Tous les paiements visibles ont été réglés ou archivés automatiquement.
                  Active “Afficher les payées” pour voir l’historique complet.
                </p>
                <button onClick={() => setShowPaidExpenses(true)}>
                  Afficher les dépenses payées
                </button>
              </div>
            ) : (
              visibleRecurringExpenses.map((expense, index) => {
                const paidTotal = getPaidTotal(expense);
                const remaining = getRemaining(expense);
                const latestPayment = getLatestPayment(expense);
                const status = getSmartStatus(expense);

                return (
                  <div className={`recurring-card tone-${index}`} key={expense.id}>
                    <div className="recurring-icon">
                      {expense.title === "Hypothèque"
                        ? "🏠"
                        : expense.title === "Frais de condo"
                          ? "🏢"
                          : "🛡️"}
                    </div>

                    <div className="recurring-info">
                      <strong>{expense.title}</strong>
                      <span>Échéance : {expense.date}</span>

                      <div className="recurring-status">
                        <span className={status.className}>{status.label}</span>
                        {latestPayment && <small>Dernier : {formatDate(latestPayment.paidAt)}</small>}
                      </div>
                    </div>

                    <div className="recurring-amount">
                      <strong>{fmt(expense.amount)}</strong>
                      <small>Payé {fmt(paidTotal)}</small>
                      <small>Reste {fmt(remaining)}</small>
                    </div>

                    <div className="recurring-actions">
                      <button
  type="button"
  className="delete-small"
  onClick={() => deleteExpense(expense.id)}
>
  Supprimer
</button>
                      <button
                        type="button"
                        className="edit-payment-button"
                        onClick={() => openPaymentModal(expense.id)}
                      >
                        Paiement
                      </button>

                      <button
                        type="button"
                        className="secondary-button compact"
                        onClick={() => openEditExpenseModal(expense)}
                      >
                        Modifier
                      </button>

                      <button
                        type="button"
                        className="kebab-button"
                        onClick={() => openHistory(expense.id)}
                      >
                        ⋮
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="expense-section-card">
          <div className="expense-section-header">
            <h3>
              Autres dépenses <span className="count-pill">{filteredOtherExpenses.length}</span>
            </h3>

            <button className="secondary-button compact" onClick={openAddExpenseModal}>
              + Ajouter
            </button>
          </div>

          <div className="other-summary-card">
            <div className="other-icon">📊</div>

            <div>
              <span>Total autres dépenses ce mois</span>
              <strong>{fmt(totalOthers)}</strong>
            </div>

            <small>{archivedPaidCount} dépense(s) payée(s) masquée(s)</small>
          </div>

          <div className="other-list">
  {visibleOtherExpenses.length === 0 ? (
    <div className="smart-empty">
      <div className="smart-empty-icon">🧾</div>

      <strong>Aucune autre dépense active</strong>

      <p>
        Ajoute une nouvelle dépense, une facture ponctuelle ou affiche les
        dépenses archivées automatiquement.
      </p>

      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        <button onClick={openAddExpenseModal}>Ajouter une dépense</button>
        <button onClick={() => setShowPaidExpenses(true)}>Voir les archivées</button>
      </div>
    </div>
  ) : (
    visibleOtherExpenses.map((expense) => {
      const paidTotal = getPaidTotal(expense);
      const remaining = getRemaining(expense);
      const status = getSmartStatus(expense);

      return (
        <div className="other-row" key={expense.id}>
          <div className="other-left">
            <div className="other-icon-small">🧾</div>

            <div className="other-main">
              <div className="other-topline">
                <strong>{expense.title}</strong>
                <small className={status.className}>{status.label}</small>
              </div>

              <span className="other-date">{formatDate(expense.date)}</span>
            </div>
          </div>

          <div className="other-right">
            <div className="other-amount-stack">
              <em>{fmt(expense.amount)}</em>
              <small>Payé {fmt(paidTotal)}</small>
              <small>Reste {fmt(remaining)}</small>
            </div>

            <div className="other-row-actions">
              <button
                type="button"
                className="edit-payment-button"
                onClick={() => openPaymentModal(expense.id)}
              >
                Paiement
              </button>

              <button
                type="button"
                className="secondary-button compact"
                onClick={() => openEditExpenseModal(expense)}
              >
                Modifier
              </button>

              <button
                type="button"
                className="delete-small"
                onClick={() => deleteExpense(expense.id)}
              >
                Supprimer
              </button>

              <button
                type="button"
                className="secondary-button compact"
                onClick={() => openHistory(expense.id)}
              >
                Reçus
              </button>
            </div>
          </div>
        </div>
      );
    })
  )}
</div>
          {filteredOtherExpenses.length > 5 && (
            <div className="other-footer">
              <button type="button" onClick={() => setShowAllOthers((current) => !current)}>
                {showAllOthers
                  ? "Réduire la liste"
                  : `Voir les ${filteredOtherExpenses.length - 5} autres dépenses`}
              </button>
            </div>
          )}
        </section>
      </div>

      {expenseModalOpen && (
        <ExpenseFormModal
          mode={editingExpenseId ? "edit" : "add"}
          title={title}
          category={category}
          amount={amount}
          date={date}
          onClose={closeExpenseModal}
          onSave={saveExpenseForm}
          onTitleChange={setTitle}
          onCategoryChange={setCategory}
          onAmountChange={setAmount}
          onDateChange={setDate}
        />
      )}

      {paymentModalOpen && selectedExpense && (
        <PaymentModal
          selectedExpense={selectedExpense}
          editingPaymentId={editingPaymentId}
          paymentDate={paymentDate}
          paymentNote={paymentNote}
          paymentOwners={paymentOwners}
          paymentPerOwner={paymentPerOwner}
          paymentReceiptName={paymentReceiptName}
          paymentReceiptData={paymentReceiptData}
          owners={owners}
          fmt={fmt}
          onClose={resetPaymentModal}
          onSave={savePayment}
          onToggleOwner={toggleOwner}
          onPaymentDateChange={setPaymentDate}
          onPaymentNoteChange={setPaymentNote}
          onPaymentAmountChange={(owner, value) =>
            setPaymentPerOwner((current) => ({
              ...current,
              [owner]: value,
            }))
          }
          onSetQuickPayment={(quickOwners, quickAmounts) => {
            setPaymentOwners(quickOwners);
            setPaymentPerOwner(quickAmounts);
          }}
          onReceiptUpload={handleReceiptUpload}
        />
      )}

      {historyModalOpen && selectedExpense && (
        <PaymentHistoryModal
          selectedExpense={selectedExpense}
          fmt={fmt}
          formatDate={formatDate}
          onClose={() => setHistoryModalOpen(false)}
          onEditPayment={editPaymentFromHistory}
          onDeletePayment={(paymentId) => deletePayment(selectedExpense.id, paymentId)}
        />
      )}
    </section>
  );
}