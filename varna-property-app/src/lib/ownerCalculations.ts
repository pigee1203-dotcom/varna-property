export type Owner = "Mélissa Paulin" | "Jean Nadeau" | "Nicole Parent";

export type Payment = {
  id?: number;
  owner: Owner;
  amount: number;
  paidAt?: string;
  note?: string;
};

export type Expense = {
  id: number;
  title: string;
  category: string;
  amount: number;
  date: string;
  payments: Payment[];
};

export const owners: Owner[] = ["Mélissa Paulin", "Jean Nadeau", "Nicole Parent"];

export const calculateOwnerStats = (expenses: Expense[]) => {
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const theoreticalShare = totalExpenses / owners.length;

  return owners.map((owner) => {
    let paid = 0;
    let paymentCount = 0;
    let lastPaymentDate = "";

    expenses.forEach((expense) => {
      expense.payments?.forEach((payment) => {
        if (payment.owner === owner) {
          paid += payment.amount;
          paymentCount += 1;

          if (
            payment.paidAt &&
            (!lastPaymentDate || new Date(payment.paidAt) > new Date(lastPaymentDate))
          ) {
            lastPaymentDate = payment.paidAt;
          }
        }
      });
    });

    const balance = paid - theoreticalShare;

    return {
      owner,
      paid,
      theoreticalShare,
      balance,
      status: balance >= 0 ? "Avance" : "À devoir",
      paymentCount,
      lastPaymentDate,
      contributionPercent: totalExpenses > 0 ? (paid / totalExpenses) * 100 : 0,
    };
  });
};