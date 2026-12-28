import { View } from 'react-native';

import { CATEGORIES, CATEGORY_NAMES, type Category } from '../domain/budget';
import type { Day } from '../domain/dates';
import type { Item, SavedReceipt } from '../domain/items';
import { formatRupees } from '../domain/money';
import { parseAmount } from '../domain/number';
import { DateField } from '../kit/components/Calendar';
import { IconButton } from '../kit/components/Button';
import { Chips } from '../kit/components/Choices';
import { Field } from '../kit/components/Field';
import { ListRow } from '../kit/components/List';
import { Collapsible } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { X } from '../kit/icons';
import { space } from '../kit/theme/tokens';
import { CATEGORY_ICONS } from './categoryIcons';

/** A receipt before it is saved. The person always sees it first, because a photo can be read wrongly. */
export type Draft = { shop: string; amountText: string; category: Category; day: Day; items: Item[]; otherAmounts: number[] };

const CATEGORY_OPTIONS = CATEGORIES.map((value) => ({ value, label: CATEGORY_NAMES[value], icon: CATEGORY_ICONS[value] }));

/** Null when the total is missing. Without a shop the category is the name. */
export function toReceipt({ shop, amountText, category, day, items }: Draft): Omit<SavedReceipt, 'id'> | null {
  const amount = Math.round(parseAmount(amountText));
  return amount ? { shop: shop.trim() || CATEGORY_NAMES[category], amount, category, day, items } : null;
}

type Props = { draft: Draft; today: Day; tried: boolean; onChange: (draft: Draft) => void };

export function ReceiptFields({ draft, today, tried, onChange }: Props) {
  const set = (part: Partial<Draft>) => onChange({ ...draft, ...part });
  return (
    <>
      <Field label="Shop" placeholder="Al Noor Mart" autoCapitalize="words" value={draft.shop} onChangeText={(shop) => set({ shop })} />
      <Field
        label="Total"
        prefix="Rs"
        placeholder="0"
        keyboardType="number-pad"
        value={draft.amountText}
        onChangeText={(amountText) => set({ amountText })}
        error={tried && !toReceipt(draft) ? 'Please write the total.' : null}
      />
      {draft.otherAmounts.length ? (
        <View style={{ gap: space.s }}>
          <Text variant="small" mute>Wrong total? Other amounts on the receipt</Text>
          <Chips
            label="Other amounts"
            options={draft.otherAmounts.map((amount) => ({ value: String(amount), label: formatRupees(amount) }))}
            value={draft.amountText}
            onChange={(amountText) => set({ amountText })}
          />
        </View>
      ) : null}
      <DateField label="Day" value={draft.day} today={today} max={today} onChange={(day) => set({ day })} />
      <View style={{ gap: space.s }}>
        <Text variant="small" mute>Category</Text>
        <Chips label="Category of this receipt" options={CATEGORY_OPTIONS} value={draft.category} onChange={(category) => set({ category })} />
      </View>
      {draft.items.length ? (
        <Collapsible title={`Lines on the receipt (${draft.items.length})`}>
          {draft.items.map((item, index) => (
            <ListRow
              key={`${index} ${item.name}`}
              title={item.name}
              detail={formatRupees(item.amount)}
              trailing={<IconButton icon={X} label={`Leave out ${item.name}`} onPress={() => set({ items: draft.items.filter((one) => one !== item) })} />}
            />
          ))}
        </Collapsible>
      ) : null}
    </>
  );
}
