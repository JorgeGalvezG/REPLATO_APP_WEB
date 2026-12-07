import { useEffect, useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  label?: string;
}

export function SafeImage({ src, alt, className = '', label = 'Replato' }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [src]);

  if (failed) {
    return (
      <div className={`safe-img safe-img--fallback ${className}`} role="img" aria-label={alt}>
        <svg viewBox="0 0 120 120" width="56" height="56" aria-hidden="true">
          <circle cx="60" cy="66" r="30" fill="none" stroke="currentColor" strokeWidth="3" opacity="0.5" />
          <path d="M60 40c18 0 27-10 27-22-17 0-27 10-27 22Z" fill="currentColor" opacity="0.6" />
          <path d="M60 40c-15 0-24-8-24-19 15 0 24 8 24 19Z" fill="currentColor" opacity="0.35" />
        </svg>
        <span>{label}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
