import { useEffect, useState } from 'react';
import { Box } from 'lucide-react';

interface CraftImageProps {
  src: string;
  alt: string;
  className?: string;
  category?: string;
  fallbackTitle?: string;
}

/**
 * Resilient image component with referrerPolicy="no-referrer" and a cream
 * placeholder displaying the craft category name and a small cube icon on error.
 */
export function CraftImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  category,
  fallbackTitle,
}: CraftImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#F6EFE3] dark:bg-[#241C17] border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 p-4 text-center ${className}`}
      >
        <Box className="w-5 h-5 mb-1.5 text-[#C2643F]" aria-hidden="true" />
        <span className="font-serif text-xs font-medium leading-snug max-w-[18ch]">
          {category || fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
