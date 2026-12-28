import { Asset } from 'expo-asset';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import Camera from 'lucide-react-native/icons/camera';
import Image from 'lucide-react-native/icons/image';
import Keyboard from 'lucide-react-native/icons/keyboard';
import { useState } from 'react';
import { ActivityIndicator, Image as Photo, StyleSheet, View } from 'react-native';

import { saveReceipt } from '../data/budgetRepository';
import { guessCategory, lastVisit } from '../domain/budget';
import { formatRupees } from '../domain/money';
import { readItems } from '../domain/items';
import { buildLines, readReceipt } from '../domain/receipt';
import { Button } from '../kit/components/Button';
import { Card, Notice } from '../kit/components/Card';
import { useToast } from '../kit/components/Feedback';
import { Screen } from '../kit/components/Screen';
import { Text } from '../kit/components/Text';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';
import { useToday } from '../kit/useToday';
import { canReadPhotos, readerNote, readPhoto } from '../ocr/readPhoto';
import { useData } from '../store';
import { ReceiptFields, toReceipt, type Draft } from './ReceiptFields';

type Message = { tone: 'info' | 'warn' | 'bad'; text: string };

/** Choose, read, check, save. Nothing is saved before the person has seen it. */
export function AddScreen() {
  const router = useRouter();
  const toast = useToast();
  const today = useToday();
  const { colors } = useTheme();
  const { data, change } = useData();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const [tried, setTried] = useState(false);

  const emptyDraft: Draft = { shop: '', amountText: '', category: 'groceries', day: today, items: [], otherAmounts: [] };
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  function startAgain() {
    setDraft(null);
    setPhoto(null);
    setMessage(null);
    setTried(false);
  }

  async function read(getPhoto: () => Promise<string | null>) {
    setMessage(null);
    try {
      const uri = await getPhoto();
      if (!uri) return;
      setReading(true);
      const lines = buildLines(await readPhoto(uri));
      const found = readReceipt(lines, today);
      const before = lastVisit(found.shop, data.receipts);
      setDraft({
        shop: before?.shop ?? found.shop,
        amountText: found.total ? String(found.total) : '',
        category: before?.category ?? guessCategory(found.shop, lines),
        day: found.day ?? today,
        items: readItems(lines),
        otherAmounts: found.otherAmounts,
      });
      setPhoto(uri);
      setMessage(
        !found.total
          ? { tone: 'warn', text: 'The total could not be read. Please type it, or try a photo with more light.' }
          : found.day
            ? { tone: 'info', text: 'Please check what was read.' }
            : { tone: 'warn', text: 'Please check what was read. There was no date, so it says today.' },
      );
    } catch (error) {
      console.warn(error);
      setMessage({ tone: 'bad', text: 'This photo could not be read. Please type the receipt in.' });
      setDraft(emptyDraft);
    } finally {
      setReading(false);
    }
  }

  async function takePhoto() {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) {
      setMessage({ tone: 'warn', text: 'The camera is not allowed for this app. You can choose a photo instead.' });
      return null;
    }
    return firstPhoto(await ImagePicker.launchCameraAsync({ mediaTypes: ['images'] }));
  }

  async function save(checked: Draft) {
    const receipt = toReceipt(checked);
    if (!receipt) return setTried(true);
    if (!(await change((db) => saveReceipt(db, { ...receipt, id: null })))) return;
    toast({ text: `${receipt.shop}, ${formatRupees(receipt.amount)} is saved.` });
    leave();
  }

  const note = message ? <Notice tone={message.tone}>{message.text}</Notice> : null;

  if (reading) {
    return (
      <Screen title="New receipt" onBack={leave}>
        <Card>
          <View style={styles.reading}>
            <ActivityIndicator size="large" color={colors.link} />
            <Text variant="strong" accessibilityLiveRegion="polite">Reading the receipt…</Text>
            <Text mute style={{ textAlign: 'center' }}>This can take some seconds. The photo stays on this device.</Text>
          </View>
        </Card>
      </Screen>
    );
  }

  if (draft) {
    return (
      <Screen title="Is this right?" onBack={startAgain}>
        {note}
        {photo ? <Photo source={{ uri: photo }} accessibilityLabel="The photo of the receipt" resizeMode="contain" style={[styles.photo, { backgroundColor: colors.soft }]} /> : null}
        <Card>
          <ReceiptFields draft={draft} today={today} tried={tried} onChange={setDraft} />
        </Card>
        <Button label="Save this receipt" onPress={() => void save(draft)} />
        <Button kind="quiet" label="Cancel" onPress={startAgain} />
      </Screen>
    );
  }

  return (
    <Screen title="New receipt" onBack={leave}>
      {note}
      {canReadPhotos ? (
        <>
          <Card title="Read a photo">
            <Text mute>Lay the receipt flat, with good light and all four corners in the picture.</Text>
            <Button icon={Camera} label="Take a photo" onPress={() => void read(takePhoto)} />
            <Button kind="quiet" icon={Image} label="Choose a photo" onPress={() => void read(async () => firstPhoto(await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] })))} />
            <Button kind="link" label="Try the example receipt" onPress={() => void read(examplePhoto)} />
          </Card>
          <Card title="No photo?">
            <Button kind="quiet" icon={Keyboard} label="Type it in" onPress={() => setDraft(emptyDraft)} />
          </Card>
          <Text variant="small" mute style={{ textAlign: 'center' }}>{readerNote}</Text>
        </>
      ) : (
        <Card title="Type it in">
          <Text mute>Expo Go cannot read photos. The installed app can. Until then you can type receipts in.</Text>
          <Button icon={Keyboard} label="Type it in" onPress={() => setDraft(emptyDraft)} />
        </Card>
      )}
    </Screen>
  );
}

function firstPhoto(result: ImagePicker.ImagePickerResult): string | null {
  return result.assets?.[0]?.uri ?? null;
}

async function examplePhoto(): Promise<string> {
  const asset = await Asset.fromModule(require('../../assets/example-receipt.png')).downloadAsync();
  return asset.localUri ?? asset.uri;
}

const styles = StyleSheet.create({
  reading: { alignItems: 'center', gap: space.m, paddingVertical: space.xl },
  photo: { width: '100%', height: 220, borderRadius: radius.l },
});
