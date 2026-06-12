"use client";

import React, { useEffect, useMemo, useState } from "react";
import dash from "../components/Dashboard.module.css";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import ExpensesManager from "../components/ExpensesManager";
import InfoManager from "../components/InfoManager";
import GlobalSearch from "../components/GlobalSearch";
import FloatingActions from "../components/FloatingActions";

import { generateAlerts } from "../lib/alerts";
import { generateMonthSummary } from "../lib/monthSummary";
import { calculateOwnerStats, type Owner, type Expense } from "../lib/ownerCalculations";
import { addActivity, getActivities, type ActivityItem } from "../lib/activityLog";

type Tab = "dashboard" | "mortgage" | "expenses" | "documents" | "owners" | "infos";

type SavedDocument = {
  id: number;
  name: string;
  type: string;
  size: string;
  date: string;
};

type DashboardContact = {
  id: string;
  name: string;
  role?: string;
  company?: string;
  phone?: string;
  email?: string;
  notes?: string;
};

type DashboardInfo = {
  id: string;
  title: string;
  category?: string;
  value?: string;
  notes?: string;
};

const EXPENSES_KEY = "varna_expenses";
const DOCUMENTS_KEY = "varna_property_documents";
const CONTACTS_KEY = "varna_property_contacts";
const INFOS_KEY = "varna_property_important_infos";

const mortgageStart = 495081.55;
const mortgageRate = 4.34;
const mortgagePayment = 2450;
const mortgagePaymentDay = 13;

export default function Home() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [documents, setDocuments] = useState<SavedDocument[]>([]);
  const [contacts, setContacts] = useState<DashboardContact[]>([]);
  const [infos, setInfos] = useState<DashboardInfo[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  const [ownerModalOpen, setOwnerModalOpen] = useState(false);
  const [selectedOwner, setSelectedOwner] = useState<Owner | null>(null);
  const [ownerPayments, setOwnerPayments] = useState<
    { title: string; amount: number; paidAt: string; note: string }[]
  >([]);

  const fmt = (value: number) =>
    new Intl.NumberFormat("fr-CA", {
      style: "currency",
      currency: "CAD",
    }).format(value);

  const loadExpenses = () => {
  try {
    const saved = localStorage.getItem(EXPENSES_KEY);

    if (!saved) {
      setExpenses([]);
      return;
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      setExpenses([]);
      return;
    }

    setExpenses(parsed);
  } catch {
    localStorage.removeItem(EXPENSES_KEY);
    setExpenses([]);
  }
};

  const loadDocuments = () => {
    try {
      const saved = localStorage.getItem(DOCUMENTS_KEY);
      setDocuments(saved ? JSON.parse(saved) : []);
    } catch {
      setDocuments([]);
    }
  };

  const loadContactsAndInfos = () => {
    try {
      const savedContacts = localStorage.getItem(CONTACTS_KEY);
      const savedInfos = localStorage.getItem(INFOS_KEY);

      setContacts(savedContacts ? JSON.parse(savedContacts) : []);
      setInfos(savedInfos ? JSON.parse(savedInfos) : []);
    } catch {
      setContacts([]);
      setInfos([]);
    }
  };

  const loadActivities = () => {
    try {
      setActivities(getActivities());
    } catch {
      setActivities([]);
    }
  };

  useEffect(() => {
    const refreshAll = () => {
      loadExpenses();
      loadDocuments();
      loadContactsAndInfos();
      loadActivities();
    };

    refreshAll();

    window.addEventListener("storage", refreshAll);
    window.addEventListener("varna-payments-updated", refreshAll);
    window.addEventListener("varna-documents-updated", refreshAll);
    window.addEventListener("varna-infos-updated", refreshAll);
    window.addEventListener("varna-activity-updated", refreshAll);

    return () => {
      window.removeEventListener("storage", refreshAll);
      window.removeEventListener("varna-payments-updated", refreshAll);
      window.removeEventListener("varna-documents-updated", refreshAll);
      window.removeEventListener("varna-infos-updated", refreshAll);
      window.removeEventListener("varna-activity-updated", refreshAll);
    };
  }, []);

  

  useEffect(() => {
  try {
    localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(documents));
  } catch {
    alert("Le stockage local est plein. Supprime quelques documents de la liste.");
  }
}, [documents]);

  const recurringExpenses = useMemo(
    () => expenses.filter((expense) => expense.category === "Obligation mensuelle"),
    [expenses]
  );

  const ownerStats = useMemo(() => calculateOwnerStats(expenses), [expenses]);
  const alerts = useMemo(() => generateAlerts(expenses), [expenses]);
  const monthSummary = useMemo(() => generateMonthSummary(expenses), [expenses]);

  const searchItems = useMemo(() => {
    return [
      ...expenses.map((expense) => ({
        id: String(expense.id),
        type: "Dépense" as const,
        title: expense.title,
        subtitle: `${expense.category} · ${fmt(expense.amount)}`,
        onClick: () => setTab("expenses"),
      })),

      ...documents.map((doc) => ({
        id: String(doc.id),
        type: "Document" as const,
        title: doc.name,
        subtitle: `${doc.size} · ${doc.date}`,
        onClick: () => setTab("documents"),
      })),

      ...contacts.map((contact) => ({
        id: contact.id,
        type: "Contact" as const,
        title: contact.name,
        subtitle: contact.role || contact.company || contact.phone || "Contact",
        onClick: () => setTab("infos"),
      })),

      ...infos.map((info) => ({
        id: info.id,
        type: "Info" as const,
        title: info.title,
        subtitle: info.value || info.category || "Information",
        onClick: () => setTab("infos"),
      })),
    ];
  }, [expenses, documents, contacts, infos]);

  const mortgageExpense = recurringExpenses.find((expense) => expense.title === "Hypothèque");
  const condoExpense = recurringExpenses.find((expense) => expense.title === "Frais de condo");
  const insuranceExpense = recurringExpenses.find(
    (expense) => expense.title === "Assurance habitation"
  );

  const realMortgageAmount = mortgageExpense?.amount ?? mortgagePayment;
  const realCondoFee = condoExpense?.amount ?? 0;

  const getPaidTotal = (expense: Expense) =>
    expense.payments?.reduce((sum, payment) => sum + payment.amount, 0) || 0;

  const getRemaining = (expense: Expense) => Math.max(expense.amount - getPaidTotal(expense), 0);

  const nextPaymentsToConfirm = useMemo(() => {
    return recurringExpenses.filter((expense) => getRemaining(expense) > 0);
  }, [recurringExpenses]);

  const nextPayment = nextPaymentsToConfirm[0];

  const monthlyRate = mortgageRate / 100 / 12;
  const now = new Date();
  const june13ThisYear = new Date(now.getFullYear(), 5, 13);
  let scheduleStart = new Date(now.getFullYear(), now.getMonth(), mortgagePaymentDay);

  if (scheduleStart < june13ThisYear) {
    scheduleStart = new Date(now.getFullYear(), 5, mortgagePaymentDay);
  }

  const mortgageSchedule = Array.from({ length: 12 }).reduce<
    { month: number; payment: number; interest: number; capital: number; balance: number; date: string }[]
  >((list, _, index) => {
    const previousBalance = index === 0 ? mortgageStart : list[index - 1].balance;
    const interest = previousBalance * monthlyRate;
    const capital = mortgagePayment - interest;
    const balance = Math.max(previousBalance - capital, 0);

    const year = scheduleStart.getFullYear();
    const month = scheduleStart.getMonth() + index;
    const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
    const day = Math.min(mortgagePaymentDay, lastDayOfMonth);
    const date = new Date(year, month, day);

    list.push({
      month: index + 1,
      payment: mortgagePayment,
      interest,
      capital,
      balance,
      date: date.toLocaleDateString("fr-CA", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }),
    });

    return list;
  }, []);

  const openOwnerDetails = (owner: Owner) => {
    const payments: { title: string; amount: number; paidAt: string; note: string }[] = [];

    expenses.forEach((expense) => {
      expense.payments?.forEach((payment) => {
        if (payment.owner === owner) {
          payments.push({
            title: expense.title,
            amount: payment.amount,
            paidAt: payment.paidAt || new Date().toISOString(),
            note: payment.note || "",
          });
        }
      });
    });

    setSelectedOwner(owner);
    setOwnerPayments(payments);
    setOwnerModalOpen(true);
  };

  const openExpensesTab = () => {
    setTab("expenses");
  };

  const importDocuments = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    const importedDocs: SavedDocument[] = files.map((file) => ({
      id: Date.now() + Math.random(),
      name: file.name,
      type: file.type || "Document",
      size: `${Math.round(file.size / 1024)} Ko`,
      date: new Date().toLocaleDateString("fr-CA"),
    }));

    setDocuments((current) => [...importedDocs, ...current]);
    event.target.value = "";

    addActivity({
      type: "document",
      title: "Document importé",
      description: `${importedDocs.length} document(s) ajouté(s)`,
    });
  };

  const deleteDocument = (id: number) => {
    const deleted = documents.find((doc) => doc.id === id);

    setDocuments((current) => current.filter((doc) => doc.id !== id));

    addActivity({
      type: "document",
      title: "Document supprimé",
      description: deleted?.name || "Document retiré",
    });
  };

  return (
    <main className="app-shell">
      <Sidebar tab={tab} setTab={setTab} />

      <section className="content">
        <Topbar title={getTitle(tab)} />
        <GlobalSearch items={searchItems} />

        {tab === "dashboard" && (
          <section className={dash.dashboardPage}>
            <section className={dash.kpiGrid}>
              <DashboardKpi icon="🏠" tone="purple" label="Hypothèque" value={fmt(realMortgageAmount)} note="Montant réel suivi" />
              <DashboardKpi icon="🗓️" tone="orange" label="Prochain paiement" value={fmt(nextPayment?.amount || 0)} note={nextPayment?.date || "Aucun paiement à confirmer"} />
              <DashboardKpi icon="🏢" tone="blue" label="Frais de condo" value={fmt(realCondoFee)} note={condoExpense?.date || "Aucune donnée"} />
              <DashboardKpi icon="📋" tone="lilac" label="Documents" value={`${documents.length}`} note="Importés" />
            </section>


            <section className={dash.summaryPanel}>
              <button
  type="button"
  className={`${dash.summaryActionCard} ${monthSummary.lateCount > 0 ? dash.lateCard : ""}`}
  onClick={() => setTab("expenses")}
>
  <strong>{monthSummary.lateCount}</strong>
  <span>En retard</span>
</button>

              <div>
                <strong>{fmt(monthSummary.totalRemaining)}</strong>
                <span>Reste à payer</span>
              </div>

              <div>
                <strong>{monthSummary.lateCount}</strong>
                <span>En retard</span>
              </div>

              <div>
                <strong>{monthSummary.topPayer ? monthSummary.topPayer.split(" ")[0] : "Aucun"}</strong>
                <span>Plus gros payeur</span>
              </div>
            </section>

            <section className={dash.overviewGrid}>
              <section className={dash.panel}>
                <div className={dash.panelTitle}>
                  <div className={dash.panelTitleIcon}>👥</div>
                  <div>
                    <h3>Balances des copropriétaires</h3>
                    <p>Paiements confirmés par personne.</p>
                  </div>
                </div>

                <div className={dash.ownerList}>
                  {ownerStats.map((stat) => (
                    <button
                      type="button"
                      className={dash.ownerRow}
                      key={stat.owner}
                      onClick={() => openOwnerDetails(stat.owner)}
                    >
                      <div className={dash.ownerAvatar}>
                        {stat.owner.split(" ").map((part) => part[0]).join("")}
                      </div>

                      <div>
                        <strong>{stat.owner}</strong>
                        <span>{stat.status} : {fmt(Math.abs(stat.balance))}</span>
                      </div>

                      <em>{fmt(stat.paid)}</em>
                      <b>›</b>
                    </button>
                  ))}
                </div>
              </section>

              <section className={dash.panel}>
                <div className={dash.panelHeader}>
                  <div className={dash.panelTitle}>
                    <div className={dash.panelTitleIcon}>📒</div>
                    <div>
                      <h3>Infos & contacts</h3>
                      <p>Aperçu rapide de tes contacts et références.</p>
                    </div>
                  </div>

                  <button className={dash.openButton} onClick={() => setTab("infos")}>
                    Ouvrir
                  </button>
                </div>

                <div className={dash.quickStats}>
                  <div>
                    <div className={`${dash.quickIcon} ${dash.purple}`}>👥</div>
                    <strong>{contacts.length}</strong>
                    <span>Contacts</span>
                    <small>Enregistrés</small>
                  </div>

                  <div>
                    <div className={`${dash.quickIcon} ${dash.blue}`}>📄</div>
                    <strong>{infos.length}</strong>
                    <span>Infos</span>
                    <small>Importantes</small>
                  </div>

                  <div>
                    <div className={`${dash.quickIcon} ${dash.orange}`}>⭐</div>
                    <strong>{contacts.length + infos.length}</strong>
                    <span>Total</span>
                    <small>Références</small>
                  </div>
                </div>
              </section>
            </section>

            <section className={dash.panel}>
              <div className={dash.panelTitle}>
                <div className={dash.panelTitleIcon}>🕘</div>
                <div>
                  <h3>Centre d’activité</h3>
                  <p>Dernières actions enregistrées dans l’application.</p>
                </div>
              </div>

              <div className={dash.activityList}>
                {activities.length === 0 ? (
                  <div className="smart-empty">
                    <div className="smart-empty-icon">🕘</div>
                    <strong>Aucune activité encore</strong>
                    <p>Les paiements, dépenses, documents, contacts et infos ajoutés vont apparaître ici automatiquement.</p>
                  </div>
                ) : (
                  activities.slice(0, 5).map((activity) => (
                    <div className={dash.activityRow} key={activity.id}>
                      <div className={dash.activityIcon}>
                        {activity.type === "payment"
                          ? "💳"
                          : activity.type === "expense"
                            ? "🧾"
                            : activity.type === "document"
                              ? "📄"
                              : activity.type === "contact"
                                ? "👤"
                                : activity.type === "info"
                                  ? "📌"
                                  : "⚙️"}
                      </div>

                      <div>
                        <strong>{activity.title}</strong>
                        {activity.description && <span>{activity.description}</span>}
                      </div>

                      <small>
                        {new Date(activity.date).toLocaleDateString("fr-CA", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </small>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className={`${dash.panel} ${dash.paymentPanel}`}>
              <div className={dash.panelTitle}>
                <div className={dash.panelTitleIcon}>🗓️</div>
                <div>
                  <h3>Paiements récurrents à confirmer</h3>
                  <p>Clique sur une ligne pour ouvrir l’onglet Dépenses.</p>
                </div>
              </div>

              <div className={dash.paymentTable}>
                <div className={dash.paymentHead}>
                  <span>Date prévue</span>
                  <span>Description</span>
                  <span>Catégorie</span>
                  <span>Montant</span>
                  <span>Statut</span>
                  <span></span>
                </div>

                {nextPaymentsToConfirm.length === 0 ? (
                  <div className={dash.emptyPaymentRow}>Aucun paiement récurrent à confirmer.</div>
                ) : (
                  nextPaymentsToConfirm.map((expense) => (
                    <button className={dash.paymentRow} key={expense.id} onClick={openExpensesTab}>
                      <span>📅 {expense.date}</span>

                      <span>
                        <strong>{expense.title}</strong>
                        <small>Reste à payer : {fmt(getRemaining(expense))}</small>
                      </span>

                      <em>{expense.category}</em>
                      <strong>{fmt(expense.amount)}</strong>
                      <b>{getPaidTotal(expense) > 0 ? "Partiel" : "À confirmer"}</b>
                      <i>›</i>
                    </button>
                  ))
                )}
              </div>
            </section>
          </section>
        )}

        {tab === "mortgage" && (
          <section className="panel">
            <div className="section-title">
              <h3>Suivi hypothécaire</h3>
              <p>Paiement hypothécaire de {fmt(mortgagePayment)} le 13 de chaque mois.</p>
            </div>

            <div className="mortgage-box">
              <div>
                <span>Montant financé</span>
                <strong>{fmt(mortgageStart)}</strong>
              </div>

              <div>
                <span>Paiement hypothécaire</span>
                <strong>{fmt(mortgagePayment)}</strong>
              </div>

              <div>
                <span>Taux d’intérêt</span>
                <strong>{mortgageRate.toString().replace(".", ",")} %</strong>
              </div>
            </div>

            <div className="section-title" style={{ marginTop: 28 }}>
              <h3>Frais récurrents liés</h3>
              <p>Données reprises depuis les dépenses récurrentes.</p>
            </div>

            <div className="mortgage-box">
              <div>
                <span>Frais de condo</span>
                <strong>{fmt(condoExpense?.amount || 0)}</strong>
              </div>

              <div>
                <span>Assurance habitation</span>
                <strong>{fmt(insuranceExpense?.amount || 0)}</strong>
              </div>

              <div>
                <span>Total récurrent</span>
                <strong>{fmt(recurringExpenses.reduce((sum, expense) => sum + expense.amount, 0))}</strong>
              </div>
            </div>

            <div className="section-title" style={{ marginTop: 28 }}>
              <h3>Évolution des 12 prochains paiements hypothécaires</h3>
              <p>Capital payé, intérêts et nouveau solde après chaque paiement.</p>
            </div>

            <div className="table">
              {mortgageSchedule.map((row) => (
                <div className="table-row" key={row.month}>
                  <span>{row.date}</span>
                  <span>Intérêt : {fmt(row.interest)}</span>
                  <span>Capital : {fmt(row.capital)}</span>
                  <strong>Solde : {fmt(row.balance)}</strong>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "expenses" && <ExpensesManager />}
        {tab === "infos" && <InfoManager />}

        {tab === "documents" && (
          <section className="panel">
            <div className="section-title">
              <h3>Documents</h3>
              <p>Importez vos contrats, factures, assurances et relevés.</p>
            </div>

            <div className="document-warning">
              Pour l’instant, cette version locale sauvegarde le nom, le type, la date et la taille du document.
            </div>

            <input type="file" multiple onChange={importDocuments} />

            {documents.length === 0 ? (
              <div className="smart-empty">
                <div className="smart-empty-icon">📁</div>
                <strong>Aucun document importé</strong>
                <p>Ajoute tes contrats, assurances, relevés, factures ou documents importants pour les retrouver rapidement dans ton dashboard.</p>

                <label className="primary-button">
                  Importer un document
                  <input type="file" multiple onChange={importDocuments} hidden />
                </label>
              </div>
            ) : (
              <div className="document-grid">
                {documents.map((doc) => (
                  <div className="doc-card" key={doc.id}>
                    <div>📄</div>
                    <strong>{doc.name}</strong>
                    <span>{doc.size} · {doc.date}</span>
                    <span>{doc.type || "Document"}</span>

                    <div className="doc-actions">
                      <button onClick={() => deleteDocument(doc.id)}>Supprimer</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === "owners" && (
          <section className="panel">
            <div className="section-title">
              <h3>Copropriétaires</h3>
              <p>Répartition et suivi des contributions.</p>
            </div>

            <div className="owner-grid">
              {ownerStats.map((stat) => (
                <button type="button" className="owner-card" key={stat.owner} onClick={() => openOwnerDetails(stat.owner)}>
                  <div className="avatar">{stat.owner[0]}</div>
                  <strong>{stat.owner}</strong>
                  <span>Total payé : {fmt(stat.paid)}</span>
                  <span>{stat.status} : {fmt(Math.abs(stat.balance))}</span>
                  <span>{stat.paymentCount} paiement(s)</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </section>

      {ownerModalOpen && (
        <div className="modal-backdrop">
          <div className="expense-modal history-modal">
            <div className="modal-header">
              <div>
                <p className="eyebrow">Paiements confirmés</p>
                <h3>{selectedOwner}</h3>
              </div>

              <button className="modal-close" onClick={() => setOwnerModalOpen(false)}>
                ×
              </button>
            </div>

            <div className="payment-history">
              {ownerPayments.length === 0 ? (
                <div className="empty-placeholder">
                  <strong>Aucun reçu</strong>
                  <p>Aucun paiement enregistré.</p>
                </div>
              ) : (
                ownerPayments.map((payment, index) => (
                  <div className="receipt-card" key={index}>
                    <div className="receipt-top">
                      <div>
                        <strong>{payment.title}</strong>
                        <span>
                          Payé le{" "}
                          {new Date(payment.paidAt).toLocaleDateString("fr-CA", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </span>
                      </div>

                      <strong className="receipt-amount">{fmt(payment.amount)}</strong>
                    </div>

                    {payment.note && <div className="receipt-note">{payment.note}</div>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <FloatingActions setTab={setTab} />
    </main>
  );
}

function getTitle(tab: Tab) {
  const titles: Record<Tab, string> = {
    dashboard: "Tableau de bord",
    mortgage: "Hypothèque",
    expenses: "Dépenses",
    documents: "Documents",
    owners: "Copropriétaires",
    infos: "Infos & contacts",
  };

  return titles[tab];
}

function DashboardKpi({
  icon,
  tone,
  label,
  value,
  note,
}: {
  icon: string;
  tone: "purple" | "orange" | "blue" | "lilac";
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className={dash.kpiCard}>
      <div className={`${dash.kpiIcon} ${dash[tone]}`}>{icon}</div>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>
    </div>
  );
}