import type { RKitMessages } from '../../../lib/locale';
import type { SelectOption } from '../../select/type';

/** Opsi target tautan dengan label dari kamus `language`. */
export function getTargetOptions(
  t: RKitMessages['textEditor']
): SelectOption[] {
  return [
    { label: t.linkTarget.newTab, value: '_blank' },
    { label: t.linkTarget.currentTab, value: '_self' },
  ];
}

const targetOptions: SelectOption[] = [
  {
    label: 'New Tab',
    value: '_blank',
  },
  {
    label: 'Current Tab',
    value: '_self',
  },
];

export default targetOptions;
