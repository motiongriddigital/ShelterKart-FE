import type { Metadata } from 'next';
import { PurchasesView } from '../components/PurchasesView';

export const metadata: Metadata = {
  title: 'My purchases',
  description: 'The reports you opened or bought.',
  robots: { index: false, follow: false },
};

export default function PurchasesPage() {
  return <PurchasesView />;
}
