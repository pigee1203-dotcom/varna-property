import React from "react";

type Owner = "Mélissa Paulin" | "Jean Nadeau" | "Nicole Parent";

type Expense = {
  id: number;
  title: string;
  category: string;
  amount: number;
  date: string;
};

type PaymentModalProps = {
  selectedExpense: Expense;
  editingPaymentId: number | null;
  paymentDate: string;
  paymentNote: string;
  paymentOwners: Owner[];
  paymentPerOwner: Record<Owner, string>;
  paymentReceiptName: string;
  paymentReceiptData: string;
  owners: Owner[];
  fmt: (value: number) => string;
  onClose: () => void;
  onSave: () => void;
  onToggleOwner: (owner: Owner) => void;
  onPaymentDateChange: (value: string) => void;
  onPaymentNoteChange: (value: string) => void;
  onPaymentAmountChange: (owner: Owner, value: string) => void;
  onSetQuickPayment: (owners: Owner[], amounts: Record<Owner, string>) => void;
  onReceiptUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function PaymentModal({
  selectedExpense,
  editingPaymentId,
  paymentDate,
  paymentNote,
  paymentOwners,
  paymentPerOwner,
  paymentReceiptName,
  paymentReceiptData,
  owners,
  fmt,
  onClose,
  onSave,
  onToggleOwner,
  onPaymentDateChange,
  onPaymentNoteChange,
  onPaymentAmountChange,
  onSetQuickPayment,
  onReceiptUpload,
}: PaymentModalProps) {
  const formatInputAmount = (value: number) => value.toFixed(2).replace(".", ",");

  const payAll = (owner: Owner) => {
    const amounts = owners.reduce(
      (acc, currentOwner) => ({
        ...acc,
        [currentOwner]: currentOwner === owner ? formatInputAmount(selectedExpense.amount) : "",
      }),
      {} as Record<Owner, string>
    );

    onSetQuickPayment([owner], amounts);
  };

  const splitEqually = () => {
    const split = selectedExpense.amount / owners.length;

    const amounts = owners.reduce(
      (acc, owner) => ({
        ...acc,
        [owner]: formatInputAmount(split),
      }),
      {} as Record<Owner, string>
    );

    onSetQuickPayment(owners, amounts);
  };

  return (
    <div className="modal-backdrop">
      <div className="expense-modal payment-clean-modal">
        <div className="modal-header">
          <div>
            <p className="eyebrow">
              {editingPaymentId ? "Modifier paiement" : "Paiement réel"}
            </p>
            <h3>{selectedExpense.title}</h3>
          </div>

          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="payment-expense-summary">
          <span>Dépense sélectionnée</span>
          <strong>{fmt(selectedExpense.amount)}</strong>
          <em>Échéance : {selectedExpense.date}</em>
        </div>

        <div className="quick-payment-actions">
          <strong>Actions rapides</strong>

          <div>
            <button type="button" onClick={splitEqually}>
              Diviser également
            </button>

            {owners.map((owner) => (
              <button key={owner} type="button" onClick={() => payAll(owner)}>
                {owner.split(" ")[0]} paie tout
              </button>
            ))}
          </div>
        </div>

        <label className="modal-label">
          Date du paiement
          <input
            type="date"
            value={paymentDate}
            onChange={(event) => onPaymentDateChange(event.target.value)}
          />
        </label>

        <label className="modal-label">
          Note
          <textarea
            className="modal-textarea compact-note"
            value={paymentNote}
            onChange={(event) => onPaymentNoteChange(event.target.value)}
            placeholder="Ex: Nicole rembourse la moitié, paiement Interac, ajustement..."
          />
        </label>

        <div className="receipt-upload-zone">
          <label className="receipt-upload-button">
            <input
              type="file"
              accept="application/pdf,image/*"
              onChange={onReceiptUpload}
              hidden
            />

            <span className="receipt-upload-icon">📎</span>

            <div>
              <strong>Ajouter une facture PDF</strong>
              <small>PDF, image ou reçu lié au paiement</small>
            </div>
          </label>

          {paymentReceiptName && (
            <div className="receipt-upload-preview">
              <div>
                <strong>{paymentReceiptName}</strong>
                <small>Facture ajoutée au paiement</small>
              </div>

              <a href={paymentReceiptData} target="_blank" rel="noreferrer">
                Voir PDF
              </a>
            </div>
          )}
        </div>

        <div className="payment-choice-box">
          <strong>Qui a payé ?</strong>

          <div className="checkbox-group">
            {owners.map((owner) => (
              <label key={owner} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={paymentOwners.includes(owner)}
                  onChange={() => onToggleOwner(owner)}
                />

                <span>{owner}</span>
              </label>
            ))}
          </div>
        </div>

        {paymentOwners.length > 0 && (
          <div className="per-owner-amounts">
            <strong>Montant payé par chacun</strong>

            {paymentOwners.map((owner) => (
              <label key={owner} className="per-owner-row">
                <span>{owner}</span>

                <input
                  value={paymentPerOwner[owner]}
                  onChange={(event) =>
                    onPaymentAmountChange(owner, event.target.value)
                  }
                  placeholder="0,00"
                />
              </label>
            ))}
          </div>
        )}

        <div className="modal-actions">
          <button className="secondary-button" onClick={onClose}>
            Annuler
          </button>

          <button className="primary-button" onClick={onSave}>
            {editingPaymentId ? "Enregistrer modification" : "Confirmer paiement"}
          </button>
        </div>
      </div>
    </div>
  );
}