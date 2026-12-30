import { useSyncExternalStore } from 'react';

export interface TableQueryState {
  page: number;
  pageSize: number;
  search: string;
  sortBy: string | null;
  sortOrder: 'asc' | 'desc' | null;
}

// Query string dibaca langsung dari URL browser, tanpa router tertentu,
// supaya hook ini jalan di Next.js maupun React Router dan pustaka router
// tidak ikut terbundel ke paket.
const QUERY_CHANGE_EVENT = 'r-kit:table-query-change';

const subscribe = (onChange: () => void) => {
  window.addEventListener('popstate', onChange);
  window.addEventListener(QUERY_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(QUERY_CHANGE_EVENT, onChange);
  };
};

const getSnapshot = () => window.location.search;
const getServerSnapshot = () => '';

export function useTableQuery(tableId: string) {
  const search = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  const searchParams = new URLSearchParams(search);

  const get = (key: string) => searchParams.get(`${tableId}_${key}`);

  const set = (key: string, value?: string | number | null) => {
    // Baca ulang dari URL, bukan dari render terakhir, supaya dua set()
    // berurutan dalam satu handler tidak saling menimpa.
    const next = new URLSearchParams(window.location.search);

    const paramKey = `${tableId}_${key}`;

    if (value === undefined || value === null || value === '') {
      next.delete(paramKey);
    } else {
      next.set(paramKey, String(value));
    }

    const query = next.toString();
    const { pathname, hash } = window.location;
    window.history.replaceState(
      window.history.state,
      '',
      `${pathname}${query ? `?${query}` : ''}${hash}`
    );
    window.dispatchEvent(new Event(QUERY_CHANGE_EVENT));
  };

  return {
    page: Number(get('page') ?? 1),
    pageSize: Number(get('pageSize') ?? 10),
    search: get('search') ?? '',
    sortBy: get('sortBy'),
    sortOrder: (get('sortOrder') as 'asc' | 'desc' | null) ?? null,
    setPage: (v: number) => set('page', v),
    setPageSize: (v: number) => set('pageSize', v),
    setSearch: (v: string) => set('search', v),
    setSortBy: (v: string | null) => set('sortBy', v),
    setSortOrder: (v: string | null) => set('sortOrder', v),
  };
}

export const clamp = (n: number, min: number, max: number): number =>
  Math.min(Math.max(n, min), max);

export function getPageItems(
  current: number,
  totalPages: number
): (number | '…')[] {
  if (totalPages <= 1) return [1];
  const delta = 1;
  const left = Math.max(2, current - delta);
  const right = Math.min(totalPages - 1, current + delta);
  const out: (number | '…')[] = [1];
  if (left > 2) out.push('…');
  for (let i = left; i <= right; i += 1) out.push(i);
  if (right < totalPages - 1) out.push('…');
  out.push(totalPages);
  return out;
}
