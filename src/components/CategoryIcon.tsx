import {
  BedDouble, CarTaxiFront, Languages, LifeBuoy, Luggage, Map, Plane,
  TrainFront, TramFront, Utensils, Wallet, Wifi, type LucideIcon,
} from 'lucide-react';
import type { CategoryId } from '../data/categories';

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

export default function CategoryIcon({ id, size = 18 }: { id: CategoryId; size?: number }) {
  const Icon = icons[id];
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />;
}
