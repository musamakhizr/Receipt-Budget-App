import { Asset } from 'expo-asset';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CATEGORIES, CATEGORY_NAMES, guessCategory, lastVisit, type Category, type Receipt } from '../domain/budget';
import type { Day } from '../domain/dates';
import { formatRupees } from '../domain/money';
import { parseAmount } from '../domain/number';
import { buildLines, readReceipt } from '../domain/receipt';
import { canReadPhotos, readerNote, readPhoto } from '../ocr/readPhoto';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Choice } from '../ui/Choice';
import { DateStepper } from '../ui/DateStepper';
import { Field } from '../ui/Field';
import { Text } from '../ui/Text';

const CATEGORY_OPTIONS = CATEGORIES.map((value) => ({ value, label: CATEGORY_NAMES[value] }));

/** A receipt before it is saved. The person always sees it first, because a photo can be read wrongly. */
type Draft = { shop: string; amountText: string; category: Category; day: Day; otherAmounts: number[]; message: string | null };

type Props = { known: Receipt[]; today: Day; onAdd: (receipt: Omit<Receipt, 'id'>) => void };

export function NewReceiptCard({ known, today, onAdd }: Props) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [reading, setReading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const emptyDraft: Draft = { shop: '', amountText: '', category: 'groceries', day: today, otherAmounts: [], message: null };

  async function read(getPhoto: () => Promise<string | null>) {
    setNotice(null);
    try {
      const uri = await getPhoto();
      if (!uri) return;
      setReading(true);
      const lines = buildLines(await readPhoto(uri));
      const found = readReceipt(lines, today);
      const before = lastVisit(found.shop, known);
      setDraft({
        shop: before?.shop ?? found.shop,
        amountText: found.total ? String(found.total) : '',
        category: before?.category ?? guessCategory(found.shop, lines),
        day: found.day ?? today,
        otherAmounts: found.otherAmounts,
        message: found.total
          ? found.day
            ? 'Please check what was read.'
            : 'Please check what was read. There was no date, so it says today.'
          : 'The total could not be read. Please type it, or try a photo with more light.',
      });
    } catch (error) {
      console.warn(error);
      setNotice('This photo could not be read. Please type the receipt in.');
      setDraft(emptyDraft);
    } finally {
      setReading(false);
    }
  }

  async function takePhoto() {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) {
      setNotice('The camera is not allowed for this app. You can choose a photo instead.');
      return null;
    }
    return firstPhoto(await ImagePicker.launchCameraAsync({ mediaTypes: ['images'] }));
  }

  if (reading) {
    return (
      <Card>
        <Text variant="heading" accessibilityLiveRegion="polite">Reading the receipt…</Text>
        <Text variant="small">This can take some seconds. The photo stays on this device.</Text>
      </Card>
    );
  }

  if (draft) {
    return (
      <ReviewForm
        key={`${draft.shop} ${draft.amountText} ${draft.message}`}
        draft={draft}
        notice={notice}
        onCancel={() => setDraft(null)}
        onSave={(receipt) => {
          onAdd(receipt);
          setDraft(null);
          setNotice(null);
        }}
      />
    );
  }

  return (
    <Card style={{ gap: 10 }}>
      <Text variant="heading">New receipt</Text>
      {canReadPhotos ? (
        <>
          <Button label="Take a photo" onPress={() => read(takePhoto)} />
          <View style={styles.row}>
            <Button
              label="Gallery"
              accessibilityLabel="Choose a photo"
              kind="quiet"
              onPress={() => read(async () => firstPhoto(await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] })))}
              style={{ flex: 1 }}
            />
            <Button label="Type it in" kind="quiet" onPress={() => setDraft(emptyDraft)} style={{ flex: 1 }} />
          </View>
          <Button label="Try the example receipt" kind="link" small onPress={() => read(examplePhoto)} />
          <Text variant="small">{readerNote}</Text>
        </>
      ) : (
        <>
          <Text variant="small">Expo Go cannot read photos. The installed app can. Until then you can type receipts in.</Text>
          <Button label="Type it in" onPress={() => setDraft(emptyDraft)} />
        </>
      )}
      {notice ? <Text variant="small" accessibilityRole="alert">{notice}</Text> : null}
    </Card>
  );
}

function firstPhoto(result: ImagePicker.ImagePickerResult): string | null {
  return result.assets?.[0]?.uri ?? null;
}

async function examplePhoto(): Promise<string> {
  const asset = await Asset.fromModule(require('../../assets/example-receipt.png')).downloadAsync();
  return asset.localUri ?? asset.uri;
}

type ReviewProps = { draft: Draft; notice: string | null; onCancel: () => void; onSave: (receipt: Omit<Receipt, 'id'>) => void };

function ReviewForm({ draft, notice, onCancel, onSave }: ReviewProps) {
  const [shop, setShop] = useState(draft.shop);
  const [amountText, setAmountText] = useState(draft.amountText);
  const [category, setCategory] = useState(draft.category);
  const [day, setDay] = useState(draft.day);
  const [hint, setHint] = useState<string | null>(null);

  function save() {
    const amount = Math.round(parseAmount(amountText));
    if (!amount) return setHint('Please write the total.');
    onSave({ shop: shop.trim() || CATEGORY_NAMES[category], amount, category, day });
  }

  return (
    <Card style={{ gap: 10 }}>
      <Text variant="heading">Is this right?</Text>
      {notice ?? draft.message ? <Text variant="small" accessibilityRole="alert">{notice ?? draft.message}</Text> : null}
      <View style={styles.row}>
        <Field label="Shop" placeholder="Shop" value={shop} onChangeText={setShop} style={{ flex: 1 }} />
        <Field label="Total in rupees" placeholder="Total" keyboardType="number-pad" value={amountText} onChangeText={setAmountText} style={{ width: 112 }} />
      </View>
      {draft.otherAmounts.length > 0 ? (
        <>
          <Text variant="small">Other amounts on the receipt</Text>
          <Choice
            label="Other amounts"
            options={draft.otherAmounts.map((amount) => ({ value: String(amount), label: formatRupees(amount) }))}
            value={amountText}
            onChange={setAmountText}
          />
        </>
      ) : null}
      <DateStepper label="Day" value={day} onChange={setDay} />
      <Choice label="Category" options={CATEGORY_OPTIONS} value={category} onChange={setCategory} />
      {hint ? <Text variant="small" accessibilityRole="alert">{hint}</Text> : null}
      <Button label="Save this receipt" onPress={save} />
      <Button label="Cancel" kind="quiet" onPress={onCancel} />
    </Card>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 8 } });
