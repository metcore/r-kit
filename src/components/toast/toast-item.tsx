import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from 'react';
import Toast from './toast-card';
import type { ToastProps } from './type';

export default function ToastItem({
  onRemove,
  duration = 4000,
  ...props
}: ToastProps & {
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remainingRef = useRef(duration);
  const startedAtRef = useRef(0);
  const closingRef = useRef(false);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const onRemoveRef = useRef(onRemove);
  onRemoveRef.current = onRemove;

  const clearTimer = () => {
    if (timerRef.current === null) return;
    clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  const close = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    clearTimer();
    setOpen(false);
    setTimeout(() => onRemoveRef.current(), 200); // tunggu animasi selesai
  }, []);

  const startTimer = useCallback(() => {
    if (closingRef.current || timerRef.current !== null) return;
    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(close, remainingRef.current);
  }, [close]);

  // Sisa waktu disimpan saat berhenti, jadi setelah dilanjutkan toast hanya
  // tampil selama sisa durasinya, bukan mulai dari awal lagi.
  const pauseTimer = () => {
    if (timerRef.current === null) return;
    clearTimer();
    const elapsed = Date.now() - startedAtRef.current;
    remainingRef.current = Math.max(0, remainingRef.current - elapsed);
  };

  const resumeIfIdle = () => {
    if (!hoveredRef.current && !focusedRef.current) startTimer();
  };

  useEffect(() => {
    requestAnimationFrame(() => setOpen(true));
    startTimer();
    return clearTimer;
  }, [startTimer]);

  // Hanya kursor mouse yang menahan toast. Di layar sentuh, pointerleave
  // sering tidak pernah terjadi setelah ketukan, sehingga toast bisa tertahan
  // selamanya.
  const handlePointerEnter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    hoveredRef.current = true;
    pauseTimer();
  };

  const handlePointerLeave = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    hoveredRef.current = false;
    resumeIfIdle();
  };

  // Pengguna keyboard yang sedang fokus ke tombol di dalam toast juga butuh
  // toast tetap ada sampai fokusnya keluar.
  const handleFocus = () => {
    focusedRef.current = true;
    pauseTimer();
  };

  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    focusedRef.current = false;
    resumeIfIdle();
  };

  return (
    <div
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={`transition-all duration-200 ${
        open ? 'translate-y-0 opacity-100' : 'translate-y-2 scale-95 opacity-0'
      }`}
    >
      <Toast {...props} onClose={close} />
    </div>
  );
}
