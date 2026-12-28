import { useRouter } from 'expo-router';

import { CATEGORY_NAMES, type Receipt } from '../domain/budget';
import { formatDay, formatShortDay } from '../domain/dates';
import { formatRupees } from '../domain/money';
import { IconTile, ListRow } from '../kit/components/List';
import { useToday } from '../kit/useToday';
import { CATEGORY_ICONS } from './categoryIcons';

export function ReceiptRow({ receipt }: { receipt: Receipt }) {
  const router = useRouter();
  const today = useToday();
  return (
    <ListRow
      testID="receipt"
      leading={<IconTile icon={CATEGORY_ICONS[receipt.category]} />}
      title={receipt.shop}
      detail={`${CATEGORY_NAMES[receipt.category]}, ${formatShortDay(receipt.day, today)}`}
      value={formatRupees(receipt.amount)}
      accessibilityLabel={`Open ${receipt.shop}, ${formatRupees(receipt.amount)}, ${formatDay(receipt.day)}`}
      onPress={() => router.push(`/receipt/${receipt.id}`)}
    />
  );
}
