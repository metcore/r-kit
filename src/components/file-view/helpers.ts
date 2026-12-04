export function getExtension(name: string): string {
  const dotIndex = name.lastIndexOf('.');
  return dotIndex === -1 ? '' : name.slice(dotIndex + 1).toLowerCase();
}

/**
 * Nama untuk modal pratinjau. `fileName` diturunkan dari `src` (File, URL,
 * atau data URL); `name` adalah prop nama tampilan.
 * - Tanpa `name`: judul dan nama unduhan = `fileName` (perilaku lama).
 * - Dengan `name`: judul = `name`; nama unduhan = `name` ditambah ekstensi
 *   dari `fileName` kalau `name` belum berakhiran ekstensi yang sama
 *   (mis. "Kontrak 2026" → "Kontrak 2026.pdf").
 */
export function getPreviewNames(
  fileName: string,
  name?: string | null
): { title: string; downloadName: string } {
  if (name == null) return { title: fileName, downloadName: fileName };
  const ext = getExtension(fileName);
  const downloadName =
    name.trim() === ''
      ? fileName
      : ext === '' || getExtension(name) === ext
        ? name
        : `${name}.${ext}`;
  return { title: name, downloadName };
}
