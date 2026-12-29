import React, { useEffect, useRef, useState } from 'react';
import { Dropdown, DropdownContent, DropdownTrigger } from '../dropdown';
import ColorPickerPanel from './color-picker-panel';
import { hsvToRgb, parseColor, rgbToHex } from './helpers';
import type { BaseColorPickerProps, ColorValue, HSV } from './type';

export function BaseColorPicker({
  value,
  defaultColor = '',
  onChange,
  children,
  language,
}: BaseColorPickerProps): React.ReactElement {
  const initialInput = typeof value === 'string' ? value : defaultColor;
  const init = parseColor(initialInput);
  const [hsv, setHsv] = useState<HSV>(init.hsv);
  const [alpha, setAlpha] = useState<number>(init.alpha);
  const [hasValue, setHasValue] = useState<boolean>(init.valid);
  const [open, setOpen] = useState<boolean>(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const rgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
  const hex = rgbToHex(rgb.r, rgb.g, rgb.b);

  const openPicker = () => setOpen(true);
  const closePicker = () => setOpen(false);
  const toggle = () => setOpen((o) => !o);

  const color = hasValue
    ? {
        hex,
        rgb,
        alpha,
        hsv,
      }
    : null;

  const display = !hasValue
    ? ''
    : alpha < 1
      ? `${hex} · ${Math.round(alpha * 100)}%`
      : hex;

  const onChangeRef = useRef<((color: ColorValue) => void) | undefined>(
    onChange
  );
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Nilai terbaru dibaca handler; drag memanggil handler berkali-kali sebelum
  // render berikutnya.
  const latestRef = useRef({ hsv, alpha, hasValue });
  latestRef.current = { hsv, alpha, hasValue };
  const lastEmittedHexRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof value !== 'string') return;
    // `value` ini hanya gema dari onChange kita sendiri. Mengurai ulang hex
    // akan membuang hue (mis. saat hitam) dan transparansi yang baru dipilih.
    if (value !== '' && value === lastEmittedHexRef.current) return;
    lastEmittedHexRef.current = null;

    const next = parseColor(value);
    setHsv(next.hsv);
    setAlpha(next.alpha);
    setHasValue(next.valid);
  }, [value]);

  // onChange dikirim dari handler, bukan dari effect yang memantau state:
  // effect ikut jalan saat `value` diganti dari luar, sehingga mengosongkan
  // form malah mengisi field dengan #000000.
  const applyColor = (nextHsv: HSV, nextAlpha: number): void => {
    const prev = latestRef.current;
    const prevRgb = hsvToRgb(prev.hsv.h, prev.hsv.s, prev.hsv.v);
    const nextRgb = hsvToRgb(nextHsv.h, nextHsv.s, nextHsv.v);
    const nextHex = rgbToHex(nextRgb.r, nextRgb.g, nextRgb.b);
    const isUnchanged =
      prev.hasValue &&
      prev.alpha === nextAlpha &&
      rgbToHex(prevRgb.r, prevRgb.g, prevRgb.b) === nextHex;

    latestRef.current = { hsv: nextHsv, alpha: nextAlpha, hasValue: true };
    setHsv(nextHsv);
    setAlpha(nextAlpha);
    setHasValue(true);
    if (isUnchanged) return;

    lastEmittedHexRef.current = nextHex;
    onChangeRef.current?.({
      hex: nextHex,
      rgb: nextRgb,
      alpha: nextAlpha,
      hsv: nextHsv,
    });
  };

  const applyHsv = (next: HSV): void =>
    applyColor(next, latestRef.current.alpha);
  const applyAlpha = (next: number): void =>
    applyColor(latestRef.current.hsv, next);

  // Pemicu dropdown adalah pembungkus yang tidak bisa difokus, jadi kontrol
  // yang benar-benar dipakai membuka panel dicatat sendiri.
  const openerRef = useRef<HTMLElement | null>(null);
  const rememberOpener = (e: React.SyntheticEvent): void => {
    const target = e.target as HTMLElement;
    // Event dari panel (portal) ikut naik ke sini lewat pohon React
    if (wrapRef.current?.contains(target) !== true) return;
    openerRef.current = target.closest<HTMLElement>('button, input');
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e: MouseEvent): void => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className="relative"
      onPointerDownCapture={rememberOpener}
      onKeyDownCapture={rememberOpener}
    >
      <Dropdown>
        <DropdownTrigger>
          {children({
            open,
            toggle,
            openPicker,
            closePicker,
            color,
            rgb,
            alpha,
            display,
            hasValue,
          })}
        </DropdownTrigger>
        <DropdownContent
          className="rounded-2xl border-0 p-0 shadow-none"
          onCloseAutoFocus={() => openerRef.current?.focus()}
        >
          <ColorPickerPanel
            hsv={hsv}
            alpha={alpha}
            onHsv={applyHsv}
            onAlpha={applyAlpha}
            onColor={applyColor}
            language={language}
          />
        </DropdownContent>
      </Dropdown>
    </div>
  );
}
