import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Jarak kiri tiap kolom terkunci = jumlah lebar kolom terkunci sebelumnya.
 * Lebarnya diukur dari header karena kolom `table-auto` mengikuti isi.
 */
export function useStickyOffsets(flags: boolean[], columnsKey: string) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [offsets, setOffsets] = useState<number[]>([]);
  const signature = flags.map((flag) => (flag ? '1' : '0')).join('');

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    if (wrapper === null || !signature.includes('1')) return;

    const heads = Array.from(
      wrapper.querySelectorAll<HTMLElement>('thead > tr > th')
    );

    const measure = () => {
      let left = 0;
      const next = heads.map((head, index) => {
        const offset = left;
        if (signature[index] === '1')
          left += head.getBoundingClientRect().width;
        return offset;
      });
      setOffsets((prev) =>
        prev.length === next.length && prev.every((v, i) => v === next[i])
          ? prev
          : next
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    heads.forEach((head) => observer.observe(head));
    return () => observer.disconnect();
    // columnsKey: kolom yang diganti atau ditukar membuat header baru, jadi
    // yang diamati harus ikut diperbarui.
  }, [signature, columnsKey]);

  return { wrapperRef, offsets };
}
