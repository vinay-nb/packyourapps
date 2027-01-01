import {
  BedDouble, CarTaxiFront, Languages, LifeBuoy, Luggage, Map, Plane,
  TrainFront, TramFront, Utensils, Wallet, Wifi, type LucideIcon,
} from 'lucide-react';
import type { CategoryId } from '../data/categories';
import type { TravelApp } from '../lib/types';

const icons: Record<CategoryId, LucideIcon> = {
  flights: Plane,
  stays: BedDouble,
  cabs: CarTaxiFront,
  transit: TramFront,
  trains: TrainFront,
  maps: Map,
  translation: Languages,
  money: Wallet,
  esim: Wifi,
  planning: Luggage,
  explore: Utensils,
  safety: LifeBuoy,
};

export function CategoryIcon({ id, size = 18 }: { id: CategoryId; size?: number }) {
  const Icon = icons[id];
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />;
}

interface Props {
  app: TravelApp;
  size: number;
  /** Drawn instead when the app has no official icon. */
  fallback: CategoryId;
  fallbackSize: number;
}

export default function AppIcon({ app, size, fallback, fallbackSize }: Props) {
  if (!app.icon) return <CategoryIcon id={fallback} size={fallbackSize} />;
  return <img src={app.icon} alt="" width={size} height={size} loading="lazy" />;
}
