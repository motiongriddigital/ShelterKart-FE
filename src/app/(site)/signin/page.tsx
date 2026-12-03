import { redirect } from 'next/navigation';
import { signInPath } from '@/constants/auth';
import { safeNextPath } from '@/utils/validators';

// The back end sends a signed-out visitor to /signin?next=<page> (a report, its PDF form). The sign-in page here is
// /login, so this forwards there and keeps `next`.
export default async function SignInRedirect({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = safeNextPath((await searchParams).next);
  redirect(next ? signInPath(next) : '/login');
}
