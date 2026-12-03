import Image from 'next/image';
import { cn } from '@/utils/cn';

type Props = { priority?: boolean; className?: string; variant?: 'navbar' | 'plain' };

// The site is dark only, so the artwork is the cream one. The navbar changes with the screen: the symbol on phones, the
// stacked lockup on tablets, the horizontal lockup with its tagline from 1200px. Elsewhere `plain` stays one logo.
export function Logo({ priority, className, variant = 'navbar' }: Props) {
  const navbar = variant === 'navbar';
  return (
    <>
      {navbar && (
        <Image
          alt="ShelterKart"
          width={62}
          height={81}
          priority={priority}
          unoptimized
          src="/logo/shelterkart-symbol-cream.svg"
          className={cn('h-9 w-auto max-w-none sm:hidden', className)}
        />
      )}
      {navbar && (
        <Image
          alt="ShelterKart"
          width={542}
          height={292}
          priority={priority}
          unoptimized
          src="/logo/shelterkart-stacked-cream.svg"
          className={cn('hidden h-12 w-auto max-w-none sm:block lg:hidden', className)}
        />
      )}
      {navbar && (
        <Image
          alt="ShelterKart"
          width={708}
          height={137}
          priority={priority}
          unoptimized
          src="/logo/shelterkart-horizontal-tagline-cream.svg"
          className={cn('hidden h-11 w-auto max-w-none lg:block', className)}
        />
      )}
      {!navbar && (
        <Image
          alt="ShelterKart"
          width={708}
          height={136}
          unoptimized
          src="/logo/shelterkart-horizontal-cream.svg"
          className={cn('h-8 w-auto max-w-none', className)}
        />
      )}
    </>
  );
}
