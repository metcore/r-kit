import type { RKitMessages } from '../../../lib/locale';
import type { SelectOption } from '../../select/type';

/** Opsi object fit dengan label dari kamus `language`. */
export function getObjectFitOptions(
  t: RKitMessages['textEditor']
): SelectOption[] {
  return [
    { label: t.objectFit.contain, value: 'contain' },
    { label: t.objectFit.cover, value: 'cover' },
    { label: t.objectFit.fill, value: 'fill' },
  ];
}

const objectfitOptions: SelectOption[] = [
  {
    label: 'Contain (No Cropping)',
    value: 'contain',
  },
  {
    label: 'Cover (Cropping)',
    value: 'cover',
  },
  {
    label: 'Fill (May Distort)',
    value: 'fill',
  },
];

export default objectfitOptions;
