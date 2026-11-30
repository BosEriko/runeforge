"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SearchOutlined } from "@ant-design/icons";
import { Button, Flex, Input, Select } from "antd";
import type { Challenge, Difficulty } from "@/lib/types";
import { useTerms } from "./vocabulary-provider";

const DIFFICULTIES: Difficulty[] = ["beginner", "intermediate", "advanced"];
const STATUSES = ["all", "open", "submitted"] as const;
const FILTER_KEYS = ["q", "difficulty", "category", "topic", "status"];

export type ChallengeStatus = (typeof STATUSES)[number];

export interface ChallengeFilters {
  q: string;
  difficulty: Difficulty[];
  category: string[];
  topic: string[];
  status: ChallengeStatus;
}

function readFilters(params: URLSearchParams): ChallengeFilters {
  const status = params.get("status");
  return {
    q: params.get("q") ?? "",
    difficulty: params.getAll("difficulty").filter((value): value is Difficulty => DIFFICULTIES.includes(value as Difficulty)),
    category: params.getAll("category"),
    topic: params.getAll("topic"),
    status: STATUSES.includes(status as ChallengeStatus) ? (status as ChallengeStatus) : "all",
  };
}

export function updateSearchParams(changes: Record<string, string | string[] | null>, mode: "push" | "replace" = "push") {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(changes)) {
    params.delete(key);
    for (const item of value === null ? [] : Array.isArray(value) ? value : [value]) if (item) params.append(key, item);
  }
  const search = params.toString();
  const url = `${window.location.pathname}${search ? `?${search}` : ""}`;
  if (mode === "replace") window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
}

export function useChallengeFilters() {
  const params = useSearchParams();
  return useMemo(() => readFilters(new URLSearchParams(params.toString())), [params]);
}

export function isFiltering(filters: ChallengeFilters) {
  return Boolean(filters.q.trim() || filters.difficulty.length || filters.category.length || filters.topic.length || filters.status !== "all");
}

export function clearFilters() {
  updateSearchParams(Object.fromEntries(FILTER_KEYS.map((key) => [key, null])));
}

export function matchesFilters(challenge: Challenge, filters: ChallengeFilters, submitted: Set<string>) {
  if (filters.difficulty.length && !filters.difficulty.includes(challenge.difficulty)) return false;
  if (filters.category.length && !filters.category.includes(challenge.category)) return false;
  if (filters.topic.length && !filters.topic.some((topic) => challenge.skills.includes(topic))) return false;
  if (filters.status === "submitted" && !submitted.has(challenge.id)) return false;
  if (filters.status === "open" && submitted.has(challenge.id)) return false;
  const query = filters.q.trim().toLowerCase();
  if (!query) return true;
  return [challenge.title, challenge.summary, challenge.category, ...challenge.skills].some((text) => text.toLowerCase().includes(query));
}

function uniqueSorted(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b)).map((value) => ({ value, label: value }));
}

export function ChallengeFilterBar({
  challenges,
  filters,
  signedIn,
}: {
  challenges: Challenge[];
  filters: ChallengeFilters;
  signedIn: boolean;
}) {
  const terms = useTerms();
  const [query, setQuery] = useState(filters.q);
  const [syncedQuery, setSyncedQuery] = useState(filters.q);
  if (filters.q !== syncedQuery) {
    setSyncedQuery(filters.q);
    setQuery(filters.q);
  }

  const categories = useMemo(() => uniqueSorted(challenges.map((c) => c.category)), [challenges]);
  const topics = useMemo(() => uniqueSorted(challenges.flatMap((c) => c.skills)), [challenges]);

  return (
    <Flex gap={8} wrap align="center">
      <Input
        allowClear
        prefix={<SearchOutlined style={{ marginRight: 4 }} />}
        placeholder="Search challenges"
        aria-label="Search challenges"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setSyncedQuery(event.target.value);
          updateSearchParams({ q: event.target.value.trim() ? event.target.value : null }, "replace");
        }}
        style={{ flex: "1 1 220px", minWidth: 0 }}
      />
      <Select
        mode="multiple"
        allowClear
        maxTagCount="responsive"
        placeholder="Difficulty"
        aria-label="Filter by difficulty"
        value={filters.difficulty}
        onChange={(value) => updateSearchParams({ difficulty: value })}
        options={DIFFICULTIES.map((value) => ({ value, label: terms.difficulty[value] }))}
        style={{ flex: "1 1 160px", minWidth: 0 }}
      />
      <Select
        mode="multiple"
        allowClear
        maxTagCount="responsive"
        placeholder="Category"
        aria-label="Filter by category"
        value={filters.category}
        onChange={(value) => updateSearchParams({ category: value })}
        options={categories}
        style={{ flex: "1 1 160px", minWidth: 0 }}
      />
      <Select
        mode="multiple"
        allowClear
        showSearch
        maxTagCount="responsive"
        placeholder="Topic"
        aria-label="Filter by topic"
        value={filters.topic}
        onChange={(value) => updateSearchParams({ topic: value })}
        options={topics}
        style={{ flex: "1 1 160px", minWidth: 0 }}
      />
      {signedIn && (
        <Select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(value) => updateSearchParams({ status: value === "all" ? null : value })}
          options={[
            { value: "all", label: "All" },
            { value: "open", label: "Not submitted" },
            { value: "submitted", label: "Submitted" },
          ]}
          style={{ flex: "0 0 150px" }}
        />
      )}
      {isFiltering(filters) && (
        <Button type="text" onClick={clearFilters}>
          Clear filters
        </Button>
      )}
    </Flex>
  );
}
