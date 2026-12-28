import { View } from 'react-native';

import { colors } from '../theme';

type Props = { label: string; value: number; limit: number };

/** How much of a limit is used. It turns red above the limit. The number itself always stands next to it. */
export function Meter({ label, value, limit }: Props) {
  const part = limit > 0 ? value / limit : value > 0 ? 1 : 0;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.min(100, Math.round(part * 100)) }}
      style={{ height: 10, borderRadius: 5, backgroundColor: colors.soft, overflow: 'hidden' }}
    >
      <View style={{ height: 10, borderRadius: 5, width: `${Math.min(100, part * 100)}%`, backgroundColor: part > 1 ? colors.bad : colors.good }} />
    </View>
  );
}
