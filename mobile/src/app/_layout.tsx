import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import Camera from 'lucide-react-native/icons/camera';
import ChartColumn from 'lucide-react-native/icons/chart-column';

import { brand } from '../brand';
import { DATABASE_NAME, prepareDatabase, TABLES } from '../data/database';
import { ShieldCheck } from '../kit/icons';
import { KitProvider } from '../kit/KitProvider';
import { WelcomeGate } from '../kit/screens/WelcomeGate';
import { DataProvider, useData } from '../store';

const PAGES = [
  { icon: Camera, title: 'A photo, no typing', text: 'Photograph a receipt. The app reads the shop, the day and the total, and you check it.' },
  { icon: ChartColumn, title: 'Know it early', text: 'See on the tenth what the month will cost, while there is still time to change it.' },
  { icon: ShieldCheck, title: 'Your receipts stay yours', text: 'Photos are read on your device and never sent. There is no account.' },
];

export default function RootLayout() {
  return (
    <KitProvider brand={brand}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={prepareDatabase}>
        <DataProvider>
          <Pages />
        </DataProvider>
      </SQLiteProvider>
    </KitProvider>
  );
}

function Pages() {
  const { data, change } = useData();
  // "Start" may only remove invented examples, never the data of someone who comes from version 1.
  return (
    <WelcomeGate pages={PAGES} tables={data.hasExamples ? TABLES : []} change={change}>
      <Stack screenOptions={{ headerShown: false }} />
    </WelcomeGate>
  );
}
