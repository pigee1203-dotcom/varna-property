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

type PaymentHistoryModalProps = {
  selectedExpense: Expense;
  fmt: (value: number) => string;
  formatDate: (value: string) => string;
  onClose: () => void;
  onEditPayment: (payment: Payment) => void;
  onDeletePayment: (paymentId: number) => void;
};

export default function PaymentHistoryModal({
  selectedExpense,
  fmt,
  formatDate,
  onClose,
  onEditPayment,
  onDeletePayment,
}: PaymentHistoryModalProps) {
  return (
    <div className="modal-backdrop">
      <div className="expense-modal history-modal">
        <div className="modal-header">
          <div>
            <p className="eyebrow">Historique</p>
            <h3>{selectedExpense.title}</h3>
          </div>

          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="payment-history">
          {selectedExpense.payments.length === 0 ? (
            <div className="empty-placeholder">
              <strong>Aucun paiement</strong>
              <p>Aucun paiement confirmé pour cette dépense.</p>
            </div>
          ) : (
            selectedExpense.payments.map((payment) => (
              <div key={payment.id} className="payment-history-card">
                <div>
                  <strong>{payment.owner}</strong>
                  <span>Payé le {formatDate(payment.paidAt)}</span>

                  {payment.note && <small>Note : {payment.note}</small>}

                  {payment.receiptData && (
                    <a
                      className="receipt-view-link"
                      href={payment.receiptData}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Voir facture PDF
                    </a>
                  )}
                </div>

                <strong>{fmt(payment.amount)}</strong>

                <div className="payment-history-actions">
                  <button
                    type="button"
                    className="edit-payment-button"
                    onClick={() => onEditPayment(payment)}
                  >
                    Modifier
                  </button>

                  <button
                    type="button"
                    className="delete-small"
                    onClick={() => onDeletePayment(payment.id)}
                  >
                    Retirer
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}