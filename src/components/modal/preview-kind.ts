export type PreviewKind =
  | 'image'
  | 'video'
  | 'audio'
  | 'pdf'
  | 'csv'
  | 'text'
  | 'none';

const TEXT_LIKE_MIME = new Set(['application/json', 'application/xml']);

export function getPreviewKind(type?: string | null): PreviewKind {
  const mime = (type ?? '').split(';')[0].trim().toLowerCase();
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('audio/')) return 'audio';
  if (mime === 'application/pdf') return 'pdf';
  if (mime === 'text/csv') return 'csv';
  if (mime.startsWith('text/') || TEXT_LIKE_MIME.has(mime)) return 'text';
  return 'none';
}
