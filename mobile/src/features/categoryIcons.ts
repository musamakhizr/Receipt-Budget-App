import Box from 'lucide-react-native/icons/box';
import Fuel from 'lucide-react-native/icons/fuel';
import HeartPulse from 'lucide-react-native/icons/heart-pulse';
import House from 'lucide-react-native/icons/house';
import ShoppingBasket from 'lucide-react-native/icons/shopping-basket';
import Utensils from 'lucide-react-native/icons/utensils';

import type { Category } from '../domain/budget';
import type { LucideIcon } from '../kit/icons';

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  groceries: ShoppingBasket,
  food: Utensils,
  transport: Fuel,
  health: HeartPulse,
  home: House,
  other: Box,
};
