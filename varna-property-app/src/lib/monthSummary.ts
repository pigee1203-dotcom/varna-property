import type { Expense, Owner } from "./ownerCalculations";
import { owners } from "./ownerCalculations";

export type MonthSummary = {
  totalExpenses: number;
  totalPaid: number;
  totalRemaining: number;
  lateCount: number;
  partialCount: number;
  paidCount: number;
  biggestExpenseTitle: string;
  biggestExpenseAmount: number;
  topPayer: Owner | null;
  topPayerAmount: number;
};

const getPaidTotal = (expense: Expense) =>
  expense.payments?.reduce((sum, payment) => sum + payment.amount, 0) || 0;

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

export const generateMonthSummary = (expenses: Expense[]): MonthSummary => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalPaid = expenses.reduce((sum, expense) => sum + getPaidTotal(expense), 0);
  const totalRemaining = Math.max(totalExpenses - totalPaid, 0);

  let lateCount = 0;
  let partialCount = 0;
  let paidCount = 0;

  expenses.forEach((expense) => {
    const paid = getPaidTotal(expense);
    const remaining = expense.amount - paid;
    const dueDate = parseExpenseDate(expense.date);

    if (remaining <= 0) {
      paidCount += 1;
      return;
    }

    if (paid > 0 && remaining > 0) {
      partialCount += 1;
    }

    if (dueDate) {
      dueDate.setHours(0, 0, 0, 0);

      if (dueDate < today) {
        lateCount += 1;
      }
    }
  });

  const biggestExpense = expenses.reduce<Expense | null>((biggest, expense) => {
    if (!biggest) return expense;
    return expense.amount > biggest.amount ? expense : biggest;
  }, null);

  const payerTotals = owners.map((owner) => {
    const paid = expenses.reduce((sum, expense) => {
      const ownerPaid =
        expense.payments?.reduce(
          (paymentSum, payment) =>
            payment.owner === owner ? paymentSum + payment.amount : paymentSum,
          0
        ) || 0;

      return sum + ownerPaid;
    }, 0);

    return { owner, paid };
  });

  const topPayer = payerTotals.reduce<{ owner: Owner; paid: number } | null>(
    (top, current) => {
      if (!top) return current;
      return current.paid > top.paid ? current : top;
    },
    null
  );

  return {
    totalExpenses,
    totalPaid,
    totalRemaining,
    lateCount,
    partialCount,
    paidCount,
    biggestExpenseTitle: biggestExpense?.title || "Aucune dépense",
    biggestExpenseAmount: biggestExpense?.amount || 0,
    topPayer: topPayer?.owner || null,
    topPayerAmount: topPayer?.paid || 0,
  };
};