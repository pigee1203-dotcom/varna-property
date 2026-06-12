type ExpenseTemplate = {
  label: string;
  title: string;
  category: string;
  amount?: string;
};

type ExpenseFormModalProps = {
  mode: "add" | "edit";
  title: string;
  category: string;
  amount: string;
  date: string;
  onClose: () => void;
  onSave: () => void;
  onTitleChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onAmountChange: (value: string) => void;
  onDateChange: (value: string) => void;
};

const templates: ExpenseTemplate[] = [
  { label: "🏠 Hypothèque", title: "Hypothèque", category: "Obligation mensuelle", amount: "2450" },
  { label: "🏢 Condo", title: "Frais de condo", category: "Obligation mensuelle", amount: "320,41" },
  { label: "🛡️ Assurance", title: "Assurance habitation", category: "Obligation mensuelle", amount: "44,42" },
  { label: "⚡ Hydro", title: "Hydro-Québec", category: "Hydro" },
  { label: "🌐 Internet", title: "Internet", category: "Internet" },
  { label: "🏛️ Taxes", title: "Taxes municipales", category: "Taxes" },
  { label: "🔧 Réparation", title: "Réparation", category: "Réparation" },
];

export default function ExpenseFormModal({
  mode,
  title,
  category,
  amount,
  date,
  onClose,
  onSave,
  onTitleChange,
  onCategoryChange,
  onAmountChange,
  onDateChange,
}: ExpenseFormModalProps) {
  const applyTemplate = (template: ExpenseTemplate) => {
    onTitleChange(template.title);
    onCategoryChange(template.category);
    if (template.amount) onAmountChange(template.amount);
  };

  return (
    <div className="modal-backdrop">
      <div className="expense-modal">
        <div className="modal-header">
          <div>
            <p className="eyebrow">{mode === "edit" ? "Modification" : "Nouvelle dépense"}</p>
            <h3>{mode === "edit" ? "Modifier une dépense" : "Ajouter une dépense"}</h3>
          </div>

          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {mode === "add" && (
          <div className="expense-template-box">
            <strong>Templates rapides</strong>
            <div>
              {templates.map((template) => (
                <button key={template.label} type="button" onClick={() => applyTemplate(template)}>
                  {template.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="modal-grid">
          <label>
            Description
            <input value={title} onChange={(e) => onTitleChange(e.target.value)} />
          </label>

          <label>
            Catégorie
            <select value={category} onChange={(e) => onCategoryChange(e.target.value)}>
              <option>Autre</option>
              <option>Épicerie</option>
              <option>Hydro</option>
              <option>Internet</option>
              <option>Essence</option>
              <option>Réparation</option>
              <option>Taxes</option>
              <option>Obligation mensuelle</option>
            </select>
          </label>

          <label>
            Montant
            <input value={amount} onChange={(e) => onAmountChange(e.target.value)} placeholder="0,00" />
          </label>

          <label>
            Date
            <input type="date" value={date} onChange={(e) => onDateChange(e.target.value)} />
          </label>
        </div>

        <div className="modal-actions">
          <button className="secondary-button" onClick={onClose}>Annuler</button>
          <button className="primary-button" onClick={onSave}>
            {mode === "edit" ? "Enregistrer modification" : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}