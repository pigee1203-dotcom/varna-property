import React, { useMemo, useState } from "react";

type SearchItem = {
  id: string;
  type: "Dépense" | "Document" | "Contact" | "Info";
  title: string;
  subtitle?: string;
  onClick?: () => void;
};

type GlobalSearchProps = {
  items: SearchItem[];
};

export default function GlobalSearch({ items }: GlobalSearchProps) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.toLowerCase().trim();

    if (!q) return [];

    return items
      .filter((item) =>
        [item.type, item.title, item.subtitle]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 8);
  }, [items, query]);

  return (
    <div className="global-search">
      <div className="global-search-box">
        <span>⌕</span>

        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Rechercher dans l’app..."
        />
      </div>

      {results.length > 0 && (
        <div className="global-search-results">
          {results.map((item) => (
            <button
              type="button"
              key={`${item.type}-${item.id}`}
              onClick={() => {
                item.onClick?.();
                setQuery("");
              }}
            >
              <strong>{item.title}</strong>
              <span>{item.type} · {item.subtitle || "Résultat"}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}