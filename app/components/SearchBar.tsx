"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

const WIKIPEDIA_DEBOUNCE_MS = 300;
const MAX_SUGGESTIONS = 8;

// Autocomplétion via l'API OpenSearch de Wikipédia (fr) : gratuite, sans
// clé, CORS activé pour un usage direct côté navigateur (origin=*), et
// prévue précisément pour ce cas d'usage. On l'utilise pour compléter les
// suggestions locales avec de vraies entités/sujets (personnes, lieux,
// événements) sans consommer le quota NewsAPI à chaque frappe.
async function fetchWikipediaSuggestions(
  query: string,
  signal: AbortSignal,
): Promise<string[]> {
  const url = new URL("https://fr.wikipedia.org/w/api.php");
  url.searchParams.set("action", "opensearch");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");
  url.searchParams.set("limit", "6");
  url.searchParams.set("search", query);

  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data = (await res.json()) as [string, string[], string[], string[]];
  return data[1] ?? [];
}

export default function SearchBar({
  initialQuery,
  suggestions,
}: {
  initialQuery: string;
  suggestions: string[];
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [externalSuggestions, setExternalSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const localFiltered = useMemo(() => {
    const v = value.trim().toLowerCase();
    if (!v) return suggestions.slice(0, MAX_SUGGESTIONS);
    return suggestions.filter(
      (s) => s.toLowerCase().includes(v) && s.toLowerCase() !== v,
    );
  }, [value, suggestions]);

  // Suggestions Wikipédia, débouncées le temps que l'utilisateur arrête de
  // taper, pour ne pas spammer l'API à chaque caractère.
  useEffect(() => {
    const query = value.trim();
    if (query.length < 2) {
      setExternalSuggestions([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await fetchWikipediaSuggestions(
          query,
          controller.signal,
        );
        setExternalSuggestions(results);
      } catch {
        // Requête annulée ou API indisponible : on garde juste les
        // suggestions locales, pas d'erreur affichée à l'utilisateur.
      } finally {
        setLoading(false);
      }
    }, WIKIPEDIA_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  const merged = useMemo(() => {
    const v = value.trim().toLowerCase();
    const seen = new Set<string>();
    const result: string[] = [];
    for (const s of [...localFiltered, ...externalSuggestions]) {
      const key = s.toLowerCase();
      if (key === v || seen.has(key)) continue;
      seen.add(key);
      result.push(s);
      if (result.length >= MAX_SUGGESTIONS) break;
    }
    return result;
  }, [localFiltered, externalSuggestions, value]);

  function goTo(query: string) {
    setOpen(false);
    setActiveIndex(-1);
    const params = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : "";
    router.push(`/${params}`);
  }

  return (
    <form
      ref={formRef}
      className="search"
      onSubmit={(e) => {
        e.preventDefault();
        goTo(value);
      }}
    >
      <div className="search-field">
        <input
          type="search"
          name="q"
          placeholder="Rechercher un sujet…"
          value={value}
          aria-label="Rechercher un sujet"
          autoComplete="off"
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (!open || merged.length === 0) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex((i) => (i + 1) % merged.length);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((i) => (i <= 0 ? merged.length - 1 : i - 1));
            } else if (e.key === "Enter" && activeIndex >= 0) {
              e.preventDefault();
              setValue(merged[activeIndex]);
              goTo(merged[activeIndex]);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
        />
        {loading && <span className="search-spinner" aria-hidden="true" />}
        {open && merged.length > 0 && (
          <ul className="search-suggestions" role="listbox">
            {merged.map((s, i) => (
              <li
                key={s}
                role="option"
                aria-selected={i === activeIndex}
                className={
                  i === activeIndex
                    ? "search-suggestion search-suggestion--active"
                    : "search-suggestion"
                }
                onMouseDown={() => {
                  setValue(s);
                  goTo(s);
                }}
              >
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>
      <button type="submit">Rechercher</button>
      {initialQuery && (
        <a
          href="/"
          className="search-clear"
          onClick={(e) => {
            e.preventDefault();
            setValue("");
            goTo("");
          }}
        >
          Réinitialiser
        </a>
      )}
    </form>
  );
}
