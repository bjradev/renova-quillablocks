"use client";

import { useMemo, useState, type ReactNode } from "react";
import { RiSearchLine } from "@remixicon/react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type {
  ColumnDef,
  PaginationState,
  SortingState,
} from "@tanstack/react-table";
import { InputBase } from "@/components/base/input/input";
import { Pagination } from "@/components/base/pagination/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@/components/base/table/table";
import { ChevronSortDown } from "@/components/foundations/icons/chevrons";
import { cx } from "@/utils/cx";

const PAGE_SIZE = 8;

function SortChevron({ dir }: { dir: false | "asc" | "desc" }) {
  return (
    <ChevronSortDown
      className={cx(
        "size-6 shrink-0 transition-[transform,color] duration-150",
        dir === "asc" && "rotate-180",
        dir ? "text-text-secondary" : "text-text-tertiary",
      )}
    />
  );
}

export function InstitutionDataTable<T>({
  ariaLabel,
  data,
  columns,
  getRowId,
  resultLabel,
  searchPlaceholder,
  matchesQuery,
  filters,
  emptyMessage,
  pageSize = PAGE_SIZE,
  minWidthClassName = "min-w-[720px]",
}: {
  ariaLabel: string;
  data: T[];
  columns: ColumnDef<T>[];
  getRowId: (row: T) => string;
  resultLabel: (count: number) => string;
  searchPlaceholder: string;
  matchesQuery: (row: T, query: string) => boolean;
  filters?: ReactNode;
  emptyMessage: string;
  pageSize?: number;
  minWidthClassName?: string;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });
  const [query, setQuery] = useState("");

  const rowsData = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter((row) => matchesQuery(row, q));
  }, [data, matchesQuery, query]);

  const maxPageIndex = Math.max(
    0,
    Math.ceil(rowsData.length / pagination.pageSize) - 1,
  );
  const pageIndex = Math.min(pagination.pageIndex, maxPageIndex);

  const table = useReactTable({
    data: rowsData,
    columns,
    getRowId,
    state: { sorting, pagination: { ...pagination, pageIndex } },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const headers = table.getHeaderGroups()[0]?.headers ?? [];
  const rows = table.getRowModel().rows;
  const totalPages = table.getPageCount();
  const firstColumnId = headers[0]?.column.id;

  return (
    <section
      className={cx(
        "flex w-full flex-col rounded-2xl border border-border-table pt-2",
        totalPages > 1 ? "pb-3" : "pb-0",
      )}
    >
      <div className="flex w-full flex-col items-start gap-3 px-3 py-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col justify-center">
          <p className="text-body-medium whitespace-nowrap text-text-tertiary">
            Total
          </p>
          <p className="text-body-medium whitespace-nowrap text-text-primary">
            {resultLabel(rowsData.length)}
          </p>
        </div>
        <div className="-mx-3 flex w-[calc(100%+1.5rem)] items-center gap-2.5 overflow-x-auto px-3 sm:mx-0 sm:w-auto sm:flex-wrap sm:justify-end sm:overflow-visible sm:px-0">
          {filters}
          <InputBase
            aria-label={searchPlaceholder}
            placeholder={searchPlaceholder}
            leadingIcon={RiSearchLine}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              table.setPageIndex(0);
            }}
            fieldClassName="min-w-[153px] flex-1 rounded-full bg-background-secondary-default sm:w-[153px] sm:min-w-0 sm:flex-none"
            className="text-body-medium"
          />
        </div>
      </div>

      <div className="mt-2">
        <Table
          aria-label={ariaLabel}
          size="sm"
          selectionMode="none"
          className={minWidthClassName}
        >
          <TableHeader>
            {headers.map((header) => {
              const canSort = header.column.getCanSort();
              const label = flexRender(
                header.column.columnDef.header,
                header.getContext(),
              );
              return (
                <TableColumn
                  key={header.id}
                  id={header.id}
                  isRowHeader={header.column.id === firstColumnId}
                >
                  {canSort ? (
                    <button
                      type="button"
                      onClick={header.column.getToggleSortingHandler()}
                      className="flex cursor-pointer items-center gap-0.5"
                    >
                      {label}
                      <SortChevron dir={header.column.getIsSorted()} />
                    </button>
                  ) : (
                    label
                  )}
                </TableColumn>
              );
            })}
          </TableHeader>
          <TableBody
            renderEmptyState={() => (
              <div className="flex h-40 items-center justify-center text-body-medium text-text-tertiary">
                {emptyMessage}
              </div>
            )}
          >
            {rows.map((row) => (
              <TableRow key={row.id} id={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 ? (
        <div className="border-t border-separator-border px-3 pt-3">
          <Pagination
            page={pageIndex + 1}
            totalPages={totalPages}
            onChange={(page) => table.setPageIndex(page - 1)}
          />
        </div>
      ) : null}
    </section>
  );
}
