type TopbarProps = {
  title: React.ReactNode;
};

export default function Topbar({ title }: TopbarProps) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">Gestion hypothécaire personnelle</p>
        <h2>{title}</h2>
      </div>

      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
        }}
      >
        <div
          style={{
            padding: "10px 14px",
            borderRadius: 16,
            background: "rgba(255,255,255,0.7)",
            border: "1px solid rgba(0,0,0,0.06)",
            fontWeight: 700,
          }}
        >
          Juin 2026
        </div>
      </div>
    </header>
  );
}