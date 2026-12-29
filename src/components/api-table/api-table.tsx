import {
  Fragment,
  useId,
  useState,
  type CSSProperties,
  type Key,
  type ReactElement,
} from 'react';
import { Icon } from '../icons';
import {
  Table,
  TableBody,
  TableCell,
  TableCellHead,
  TableHead,
  TablePagination,
  TableRow,
} from '../table';
import { Text } from '../text';
import type {
  ApiTableColumn,
  ApiTableProps,
  Filters,
  HideBelow,
  RowLike,
} from './types';
import { getPath } from './utils';
import { useStickyOffsets } from './use-sticky-offsets';
import { getRKitMessages } from '../../lib/locale';
import { cn } from '../../lib/utils';

function defaultRowKey(row: RowLike, index: number): Key {
  const rowId = (row as { id?: Key }).id;
  return rowId ?? index;
}

const hideBelowCls: Record<HideBelow, string> = {
  sm: 'hidden sm:table-cell',
  md: 'hidden md:table-cell',
  lg: 'hidden lg:table-cell',
  xl: 'hidden xl:table-cell',
};

// Sengaja tidak memakai cn/tailwind-merge: class kolom dari consumer (mis.
// `flex` untuk layout kartu) tidak boleh menghapus `hidden` dari hideBelow.
const joinCls = (...cls: (string | undefined)[]) =>
  cls.filter(Boolean).join(' ');

const alignCls = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} as const;

export const ApiTable = <
  T extends RowLike = RowLike,
  F extends Record<keyof F, string> = Filters,
>({
  t,
  columns,
  emptyText: emptyTextProp,
  rowKey,
  onRowClick,
  renderEmptyData,
  loadingRowCount,
  rowOptions,
  showPagination,
  perPages,
  responsive = false,
  bordered = true,
  striped = false,
  hoverable = false,
  renderExpandedRow,
  language,
}: ApiTableProps<T, F>): ReactElement => {
  const msg = getRKitMessages(language).apiTable;
  // `null` eksplisit tetap dihormati, sama seperti default parameter.
  const emptyText = emptyTextProp === undefined ? msg.empty : emptyTextProp;
  const isExpandable = renderExpandedRow != null;
  const colCount = columns.length + (isExpandable ? 1 : 0);
  const skeletonCount = loadingRowCount ?? Math.min(t.pageSize, 8);

  // Lewat CSS variable supaya di mode responsive lebar hanya berlaku mulai md.
  const widthStyle = (col: ApiTableColumn<T>): CSSProperties | undefined =>
    col.width == null
      ? undefined
      : ({
          '--rk-col-w':
            typeof col.width === 'number' ? `${col.width}px` : col.width,
        } as CSSProperties);
  const widthCls = (col: ApiTableColumn<T>) =>
    col.width == null
      ? undefined
      : responsive
        ? 'md:w-(--rk-col-w)'
        : 'w-(--rk-col-w)';

  // Tombol buka/tutup ikut terkunci bila ada kolom terkunci, supaya kolom
  // terkunci tidak menggeser melewatinya.
  const hasSticky = columns.some((col) => col.sticky === 'left');
  const stickyFlags = [
    ...(isExpandable ? [hasSticky] : []),
    ...columns.map((col) => col.sticky === 'left'),
  ];
  const { wrapperRef, offsets } = useStickyOffsets(
    stickyFlags,
    columns.map((col) => col.key).join('|')
  );
  const firstCol = isExpandable ? 1 : 0;

  const stickyStyle = (index: number): CSSProperties | undefined =>
    stickyFlags[index] === true ? { left: offsets[index] ?? 0 } : undefined;
  const stickyCls = (index: number, bg: 'header' | 'cell') => {
    if (stickyFlags[index] !== true) return undefined;
    // Latar sel mengikuti barisnya (striped, hover, rowOptions) dan harus
    // pekat, supaya kolom yang bergeser tidak terlihat di belakangnya.
    if (bg === 'header') return 'sticky z-2 bg-gray-50';
    return responsive
      ? 'md:sticky md:z-1 md:bg-inherit'
      : 'sticky z-1 bg-inherit';
  };

  const rowKeyOf = (row: T, index: number): Key =>
    rowKey != null ? rowKey(row, index) : defaultRowKey(row, index);

  // Baris yang terbuka hanya berlaku untuk halaman, urutan, dan saringan saat
  // dibuka; begitu salah satunya berganti, semuanya tertutup.
  const expandId = useId();
  const [expanded, setExpanded] = useState<{ view: string; keys: Key[] }>({
    view: '',
    keys: [],
  });
  const view = isExpandable
    ? JSON.stringify([
        t.page,
        t.pageSize,
        t.sort,
        t.filters,
        t.searchValue,
        t.data.map(rowKeyOf),
      ])
    : '';
  const expandedKeys = expanded.view === view ? expanded.keys : [];
  const toggleExpanded = (key: Key) =>
    setExpanded({
      view,
      keys: expandedKeys.includes(key)
        ? expandedKeys.filter((k) => k !== key)
        : [...expandedKeys, key],
    });

  const showRefetchBadge = t.isFetching && !t.loading;

  const ariaSortValue = (key: string): 'ascending' | 'descending' | 'none' => {
    if (t.sort.by !== key) return 'none';
    return t.sort.order === 'asc' ? 'ascending' : 'descending';
  };

  const tableMarkup = (
    <div className="relative">
      {showRefetchBadge && (
        <div
          aria-label="Loading"
          role="status"
          className="pointer-events-none absolute top-3 right-3 z-10 flex items-center gap-1.5 rounded-full border border-slate-100 bg-white px-3 py-1"
        >
          <div className="h-3 w-3 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
          <span className="text-xs text-slate-500">{msg.loading}</span>
        </div>
      )}

      <div
        className={cn(
          'rounded-lg',
          responsive ? 'md:overflow-hidden' : 'overflow-hidden',
          bordered &&
            (responsive
              ? 'md:border md:border-gray-300'
              : 'border border-gray-300')
        )}
      >
        <div ref={wrapperRef} className="overflow-x-auto">
          <Table
            className={cn(
              'w-full table-auto rounded-none! border-0!',
              // overflow-hidden bawaan Table menjadikan tabel wadah gulirnya
              // sendiri, sehingga kolom terkunci ikut bergeser.
              hasSticky && 'overflow-visible!'
            )}
            bordered={bordered}
            hoverable={hoverable}
            // Baris detail menggeser hitungan genap/ganjil CSS, jadi warna
            // selang-seling dipasang per baris di bawah.
            striped={striped && !isExpandable}
            aria-busy={t.isFetching}
            responsive={responsive}
          >
            <TableHead>
              <TableRow isHeader>
                {isExpandable && (
                  <TableCellHead
                    style={stickyStyle(0)}
                    className={joinCls('w-px', stickyCls(0, 'header'))}
                  >
                    {null}
                  </TableCellHead>
                )}
                {columns.map((col, ci) => {
                  const sortKey = col.sortKey ?? col.key;
                  const isActive =
                    col.sortable === true && t.sort.by === sortKey;
                  const alignClass =
                    col.align != null ? alignCls[col.align] : 'text-left';
                  const hideClass =
                    col.hideBelow != null ? hideBelowCls[col.hideBelow] : '';

                  return (
                    <TableCellHead
                      key={col.key}
                      className={joinCls(
                        'whitespace-nowrap',
                        alignClass,
                        hideClass,
                        stickyCls(ci + firstCol, 'header'),
                        col.className
                      )}
                      style={stickyStyle(ci + firstCol)}
                      sortable={col.sortable}
                      aria-sort={
                        col.sortable === true
                          ? ariaSortValue(sortKey)
                          : undefined
                      }
                      onClick={
                        col.sortable === true
                          ? () => t.toggleSort(sortKey)
                          : undefined
                      }
                    >
                      {col.sortable === true ? (
                        <div
                          className={`flex items-center gap-1 ${
                            isActive ? 'text-gray-900' : 'text-gray-900'
                          }`}
                        >
                          <Text as="h5" variant="t1" weight="semibold">
                            {col.header != null ? col.header : col.key}
                          </Text>
                          <Icon
                            name={
                              t.sort.by === sortKey
                                ? t.sort.order === 'asc'
                                  ? 'arrow-up-small'
                                  : 'arrow-down-small'
                                : 'sort-vertical'
                            }
                            size={15}
                            className="shrink-0"
                          />
                        </div>
                      ) : (
                        <Text as="h5" variant="t1" weight="semibold">
                          {col.header}
                        </Text>
                      )}
                    </TableCellHead>
                  );
                })}
              </TableRow>
            </TableHead>

            <TableBody>
              {t.loading &&
                Array.from({ length: skeletonCount }).map((_, ri) => (
                  <TableRow key={`sk-${ri}`} aria-hidden="true">
                    {isExpandable && (
                      <TableCell className="w-px">{null}</TableCell>
                    )}
                    {columns.map((col) => (
                      <TableCell
                        key={col.key}
                        style={widthStyle(col)}
                        className={joinCls(
                          col.hideBelow != null
                            ? hideBelowCls[col.hideBelow]
                            : undefined,
                          widthCls(col),
                          col.className
                        )}
                      >
                        <div className="h-3.5 w-full max-w-32 animate-pulse rounded bg-slate-100" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}

              {t.error != null && (
                <TableRow>
                  <TableCell colSpan={colCount}>
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-1 py-8 text-center">
                      <Icon name="info-circle-fill" />
                      <p className="text-sm font-medium text-slate-700">
                        {msg.loadFailed}
                      </p>
                      <p className="text-xs text-slate-500">
                        {t.error.message}
                      </p>
                      <button
                        type="button"
                        onClick={t.refetch}
                        className="mt-3 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700 active:scale-95"
                      >
                        {msg.tryAgain}
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              )}

              {!t.loading &&
                t.error == null &&
                t.data.length === 0 &&
                (renderEmptyData !== undefined ? (
                  renderEmptyData
                ) : (
                  <TableRow className="max-md:col-start-1 max-md:grid-cols-1">
                    <TableCell colSpan={colCount}>
                      <div className="flex flex-col items-center gap-1 text-center text-slate-400">
                        <Icon name="file-list-search" size={50} />
                        <p className="text-sm">{emptyText}</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}

              {!t.loading &&
                t.data.map((row, ri) => {
                  const resolvedKey = rowKeyOf(row, ri);
                  const rowOpts = rowOptions?.(row, resolvedKey, ri);

                  const detail = renderExpandedRow?.(row, ri);
                  const canExpand =
                    detail !== null && detail !== undefined && detail !== false;
                  const isExpanded =
                    canExpand && expandedKeys.includes(resolvedKey);
                  const detailId = `${expandId}-${resolvedKey}`;

                  return (
                    <Fragment key={resolvedKey}>
                      <TableRow
                        onClick={
                          onRowClick != null
                            ? () => onRowClick(row, ri)
                            : undefined
                        }
                        className={cn(
                          onRowClick != null ? 'cursor-pointer' : undefined,
                          hasSticky && 'bg-white',
                          striped &&
                            isExpandable &&
                            ri % 2 === 1 &&
                            'bg-gray-50',
                          rowOpts?.className
                        )}
                      >
                        {isExpandable && (
                          <TableCell
                            style={stickyStyle(0)}
                            className={joinCls(
                              'w-px max-md:order-last',
                              stickyCls(0, 'cell')
                            )}
                          >
                            {canExpand && (
                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                aria-controls={
                                  isExpanded ? detailId : undefined
                                }
                                aria-label={
                                  isExpanded ? msg.collapseRow : msg.expandRow
                                }
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleExpanded(resolvedKey);
                                }}
                                className="grid size-6 cursor-pointer place-items-center rounded text-gray-900 hover:bg-gray-200"
                              >
                                <Icon
                                  name={
                                    isExpanded
                                      ? 'angle-down-small'
                                      : 'angle-right-small'
                                  }
                                  size={16}
                                />
                              </button>
                            )}
                          </TableCell>
                        )}
                        {columns.map((col, ci) => {
                          const value = getPath(row, col.key);
                          const alignClass =
                            col.align != null
                              ? alignCls[col.align]
                              : 'text-left';
                          const hideClass = col.hideBelow
                            ? hideBelowCls[col.hideBelow]
                            : '';
                          return (
                            <TableCell
                              key={col.key}
                              style={{
                                ...widthStyle(col),
                                ...stickyStyle(ci + firstCol),
                              }}
                              className={joinCls(
                                alignClass,
                                hideClass,
                                widthCls(col),
                                stickyCls(ci + firstCol, 'cell'),
                                col.className
                              )}
                            >
                              {col.render != null ? (
                                col.render(value, row, ri)
                              ) : value == null || value === '' ? (
                                <span className="text-slate-300">—</span>
                              ) : (
                                String(value)
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                      {isExpanded && (
                        <TableRow className="bg-white hover:bg-white!">
                          <TableCell
                            id={detailId}
                            colSpan={colCount}
                            className="max-md:col-span-2"
                          >
                            {hasSticky ? (
                              // Detail ikut diam saat tabel digeser; tanpa ini
                              // isinya hilang ke kiri.
                              <div className="sticky left-4 w-fit">
                                {detail}
                              </div>
                            ) : (
                              detail
                            )}
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })}
            </TableBody>
          </Table>
        </div>

        {showPagination == true && (
          <div
            className={cn(
              'px-4 py-3',
              // Table bordered menghapus garis bawah baris terakhir (biar
              // menyatu dengan bingkai), jadi pemisah ke pagination dipasang di sini.
              bordered &&
                (responsive
                  ? 'md:border-t md:border-gray-300'
                  : 'border-t border-gray-300')
            )}
          >
            <TablePagination
              perPages={perPages}
              currentPage={t.page}
              totalPage={t.totalPages}
              selectedPerpage={t.pageSize}
              onChangePerpage={(val) => t.setPageSize(val)}
              numberOnClick={(p) => t.setPage(p)}
              prevOnClick={() => t.setPage(Math.max(t.page - 1, 1))}
              nextOnClick={() => t.setPage(Math.min(t.page + 1, t.totalPages))}
              language={language}
            />
          </div>
        )}
      </div>
    </div>
  );

  return tableMarkup;
};
