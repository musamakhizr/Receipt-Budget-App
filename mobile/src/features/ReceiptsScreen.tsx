import { useRouter } from 'expo-router';
import ReceiptText from 'lucide-react-native/icons/receipt-text';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CATEGORIES, CATEGORY_NAMES, type Category } from '../domain/budget';
import { formatMonth } from '../domain/dates';
import { groupByMonth, searchReceipts } from '../domain/insights';
import { formatRupees } from '../domain/money';
import { Card } from '../kit/components/Card';
import { Chips } from '../kit/components/Choices';
import { SearchField } from '../kit/components/Field';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Plus, Search } from '../kit/icons';
import { space } from '../kit/theme/tokens';
import { useData } from '../store';
import { ReceiptRow } from './ReceiptRow';

export function ReceiptsScreen() {
  const router = useRouter();
  const { receipts } = useData().data;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'all'>('all');
  const add = () => router.push('/add');
  const used = CATEGORIES.filter((one) => one === category || receipts.some((receipt) => receipt.category === one));

  return (
    <Screen
      title="Receipts"
      subtitle={receipts.length ? `${receipts.length} saved` : undefined}
      fab={receipts.length ? { label: 'New receipt', icon: Plus, onPress: add } : undefined}
      list={{
        data: groupByMonth(searchReceipts(receipts, query, category === 'all' ? null : category)),
        keyOf: (row) => (row.kind === 'month' ? row.month : String(row.receipt.id)),
        renderItem: ({ item: row }) =>
          row.kind === 'month' ? (
            <View style={styles.month}>
              <Text variant="strong" accessibilityRole="header">{formatMonth(row.month)}</Text>
              <Text variant="small" mute>{formatRupees(row.total)}</Text>
            </View>
          ) : (
            <Card>
              <ReceiptRow receipt={row.receipt} />
            </Card>
          ),
        empty: receipts.length ? (
          <EmptyState icon={Search} title="Nothing found" text="Try another word, or another category." />
        ) : (
          <EmptyState icon={ReceiptText} title="No receipts yet" text="Photograph one, or type it in." action={{ label: 'Add a receipt', onPress: add }} />
        ),
      }}
    >
      {receipts.length ? (
        <>
          <SearchField label="Search a shop or a thing" value={query} onChange={setQuery} />
          <Chips label="Category" options={[{ value: 'all', label: 'All' }, ...used.map((value) => ({ value, label: CATEGORY_NAMES[value] }))]} value={category} onChange={setCategory} />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  month: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: space.s },
});
