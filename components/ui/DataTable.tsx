"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  /** Provide to make the column sortable. */
  sortValue?: (row: T) => string | number;
  align?: "left" | "right" | "center";
  /** CSS width, e.g. "96px" or "40%". */
  width?: string;
  /** Hide on narrow screens (< 761px). */
  hideOnMobile?: boolean;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  caption: string;
  /** Show the column header row (the reference design hides it for lists). */
  showHeader?: boolean;
  initialSort?: { key: string; dir: "asc" | "desc" };
  onRowClick?: (row: T) => void;
  empty?: ReactNode;
  /** Limit visible rows; shows a "Show all" toggle. */
  pageSize?: number;
  className?: string;
}

/**
 * List-style data table: semantic <table>, row dividers instead of grid
 * lines, optional sortable headers, optional row click + "Show all".
 */
export function DataTable<T>({
  columns,
  rows,
  getRowId,
  caption,
  showHeader = false,
  initialSort,
  onRowClick,
  empty,
  pageSize,
  className,
}: DataTableProps<T>) {
  const [sort, setSort] = useState(initialSort);
  const [expanded, setExpanded] = useState(false);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col?.sortValue) return rows;
    const sv = col.sortValue;
    return [...rows].sort((a, b) => {
      const va = sv(a);
      const vb = sv(b);
      const r = va < vb ? -1 : va > vb ? 1 : 0;
      return sort.dir === "asc" ? r : -r;
    });
  }, [rows, columns, sort]);

  const visible = pageSize && !expanded ? sorted.slice(0, pageSize) : sorted;

  const toggleSort = (key: string) =>
    setSort((s) => (s?.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }));

  const alignCls = (a?: Column<T>["align"]) => (a === "right" ? "text-right" : a === "center" ? "text-center" : "text-left");

  if (!rows.length && empty) return <div className={className}>{empty}</div>;

  return (
    <div className={cn("min-w-0", className)}>
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">{caption}</caption>
        <colgroup>
          {columns.map((c) => (
            <col key={c.key} style={{ width: c.width }} className={c.hideOnMobile ? "max-tab:hidden" : undefined} />
          ))}
        </colgroup>
        <thead className={showHeader ? undefined : "sr-only"}>
          <tr>
            {columns.map((c) => {
              const active = sort?.key === c.key;
              return (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : undefined}
                  className={cn("label-caps h-8 border-b border-line px-1.5", alignCls(c.align), c.hideOnMobile && "max-tab:hidden")}
                >
                  {c.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(c.key)}
                      className="inline-flex items-center gap-1 uppercase hover:text-ink"
                    >
                      {c.header}
                      {active && (sort!.dir === "asc" ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {visible.map((row) => (
            <tr
              key={getRowId(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                "border-b border-line transition-colors last:border-b-0",
                onRowClick && "cursor-pointer hover:bg-hover",
              )}
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={cn("h-12 px-1.5 align-middle", alignCls(c.align), c.hideOnMobile && "max-tab:hidden", c.className)}
                >
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {pageSize && sorted.length > pageSize && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="mt-2 w-full rr-9 py-2 text-sm font-semibold text-accent-text hover:bg-hover"
        >
          {expanded ? "Show less" : `Show all ${sorted.length}`}
        </button>
      )}
    </div>
  );
}
