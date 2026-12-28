import ChartColumn from 'lucide-react-native/icons/chart-column';
import ReceiptText from 'lucide-react-native/icons/receipt-text';
import Wallet from 'lucide-react-native/icons/wallet';

import { AppTabs } from '../../kit/components/AppTabs';
import { Settings } from '../../kit/icons';

export default function TabsLayout() {
  return (
    <AppTabs
      tabs={[
        { name: 'index', href: '/', label: 'Month', icon: Wallet },
        { name: 'receipts', href: '/receipts', label: 'Receipts', icon: ReceiptText },
        { name: 'trend', href: '/trend', label: 'Trend', icon: ChartColumn },
        { name: 'settings', href: '/settings', label: 'Settings', icon: Settings },
      ]}
    />
  );
}
