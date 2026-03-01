"use client";

import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";

interface Column {
  key: string;
  label: string;
  sortable?: boolean;
}

interface ComparisonTableProps {
  columns: Column[];
  data: Array<Record<string, string | number>>;
  className?: string;
}

type SortDirection = "asc" | "desc" | null;

export default function ComparisonTable({
  columns,
  data,
  className = "",
}: ComparisonTableProps) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>(null);
  const [highlightedRow, setHighlightedRow] = useState<number | null>(null);

  const handleSort = useCallback(
    (key: string) => {
      if (sortKey === key) {
        if (sortDir === "asc") setSortDir("desc");
        else if (sortDir === "desc") {
          setSortKey(null);
          setSortDir(null);
        }
      } else {
        setSortKey(key);
        setSortDir("asc");
      }
    },
    [sortKey, sortDir]
  );

  const sortedData = useMemo(() => {
    if (!sortKey || !sortDir) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal === bVal) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;

      let cmp: number;
      if (typeof aVal === "number" && typeof bVal === "number") {
        cmp = aVal - bVal;
      } else {
        cmp = String(aVal).localeCompare(String(bVal));
      }
      return sortDir === "desc" ? -cmp : cmp;
    });
  }, [data, sortKey, sortDir]);

  return (
    <div
      className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-raised">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted ${
                    col.sortable
                      ? "cursor-pointer select-none transition-colors hover:text-foreground"
                      : ""
                  }`}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <span className="flex items-center gap-1.5">
                    {col.label}
                    {col.sortable && (
                      <span className="flex flex-col">
                        <svg
                          className={`h-2 w-2 ${
                            sortKey === col.key && sortDir === "asc"
                              ? "text-accent-cyan"
                              : "text-muted/30"
                          }`}
                          viewBox="0 0 8 4"
                          fill="currentColor"
                        >
                          <path d="M4 0l4 4H0z" />
                        </svg>
                        <svg
                          className={`h-2 w-2 ${
                            sortKey === col.key && sortDir === "desc"
                              ? "text-accent-cyan"
                              : "text-muted/30"
                          }`}
                          viewBox="0 0 8 4"
                          fill="currentColor"
                        >
                          <path d="M4 4L0 0h8z" />
                        </svg>
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row, i) => (
              <motion.tr
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                onMouseEnter={() => setHighlightedRow(i)}
                onMouseLeave={() => setHighlightedRow(null)}
                className={`border-b border-border transition-colors last:border-b-0 ${
                  highlightedRow === i ? "bg-surface-raised" : ""
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="whitespace-nowrap px-4 py-3 text-foreground"
                  >
                    {row[col.key] ?? "--"}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
