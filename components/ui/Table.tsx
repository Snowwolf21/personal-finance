'use client';

import { useId, type ReactNode } from 'react';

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
  /**
   * CSS grid-template-columns value used on MOBILE screens (< 768px).
   * Default: "1.5fr 1.5fr 1.5fr" (3 equal columns).
   * Columns with `className: 'hidden md:flex'` are removed from the grid on mobile
   * automatically, so the remaining columns fill the 3 tracks.
   */
  mobileGridTemplateColumns?: string;
  /**
   * CSS grid-template-columns value used on DESKTOP screens (lg+, 1024px+).
   * Example: "1.5fr 1.5fr 1.5fr 1.5fr"
   */
  gridTemplateColumns?: string;
  /**
   * CSS grid-template-columns value used on TABLET screens (md–lg, 768–1023px).
   * Falls back to `gridTemplateColumns` if not provided.
   * Example: "2fr 1.5fr 1.5fr 1.5fr"
   */
  tabletGridTemplateColumns?: string;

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
 * Uses `.tbl-row` CSS class — the responsive grid-template-columns is applied
 * by the scoped <style> element rendered in the parent Table component.
 */
function TableHeader<T>({ columns }: { columns: Column<T>[] }) {
  return (
    <div
      className="tbl-row grid gap-3 md:gap-4 py-3 md:py-4 px-4 font-semibold text-grey-500 bg-beige-100 border-b border-grey-100"
      aria-hidden="true"
    >
      {columns.map((col) => {
        const alignClass = getAlignmentClasses(col.align);
        const headerCustomClass = col.headerClassName ?? col.className ?? '';
        return (
          <div
            key={col.key}
            className={`flex items-center ${alignClass} ${headerCustomClass}  md:text-s lg:text-m h-10`}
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
 * Always uses CSS grid — layout is controlled entirely by the scoped <style>
 * element in the parent Table component.
 *
 * Mobile  (< 768px):    3-column grid (mobileGridTemplateColumns)
 * Tablet  (768–1023px): wider first column (tabletGridTemplateColumns)
 * Desktop (1024px+):    equal columns (gridTemplateColumns)
 *
 * Columns with `hidden md:flex` are set to display:none on mobile, which
 * removes them from grid placement — so the visible columns fill the tracks.
 */
function TableRow<T>({
  item,
  index,
  columns,
}: {
  item: T;
  index: number;
  columns: Column<T>[];
}) {
  return (
    <div
      className="tbl-row  grid items-center gap-3 md:gap-4 py-3 md:py-4 border-b border-grey-100 last:border-b-0 hover:bg-beige-100/30 transition-colors [content-visibility:auto]"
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
 *
 * Responsive grid layout:
 *   - Mobile  (< 768px):  `flex` row per item — columns appear side-by-side as flex items.
 *   - Tablet  (768–1023px): CSS grid using `tabletGridTemplateColumns`.
 *   - Desktop (1024px+):  CSS grid using `gridTemplateColumns`.
 *
 * The grid template is applied via a scoped <style> element (using React's useId),
 * so different Table instances on the same page don't interfere with each other.
 */
export default function Table<T>({
  columns,
  data,
  keyExtractor,
  emptyMessage = 'No items found.',
  ariaLabel = 'Data table',
  gridTemplateColumns = '1.5fr 1.5fr 1.5fr 1.5fr',
  tabletGridTemplateColumns,
  mobileGridTemplateColumns = '2fr 1.5fr 1.5fr',
  currentPage,
  totalPages,
  pageNumbers,
  onPageChange,
  className = '',
}: TableProps<T>) {
  // React's useId generates a unique string per component instance.
  // We strip colons so the ID is valid as a CSS class name.
  const uid = useId().replace(/:/g, '');
  const scopeClass = `tbl-${uid}`;

  // Tablet falls back to the desktop columns if no separate tablet value is given.
  const tabletCols = tabletGridTemplateColumns ?? gridTemplateColumns;

  return (
    <div className={`w-full ${scopeClass} ${className} `}>
      {/*
      
       *
       * Columns with `hidden md:flex` have display:none on mobile, so they are
       * excluded from grid placement — visible columns fill the 3 mobile tracks.
       */}
      <style>{`
        .${scopeClass} .tbl-row { grid-template-columns: ${mobileGridTemplateColumns}; }
        @media (min-width: 768px)  { .${scopeClass} .tbl-row { grid-template-columns: ${tabletCols}; } }
        @media (min-width: 1024px) { .${scopeClass} .tbl-row { grid-template-columns: ${gridTemplateColumns}; } }
      `}</style>

      {/* ── Outer Card Wrapper ─────────────────────────────────────────── */}
      <div className="w-full overflow-hidden rounded-lg border border-grey-100 bg-white shadow-sm">

        {/* Header row — hidden on mobile, uses grid on tablet/desktop */}
        <TableHeader columns={columns} />

        {/* Data rows or empty state message */}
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
              />
            ))
          )}
        </section>
      </div>

      {/* Pagination — only rendered when there is more than one page */}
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
