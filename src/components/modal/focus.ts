const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export const getFocusable = (root: HTMLElement): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));

/**
 * Kembalikan fokus ke elemen pemicu. Hanya dilakukan bila fokus sedang tidak
 * berada di mana pun (elemen yang fokus ikut dilepas dari halaman), supaya
 * tidak merebut fokus dari elemen yang sudah dipilih pengguna.
 */
export const restoreFocus = (el: HTMLElement | null) => {
  if (el === null || !el.isConnected) return;
  const active = document.activeElement;
  if (active !== null && active !== document.body) return;
  el.focus({ preventScroll: true });
};

/** Jaga fokus Tab tetap berputar di dalam `root`. */
export const trapTabKey = (e: KeyboardEvent, root: HTMLElement) => {
  const focusable = getFocusable(root);
  if (focusable.length === 0) {
    e.preventDefault();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;

  if (!root.contains(active)) {
    e.preventDefault();
    first.focus();
    return;
  }

  if (e.shiftKey) {
    // Wadah dialog sendiri menerima fokus awal; Shift+Tab dari sana harus
    // berputar ke belakang, bukan keluar dari dialog.
    if (active === first || active === root) {
      e.preventDefault();
      last.focus();
    }
  } else if (active === last) {
    e.preventDefault();
    first.focus();
  }
};
