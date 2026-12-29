import type { DateFormat } from './type';

const monthsShort = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const monthsFull = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const daysFull = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

// Get format configuration
const getFormatConfig = (format: DateFormat) => {
  switch (format) {
    case 'DD-MM-YYYY':
      return { separator: '-', placeholder: 'DD-MM-YYYY', maxLength: 10 };
    case 'DD/MM/YYYY':
      return { separator: '/', placeholder: 'DD/MM/YYYY', maxLength: 10 };
    case 'DD MMM YYYY':
      return { separator: ' ', placeholder: 'DD MMM YYYY', maxLength: 11 };
    case 'DD MMMM YYYY':
      return { separator: ' ', placeholder: 'DD MMMM YYYY', maxLength: 18 };
    case 'dddd, DD MMMM YYYY':
      return {
        separator: ' ',
        placeholder: 'dddd, DD MMMM YYYY',
        maxLength: 28,
      };
    case 'YYYY-MM-DD':
      return { separator: '-', placeholder: 'YYYY-MM-DD', maxLength: 10 };
    case 'MM/DD/YYYY':
      return { separator: '/', placeholder: 'MM/DD/YYYY', maxLength: 10 };
    default:
      return { separator: '-', placeholder: 'DD-MM-YYYY', maxLength: 10 };
  }
};

/**
 * Rapikan teks yang diketik di format angka (DD-MM-YYYY dan sejenisnya).
 * Pemisah muncul sendiri setelah satu bagian penuh, dan pemisah yang ikut
 * diketik pengguna tidak digandakan. Saat menghapus (`isDeleting`) pemisah di
 * ujung tidak ditambahkan lagi, supaya bisa dihapus.
 */
const autoFormatDateInput = (
  value: string,
  format: DateFormat,
  isDeleting = false
): string => {
  const { separator } = getFormatConfig(format);
  const lengths = format === 'YYYY-MM-DD' ? [4, 2, 2] : [2, 2, 4];
  const parts = [''];

  for (const char of value) {
    const index = parts.length - 1;
    const isLast = index === lengths.length - 1;

    if (/\d/.test(char)) {
      if (parts[index].length < lengths[index]) parts[index] += char;
      else if (!isLast) parts.push(char);
    } else if (/[-/.\s]/.test(char) && parts[index] !== '' && !isLast) {
      parts.push('');
    }
  }

  const index = parts.length - 1;
  const isPartFull = parts[index].length === lengths[index];
  if (!isDeleting && isPartFull && index < lengths.length - 1) parts.push('');

  return parts.join(separator);
};

// Format Date to custom format
// Nama bulan dan hari bisa diganti lewat parameter; bawaannya daftar di atas.
const formatDateToString = (
  date: Date | null,
  format: DateFormat,
  shortMonths: readonly string[] = monthsShort,
  fullMonths: readonly string[] = monthsFull,
  fullDays: readonly string[] = daysFull
): string => {
  if (!date) return '';

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const monthShort = shortMonths[date.getMonth()];
  const monthFull = fullMonths[date.getMonth()];
  const year = date.getFullYear();

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  const time = `${hours}:${minutes}:${seconds}`;

  switch (format) {
    case 'DD-MM-YYYY':
      return `${day}-${month}-${year}`;

    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;

    case 'DD MMM YYYY':
      return `${day} ${monthShort} ${year}`;

    case 'DD MMMM YYYY':
      return `${day} ${monthFull} ${year}`;

    case 'dddd, DD MMMM YYYY':
      return `${fullDays[date.getDay()]}, ${day} ${monthFull} ${year}`;

    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;

    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`;

    case 'DD-MM-YYYY HH:mm:ss':
      return `${day}-${month}-${year} ${time}`;

    case 'DD/MM/YYYY HH:mm:ss':
      return `${day}/${month}/${year} ${time}`;

    case 'DD MMM YYYY HH:mm:ss':
      return `${day} ${monthShort} ${year} ${time}`;

    case 'DD MMM YYYY - HH:mm:ss':
      return `${day} ${monthShort} ${year} - ${time}`;

    case 'DD MMMM YYYY HH:mm:ss':
      return `${day} ${monthFull} ${year} ${time}`;

    case 'DD MMMM YYYY - HH:mm:ss':
      return `${day} ${monthFull} ${year} - ${time}`;

    case 'YYYY-MM-DD HH:mm:ss':
      return `${year}-${month}-${day} ${time}`;

    default:
      return `${day}-${month}-${year}`;
  }
};

function formatDateLocal(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const parseMonthName = (
  monthStr: string,
  shortMonths: readonly string[] = monthsShort,
  fullMonths: readonly string[] = monthsFull
): number | null => {
  const monthLower = monthStr.toLowerCase();

  const shortIndex = shortMonths.findIndex(
    (m) => m.toLowerCase() === monthLower
  );
  if (shortIndex !== -1) return shortIndex + 1;

  const fullIndex = fullMonths.findIndex((m) => m.toLowerCase() === monthLower);
  if (fullIndex !== -1) return fullIndex + 1;

  return null;
};

export {
  autoFormatDateInput,
  getFormatConfig,
  formatDateToString,
  daysFull,
  monthsFull,
  monthsShort,
  parseMonthName,
  formatDateLocal,
};
