import { NativeModules } from 'react-native';
import { recognizeText } from 'rn-mlkit-ocr';

import type { Word } from '../domain/receipt';

/** The reader is native code. Expo Go does not have it, so there the receipt is typed in. */
export const canReadPhotos = Boolean(NativeModules.RnMlkitOcr);

/** Shown to the person, as the terms of ML Kit ask for. */
export const readerNote = 'Photos are read on this phone and never sent. The reader is from Google and sends Google numbers about its own speed and use.';

/** Reads the words on the phone itself. The photo is not sent anywhere. */
export async function readPhoto(uri: string): Promise<Word[]> {
  const { blocks } = await recognizeText(uri);
  return blocks.flatMap((block) => block.lines.flatMap((line) => line.elements.map(({ text, frame }) => ({ text, ...frame }))));
}
