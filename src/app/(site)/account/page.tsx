import type { Metadata } from 'next';
import { ProfileView } from './components/ProfileView';

export const metadata: Metadata = {
  title: 'Account',
  description: 'Your ShelterKart profile and preferences.',
  robots: { index: false, follow: false },
};

// The account page: the signed-in reader's profile. Header, footer and dialogs come from the site layout.
export default function AccountPage() {
  return <ProfileView />;
}
