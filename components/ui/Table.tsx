'use client';

import type { ReactNode } from 'react';

/**
 * Column configuration interface for the Table component.
 * @template T - The type of data item rendered in each row.
 */
export interface Column<T> {
  /** Unique key identifying this column */
  key: string;
  /** Header label or component */
  header: ReactNode;
  /** Property key or accessor function for cell data */
  accessor?: keyof T | ((item: T) => ReactNode);
  /** Custom cell render function */
  cell?: (item: T, index: number) => ReactNode;
  /** Column alignment ('left' | 'center' | 'right') */
  align?: 'left' | 'center' | 'right';
  /** Custom CSS classes applied to row cells */
  className?: string;
  /** Custom CSS classes applied to header cells */
  headerClassName?: string;
}

/**
 * Props interface for the Table component.
 * @template T - The type of data item rendered in each row.
 */
export interface TableProps<T> {
  /** Array of column configurations */
  columns: Column<T>[];
  /** Array of data items to display */
  data: T[];
  /** Function returning a unique key for each item */
  keyExtractor: (item: T, index: number) => string | number;
  /** Fallback message when data is empty */
  emptyMessage?: string;
  /** Accessible ARIA label for screen readers */
  ariaLabel?: string;
  /** Custom CSS grid template columns value (e.g. "2fr 1.2fr 1.2fr 1fr") */
  gridTemplateColumns?: string;

  // Pagination props
  /** Current active page number */
  currentPage?: number;
  /** Total number of pages */
  totalPages?: number;
  /** Page items to render in pagination bar */
  pageNumbers?: (number | '…')[];
  /** Callback fired on page selection */
  onPageChange?: (page: number) => void;
  /** Optional container class name */
  className?: string;
}

/**
 * Returns Tailwind flex alignment classes based on column align prop.
 */
function getAlignmentClasses(align?: 'left' | 'center' | 'right'): string {
  switch (align) {
    case 'right':
      return 'justify-end text-right';
    case 'center':
      return 'justify-center text-center';
    default:
      return 'justify-start text-left';
  }
}

/**
 * Renders individual cell content.
 */
function renderCell<T>(col: Column<T>, item: T, index: number): ReactNode {
  if (col.cell) {
    return col.cell(item, index);
  }
  if (typeof col.accessor === 'function') {
    return col.accessor(item);
  }
  if (col.accessor) {
    return item[col.accessor] as unknown as ReactNode;
  }
  return null;
}

/**
 * Table Header Sub-component
 */
function TableHeader<T>({
  columns,
  gridTemplateColumns,
}: {
  columns: Column<T>[];
  gridTemplateColumns: string;
}) {
  return (
    <div
      className="hidden md:grid gap-4 py-8 px-4 font-semibold text-grey-500 bg-beige-100/50 border-b border-grey-100"
      style={{ gridTemplateColumns }}
      aria-hidden="true"
    >
      {columns.map((col) => {
        const alignClass = getAlignmentClasses(col.align);
        const headerCustomClass = col.headerClassName ?? col.className ?? '';
        return (
          <div
            key={col.key}
            className={`flex items-center ${alignClass} ${headerCustomClass} text-s h-8`}
          >
            {col.header}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Empty State Sub-component
 */
function EmptyState({ message }: { message: string }) {
  return (
    <div className="empty-state py-8 text-center text-grey-500 text-sm">
      <p>{message}</p>
    </div>
  );
}

/**
 * Table Row Sub-component
 */
function TableRow<T>({
  item,
  index,
  columns,
  gridTemplateColumns,
}: {
  item: T;
  index: number;
  columns: Column<T>[];
  gridTemplateColumns: string;
}) {
  return (
    <div
      className="flex md:grid items-center justify-between md:justify-normal gap-3 md:gap-4 py-3 md:py-4 px-4 border-b border-grey-100 last:border-b-0 hover:bg-beige-100/30 transition-colors [content-visibility:auto]"
      style={{ gridTemplateColumns }}
    >
      {columns.map((col) => {
        const alignClass = getAlignmentClasses(col.align);
        const customClass = col.className ?? '';
        return (
          <div
            key={col.key}
            className={`flex items-center ${alignClass} ${customClass} w-full min-h-12 py-1`}
          >
            {renderCell(col, item, index)}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Pagination Controls Sub-component
 */
function TablePagination({
  currentPage = 1,
  totalPages,
  pageNumbers,
  onPageChange,
}: {
  currentPage?: number;
  totalPages: number;
  pageNumbers?: (number | '…')[];
  onPageChange: (page: number) => void;
}) {
  return (
    <nav className="pagination mt-6 flex items-center justify-between pt-2" aria-label="Pagination">
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        aria-label="Previous page"
      >
        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
        </svg>
        Prev
      </button>

      <div className="pagination-pages flex items-center gap-2">
        {pageNumbers?.map((p, i) =>
          p === '…' ? (
            <span key={`ellipsis-${i}`} className="px-2 text-xs text-grey-500">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              className={`page-btn ${currentPage === p ? 'active' : ''}`}
              onClick={() => onPageChange(Number(p))}
              aria-label={`Page ${p}`}
              aria-current={currentPage === p ? 'page' : undefined}
            >
              {p}
            </button>
          )
        )}
      </div>

      <button
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        aria-label="Next page"
      >
        Next
        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
        </svg>
      </button>
    </nav>
  );
}

/**
 * Reusable Generic Table Component
 * Features rounded corners (rounded-lg/rounded-xl), clear column grid fraction templates,
 * row borders, and smooth responsive design.
 */
export default function Table<T>({
  columns,
  data,
  keyExtractor,
  emptyMessage = 'No items found.',
  ariaLabel = 'Data table',
  gridTemplateColumns = '2fr 1.5fr 1.5fr ',
  currentPage,
  totalPages,
  pageNumbers,
  onPageChange,
  className = '',
}: TableProps<T>) {
  return (
    <div className={`w-full ${className}`}>
      {/* ── Outer Card Wrapper with Rounded Corners (rounded-lg) ─────── */}
      <div className="w-full overflow-hidden rounded-lg border border-grey-100 bg-white shadow-sm">
        {/* Table Header (Desktop View) */}
        <TableHeader columns={columns} gridTemplateColumns={gridTemplateColumns} />

        {/* Table Rows or Empty State */}
        <section aria-label={ariaLabel} aria-live="polite">
          {data.length === 0 ? (
            <EmptyState message={emptyMessage} />
          ) : (
            data.map((item, index) => (
              <TableRow
                key={keyExtractor(item, index)}
                item={item}
                index={index}
                columns={columns}
                gridTemplateColumns={gridTemplateColumns}

              />
            ))
          )}
        </section>
      </div>

      {/* Pagination Controls */}
      {totalPages && totalPages > 1 && onPageChange && (
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageNumbers={pageNumbers}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
