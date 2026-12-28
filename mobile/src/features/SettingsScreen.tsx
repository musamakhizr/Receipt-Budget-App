import { TABLES } from '../data/database';
import { Screen } from '../kit/components/Screen';
import { AboutCard, AppearanceCard, DataCard } from '../kit/screens/SettingsParts';
import { readerNote } from '../ocr/readPhoto';
import { useData } from '../store';

export function SettingsScreen() {
  const { change } = useData();
  return (
    <Screen title="Settings">
      <AppearanceCard />
      <DataCard tables={TABLES} change={change} />
      <AboutCard
        privacy={`Your receipts are saved only on this phone. The app has no account and no advertising. ${readerNote} The photo is not saved with the receipt.`}
        help={[
          { question: 'How do I take a good photo?', answer: 'Lay the receipt flat, in good light, with all corners in the picture. Faded or crumpled paper and handwriting are often read wrongly.' },
          { question: 'What if the total is wrong?', answer: 'Tap one of the other amounts, or type it. Nothing is saved before you have seen it.' },
          { question: 'How does the forecast work?', answer: 'Your average day of the last 90 days goes on until the end of the month, and through the next one. One big purchase raises it for 90 days.' },
          { question: 'What do the colours of a limit mean?', answer: 'Green is fine. Yellow means that the month will go over the limit if it goes on like this. Red is over the limit already.' },
          { question: 'How do I move to a new phone?', answer: 'Save a backup here, send the file to the new phone, and restore it there.' },
        ]}
      />
    </Screen>
  );
}
