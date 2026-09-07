"use client";

import { type FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sanitizeNewsCategory, sanitizeNewsQuery } from "@/lib/news-filters";

interface NewsFiltersFormProps {
  query: string;
  category: string;
  categories: string[];
}

function buildNewsFiltersHref(query: string, category: string, categories: string[]) {
  const params = new URLSearchParams();
  const normalizedQuery = sanitizeNewsQuery(query);
  const normalizedCategory = sanitizeNewsCategory(category, categories);

  if (normalizedQuery) {
    params.set("q", normalizedQuery);
  }

  if (normalizedCategory !== "toate") {
    params.set("category", normalizedCategory);
  }

  const serialized = params.toString();
  return serialized ? `/noutati?${serialized}` : "/noutati";
}

export default function NewsFiltersForm({
  query,
  category,
  categories,
}: NewsFiltersFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchValue, setSearchValue] = useState(query);
  const [selectedCategory, setSelectedCategory] = useState(category);
  const [prevQuery, setPrevQuery] = useState(query);
  const [prevCategory, setPrevCategory] = useState(category);

  if (query !== prevQuery) {
    setPrevQuery(query);
    setSearchValue(query);
  }

  if (category !== prevCategory) {
    setPrevCategory(category);
    setSelectedCategory(category);
  }

  const applyFilters = (nextQuery: string, nextCategory: string) => {
    const href = buildNewsFiltersHref(nextQuery, nextCategory, categories);

    startTransition(() => {
      router.push(href);
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyFilters(searchValue, selectedCategory);
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    applyFilters(searchValue, value);
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
      <Input
        name="q"
        value={searchValue}
        onChange={(event) => setSearchValue(event.target.value)}
        placeholder="Caută în noutăți..."
        aria-label="Caută noutăți"
      />

      <select
        name="category"
        value={selectedCategory}
        onChange={(event) => handleCategoryChange(event.target.value)}
        className="h-11 rounded-2xl border border-border bg-background/80 px-3 text-sm"
        aria-label="Filtrează după categorie"
      >
        <option value="toate">Toate categoriile</option>
        {categories.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Se aplică..." : "Filtrează"}
      </Button>
    </form>
  );
}
