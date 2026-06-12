type Tab = "dashboard" | "mortgage" | "expenses" | "documents" | "owners" | "infos";

type SidebarProps = {
  tab: Tab;
  setTab: (tab: Tab) => void;
};

const navItems: { label: string; value: Tab }[] = [
  { label: "Tableau de bord", value: "dashboard" },
  { label: "Hypothèque", value: "mortgage" },
  { label: "Dépenses", value: "expenses" },
  { label: "Documents", value: "documents" },
  { label: "Infos", value: "infos" },
  { label: "Copropriétaires", value: "owners" },
];

export default function Sidebar({ tab, setTab }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">V</div>

        <div>
          <h1>VARNA PROPERTY</h1>
          <p>Gestion immobilière</p>
        </div>
      </div>

      <nav>
        {navItems.map((item) => (
          <button
            key={item.value}
            type="button"
            className={tab === item.value ? "active" : ""}
            onClick={() => setTab(item.value)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p>Version privée</p>
        <strong>VARNA · 1.0</strong>
      </div>
    </aside>
  );
}