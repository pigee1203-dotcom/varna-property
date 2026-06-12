import type { Expense } from "./ownerCalculations";

export type AlertItem = {
  id: string;
  type: "warning" | "danger" | "success";
  title: string;
  description: string;
};

export const generateAlerts = (
  expenses: Expense[]
): AlertItem[] => {
  const alerts: AlertItem[] = [];

  const today = new Date();

  expenses.forEach((expense) => {
    const paid =
      expense.payments?.reduce(
        (sum, payment) => sum + payment.amount,
        0
      ) || 0;

    const remaining = expense.amount - paid;

    if (remaining <= 0) return;

    const parsedDate = new Date(expense.date);

    if (Number.isNaN(parsedDate.getTime())) return;

    const diffDays = Math.ceil(
      (parsedDate.getTime() - today.getTime()) /
        (1000 * 60 * 60 * 24)
    );

    if (diffDays < 0) {
      alerts.push({
        id: `${expense.id}-late`,
        type: "danger",
        title: `${expense.title} en retard`,
        description: `${remaining.toFixed(2)} $ restant à payer`,
      });

      return;
    }

    if (diffDays <= 5) {
      alerts.push({
        id: `${expense.id}-soon`,
        type: "warning",
        title: `${expense.title} bientôt dû`,
        description: `Paiement dans ${diffDays} jour(s)`,
      });
    }
  });

  return alerts;
};