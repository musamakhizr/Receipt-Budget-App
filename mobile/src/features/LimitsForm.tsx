import { useState } from 'react';

import { CATEGORIES, CATEGORY_NAMES, type Category, type Limits } from '../domain/budget';
import { parseAmount } from '../domain/number';
import { Button } from '../kit/components/Button';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { Text } from '../kit/components/Text';

type Props = { open: boolean; limits: Limits; onClose: () => void; onSave: (limits: Limits) => void };

export function LimitsForm({ open, limits, onClose, onSave }: Props) {
  const [texts, setTexts] = useState<Partial<Record<Category, string>>>({});

  function save() {
    const changed = Object.entries(texts).map(([category, text]) => [category, Math.round(parseAmount(text))]);
    onSave({ ...limits, ...Object.fromEntries(changed) });
    setTexts({});
  }

  return (
    <Sheet
      open={open}
      title="Limits for a month"
      onClose={() => {
        setTexts({});
        onClose();
      }}
      footer={<Button label="Save the limits" onPress={save} />}
    >
      <Text mute>Leave a field empty when you do not want a limit there.</Text>
      {CATEGORIES.map((category) => (
        <Field
          key={category}
          label={CATEGORY_NAMES[category]}
          prefix="Rs"
          placeholder="No limit"
          keyboardType="number-pad"
          value={texts[category] ?? (limits[category] ? String(limits[category]) : '')}
          onChangeText={(text) => setTexts({ ...texts, [category]: text })}
        />
      ))}
    </Sheet>
  );
}
