import { cn } from '@/lib/utils';

/** Decorative Poké Ball logo. */
export function PokeballIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn('size-8 shrink-0', className)}
    >
      <circle
        cx="16"
        cy="16"
        r="14.5"
        fill="white"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M1.5 16a14.5 14.5 0 0 1 29 0Z"
        fill="#E3350D"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        cx="16"
        cy="16"
        r="4.5"
        fill="white"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}
