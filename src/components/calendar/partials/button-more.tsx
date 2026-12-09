import { getRKitMessages, type RKitLanguage } from '../../../lib/locale';
import { Text } from '../../text';

interface Props {
  count: number;
  onClick?: () => void;
  language?: RKitLanguage;
}
export default function ButtonMore({ count, onClick, language }: Props) {
  const label = getRKitMessages(language).calendar.more(count);
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-full w-full cursor-pointer px-1 transition-colors hover:bg-gray-50"
      title={label}
    >
      <Text weight="medium" className="line-clamp-1 text-gray-700">
        {label}
      </Text>
    </button>
  );
}
