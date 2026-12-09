import type { RKitMessages } from '../../lib/locale';
import type { CalendarTypes } from './type';

type ViewLabels = RKitMessages['calendar']['views'];

// Label tampilan diambil dari kamus bahasa.
export const getTypeOptions = (
  views: ViewLabels
): { label: string; value: CalendarTypes }[] => [
  {
    label: views.year,
    value: 'year',
  },
  {
    label: views.month,
    value: 'month',
  },
  {
    label: views.week,
    value: 'week',
  },
  {
    label: views.day,
    value: 'day',
  },
  // {
  //   label: 'Agenda',
  //   value: 'agenda',
  // },
];
