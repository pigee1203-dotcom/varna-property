"use client";

import React, { useEffect, useMemo, useState } from "react";

type StoredPayment = {
  amount: number;
};

type StoredExpense = {
  title: string;
  payments?: StoredPayment[];
};

export default function PaymentCard({
  icon,
  title,
  amount,
  day,
  fmt,
  minStart,
}: {
  icon: string;
  title: string;
  amount: number;
  day: number;
  fmt: (value: number) => string;
  minStart?: Date;
}) {
  const [expenses, setExpenses] = useState<StoredExpense[]>([]);

  useEffect(() => {
    const loadExpenses = () => {
      try {
        const saved = window.localStorage.getItem("varna_expenses");
        setExpenses(saved ? JSON.parse(saved) : []);
      } catch {
        setExpenses([]);
      }
    };

    loadExpenses();

    window.addEventListener("varna-payments-updated", loadExpenses);
    window.addEventListener("storage", loadExpenses);

    return () => {
      window.removeEventListener("varna-payments-updated", loadExpenses);
      window.removeEventListener("storage", loadExpenses);
    };
  }, []);

  const today = useMemo(() => new Date(), []);

  const baseDate =
    minStart ?? new Date(today.getFullYear(), today.getMonth(), day);

  const matchingExpense = expenses.find((expense) => expense.title === title);

  const totalPaid =
    matchingExpense?.payments?.reduce((sum, payment) => sum + payment.amount, 0) ?? 0;

  const paidMonths = Math.floor((totalPaid + 0.01) / amount);

  const currentDue = new Date(baseDate);
  currentDue.setMonth(baseDate.getMonth() + paidMonths);

  const remainingThisCycle = amount - (totalPaid % amount);

  const displayAmount =
    remainingThisCycle === amount || remainingThisCycle < 0.01
      ? amount
      : remainingThisCycle;

  const dueLabel = currentDue.toLocaleDateString("fr-CA", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const msPerDay = 1000 * 60 * 60 * 24;
  const todayStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const days = Math.ceil((currentDue.getTime() - todayStart.getTime()) / msPerDay);

  let statusClass = "due-later";
  let statusText = `Dans ${days} jour${days > 1 ? "s" : ""}`;

  if (days < 0) {
    statusClass = "overdue";
    statusText = `En retard de ${Math.abs(days)} jour${Math.abs(days) > 1 ? "s" : ""}`;
  } else if (days <= 3) {
    statusClass = "due-soon";
    statusText = days === 0 ? "Aujourd’hui" : `Dans ${days} jour${days > 1 ? "s" : ""}`;
  }

  return (
    <div className={`payment-row ${statusClass}`}>
      <div className="payment-icon">{icon}</div>

      <div className="payment-name">
        <strong>{title}</strong>
        <span>Échéance : {dueLabel}</span>
      </div>

      <div className="payment-amount">{fmt(displayAmount)}</div>

      <div className="payment-badge">
        {displayAmount < amount ? "Partiel" : "À payer"}
      </div>

      <div className="payment-eta">{statusText}</div>

      <button
        type="button"
        className="confirm-button"
        onClick={() => {
          window.localStorage.setItem(
            "varna_pending_payment",
            JSON.stringify({
              title,
              amount: displayAmount,
              dueDate: currentDue.toISOString(),
            })
          );

          window.location.hash = "expenses";
          window.dispatchEvent(new Event("open-expense-payment"));
        }}
      >
        Confirmer
      </button>
    </div>
  );
}