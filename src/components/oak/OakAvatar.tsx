import Image from 'next/image';

import { cn } from '@/lib/utils';

/** Professor Oak's pixel-art portrait (sprite from Pokémon Showdown). */
export function OakAvatar({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 overflow-hidden rounded-full bg-[#efe6cf] ring-1 ring-black/5',
        className
      )}
    >
      <Image
        src="/images/professor-oak.png"
        alt=""
        width={224}
        height={224}
        // Keep the pixels sharp: resizing would blur the pixel art.
        unoptimized
        className="size-full [image-rendering:pixelated]"
      />
    </span>
  );
}
