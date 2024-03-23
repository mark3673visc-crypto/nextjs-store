"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

type Props = { categories: { slug: string; name: string }[] };

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name" },
] as const;

export default function Filters({ categories }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    startTransition(() => router.replace(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  useEffect(() => {
    if (query === (searchParams.get("q") ?? "")) return;
    const id = setTimeout(() => update("q", query.trim()), 300);
    return () => clearTimeout(id);
  }, [query]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end" aria-busy={isPending}>
      <div className="flex-1">
        <label htmlFor="q" className="label">
          Search
        </label>
        <input
          id="q"
          type="search"
          placeholder="Search products…"
          className="input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="category" className="label">
          Category
        </label>
        <select
          id="category"
          className="input"
          value={searchParams.get("category") ?? ""}
          onChange={(e) => update("category", e.target.value)}
        >
          <option value="">All</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="sort" className="label">
          Sort
        </label>
        <select
          id="sort"
          className="input"
          value={searchParams.get("sort") ?? "newest"}
          onChange={(e) => update("sort", e.target.value === "newest" ? "" : e.target.value)}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      {isPending && <span className="text-sm text-gray-500 sm:pb-2">Updating…</span>}
    </div>
  );
}
