import { useSearchParams } from 'next/navigation';

/** `?next=…` as this page has it, to carry along between signing in and signing up. */
export const useNextParam = (): string => {
  const next = useSearchParams().get('next');
  return next ? `?next=${encodeURIComponent(next)}` : '';
};
