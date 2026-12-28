import { useLocalSearchParams, useRouter } from 'expo-router';
import Pencil from 'lucide-react-native/icons/pencil';
import ReceiptText from 'lucide-react-native/icons/receipt-text';
import { useState } from 'react';
import { View } from 'react-native';

import { removeReceipt, saveReceipt } from '../data/budgetRepository';
import { CATEGORY_NAMES } from '../domain/budget';
import { formatDay } from '../domain/dates';
import { difference, type SavedReceipt } from '../domain/items';
import { formatRupees } from '../domain/money';
import { Button, IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { useToast } from '../kit/components/Feedback';
import { Divider, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { Sheet } from '../kit/components/Sheet';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Trash } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { useToday } from '../kit/useToday';
import { useData } from '../store';
import { ReceiptFields, toReceipt, type Draft } from './ReceiptFields';
import { ReceiptRow } from './ReceiptRow';

const OTHER_VISITS = 5;

export function ReceiptScreen() {
  const router = useRouter();
  const toast = useToast();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, change } = useData();
  const [draft, setDraft] = useState<Draft | null>(null);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/receipts'));

  const receipt = data.receipts.find((one) => String(one.id) === id);
  if (!receipt) {
    return (
      <Screen title="Receipt" onBack={back}>
        <EmptyState icon={ReceiptText} title="This receipt is gone" text="It was removed, or the link is old." action={{ label: 'All receipts', onPress: back }} />
      </Screen>
    );
  }
  const gap = difference(receipt);
  const others = data.receipts.filter((one) => one.shop === receipt.shop && one.id !== receipt.id).slice(0, OTHER_VISITS);

  async function remove(gone: SavedReceipt) {
    back();
    if (!(await change((db) => removeReceipt(db, gone.id)))) return;
    toast({ text: `${gone.shop} is removed.`, action: { label: 'Undo', onPress: () => void change((db) => saveReceipt(db, gone)) } });
  }

  return (
    <>
      <Screen
        title={receipt.shop}
        subtitle={`${CATEGORY_NAMES[receipt.category]}, ${formatDay(receipt.day)}`}
        onBack={back}
        actions={
          <>
            <IconButton icon={Pencil} label="Change this receipt" on="hero" onPress={() => setDraft({ ...receipt, amountText: String(receipt.amount), otherAmounts: [] })} />
            <IconButton icon={Trash} label="Remove this receipt" on="hero" onPress={() => void remove(receipt)} />
          </>
        }
        hero={<Text testID="amount" variant="huge" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1} style={{ marginTop: space.s }}>{formatRupees(receipt.amount)}</Text>}
      >
        <Card title="What was bought">
          {receipt.items.length ? (
            <>
              {receipt.items.map((item, index) => (
                <View key={index} style={{ gap: space.m }}>
                  {index ? <Divider /> : null}
                  <ListRow testID="line" title={item.name} value={formatRupees(item.amount)} />
                </View>
              ))}
              {gap ? (
                <Text testID="difference" variant="small" mute>
                  {`The lines are ${formatRupees(Math.abs(gap))} ${gap < 0 ? 'more' : 'less'} than the total. ${gap < 0 ? 'Often this is a discount.' : 'Often this is tax, or a line that was not read.'}`}
                </Text>
              ) : null}
            </>
          ) : (
            <Text mute>Only the total was saved. A receipt read from a photo shows its lines here.</Text>
          )}
        </Card>
        {others.length ? (
          <Card title="Same shop, other days">
            {others.map((one) => <ReceiptRow key={one.id} receipt={one} />)}
          </Card>
        ) : null}
      </Screen>
      <EditSheet
        start={draft}
        onClose={() => setDraft(null)}
        onSave={async (changed) => {
          setDraft(null);
          if (await change((db) => saveReceipt(db, { ...changed, id: receipt.id }))) toast({ text: 'The change is saved.' });
        }}
      />
    </>
  );
}

function EditSheet({ start, onClose, onSave }: { start: Draft | null; onClose: () => void; onSave: (receipt: Omit<SavedReceipt, 'id'>) => void }) {
  const today = useToday();
  const [draft, setDraft] = useState(start);
  const [shown, setShown] = useState(start);
  const [tried, setTried] = useState(false);
  // While the sheet slides away it still shows the last text.
  if (start !== shown) {
    setShown(start);
    if (start) {
      setDraft(start);
      setTried(false);
    }
  }

  function save() {
    const receipt = draft && toReceipt(draft);
    if (receipt) onSave(receipt);
    else setTried(true);
  }

  return (
    <Sheet open={start !== null} title="Change this receipt" onClose={onClose} footer={<Button label="Save the change" onPress={save} />}>
      {draft ? <ReceiptFields draft={draft} today={today} tried={tried} onChange={setDraft} /> : null}
    </Sheet>
  );
}
