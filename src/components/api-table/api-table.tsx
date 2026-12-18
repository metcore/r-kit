import { type CSSProperties, type Key, type ReactElement } from 'react';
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
  language,
}: ApiTableProps<T, F>): ReactElement => {
  const msg = getRKitMessages(language).apiTable;
  // `null` eksplisit tetap dihormati, sama seperti default parameter.
  const emptyText = emptyTextProp === undefined ? msg.empty : emptyTextProp;
  const colCount = columns.length;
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
        <div className="overflow-x-auto">
          <Table
            className="w-full table-auto rounded-none! border-0!"
            bordered={bordered}
            hoverable={hoverable}
            striped={striped}
            aria-busy={t.isFetching}
            responsive={responsive}
          >
            <TableHead>
              <TableRow isHeader>
                {columns.map((col) => {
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
                        hideClass
                      )}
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
                  const resolvedKey =
                    rowKey != null ? rowKey(row, ri) : defaultRowKey(row, ri);
                  const rowOpts = rowOptions?.(row, resolvedKey, ri);

                  return (
                    <TableRow
                      key={resolvedKey}
                      onClick={
                        onRowClick != null
                          ? () => onRowClick(row, ri)
                          : undefined
                      }
                      className={cn(
                        onRowClick != null ? 'cursor-pointer' : undefined,
                        rowOpts?.className
                      )}
                    >
                      {columns.map((col) => {
                        const value = getPath(row, col.key);
                        const alignClass =
                          col.align != null ? alignCls[col.align] : 'text-left';
                        const hideClass = col.hideBelow
                          ? hideBelowCls[col.hideBelow]
                          : '';
                        return (
                          <TableCell
                            key={col.key}
                            style={widthStyle(col)}
                            className={joinCls(
                              alignClass,
                              hideClass,
                              widthCls(col),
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
