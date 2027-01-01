import type { CategoryId } from '../data/categories';
import type { TravelApp } from '../lib/types';
import CategoryIcon from './CategoryIcon';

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
