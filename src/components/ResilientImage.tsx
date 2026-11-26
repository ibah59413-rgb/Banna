import { useState } from 'react';
import { Landmark } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackTitle?: string;
  className?: string;
}

export function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className = 'w-full h-full object-cover',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className="w-full h-full bg-gradient-to-br from-[#F3EFE6] via-[#EBE6DF] to-[#E2DDD3] flex flex-col items-center justify-center p-6 text-center text-[#57534E]"
        role="img"
        aria-label={alt}
      >
        <Landmark className="w-8 h-8 stroke-[1.25] text-[#78716C] mb-3" />
        <p className="font-serif text-base text-[#292524] max-w-xs">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
