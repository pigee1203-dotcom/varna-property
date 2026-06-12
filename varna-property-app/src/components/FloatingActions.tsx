type Tab = "dashboard" | "mortgage" | "expenses" | "documents" | "owners" | "infos";

type FloatingActionsProps = {
  setTab: (tab: Tab) => void;
};

export default function FloatingActions({ setTab }: FloatingActionsProps) {
  return (
    <div className="floating-actions">
      <button className="floating-main-button">＋</button>

      <div className="floating-menu">
        <button onClick={() => setTab("expenses")}>🧾 Ajouter une dépense</button>
        <button onClick={() => setTab("expenses")}>💳 Ajouter un paiement</button>
        <button onClick={() => setTab("documents")}>📄 Ajouter un document</button>
        <button onClick={() => setTab("infos")}>👤 Ajouter un contact</button>
        <button onClick={() => setTab("infos")}>📌 Ajouter une info</button>
      </div>
    </div>
  );
}