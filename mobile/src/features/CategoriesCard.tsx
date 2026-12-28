import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CATEGORIES, CATEGORY_NAMES, type Category, type Forecast, type Limits } from '../domain/budget';
import { formatRupees } from '../domain/money';
import { parseAmount } from '../domain/number';
import { colors } from '../theme';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { Meter } from '../ui/Meter';
import { Text } from '../ui/Text';

type Props = { outlook: Forecast; limits: Limits; onLimit: (category: Category, amount: number) => void };

export function CategoriesCard({ outlook, limits, onLimit }: Props) {
  const [editing, setEditing] = useState(false);
  const { spent, monthEnd } = outlook;
  return (
    <Card style={{ gap: 14 }}>
      <View style={styles.row}>
        <Text variant="heading" style={{ flex: 1 }}>This month</Text>
        <Button label={editing ? 'Done' : 'Set limits'} kind="link" small onPress={() => setEditing(!editing)} />
      </View>
      {CATEGORIES.map((category) => {
        const limit = limits[category];
        const name = CATEGORY_NAMES[category];
        const over = limit > 0 && monthEnd[category] > limit;
        return (
          <View key={category} style={{ gap: 6 }}>
            <View style={styles.row}>
              <Text variant="strong" style={{ flex: 1 }}>{name}</Text>
              {editing ? (
                <Field
                  label={`Limit for ${name}`}
                  placeholder="No limit"
                  keyboardType="number-pad"
                  defaultValue={limit ? String(limit) : ''}
                  onChangeText={(text) => onLimit(category, Math.round(parseAmount(text)))}
                  style={{ width: 120, textAlign: 'right' }}
                />
              ) : (
                <Text testID={`spent-${category}`} variant="small">
                  <Text variant="strong">{formatRupees(spent[category])}</Text>{limit ? ` of ${formatRupees(limit)}` : ''}
                </Text>
              )}
            </View>
            {limit > 0 ? <Meter label={`${name} used`} value={spent[category]} limit={limit} /> : null}
            {monthEnd[category] > 0 ? (
              <Text testID={`forecast-${category}`} variant="small" style={over ? { color: colors.bad } : undefined}>
                {spent[category] > limit && limit > 0
                  ? `${formatRupees(spent[category] - limit)} over the limit`
                  : `About ${formatRupees(monthEnd[category])} by the end${over ? ', that is over the limit' : ''}`}
              </Text>
            ) : null}
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 10 } });
