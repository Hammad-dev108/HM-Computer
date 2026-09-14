import React, { useState } from 'react';
import { Loader2, HardDrive } from 'lucide-react';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  width?: number | string;
  height?: number | string;
  className?: string;
  containerClassName?: string;
  showSpinner?: boolean;
  spinnerSize?: 'sm' | 'md' | 'lg';
  fallbackIcon?: React.ReactNode;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'auto' | 'sync';
}

/**
 * High-performance image component with:
 * - Native lazy loading (loading="lazy")
 * - Async decoding (decoding="async")
 * - Smooth skeleton & spinner placeholder
 * - Graceful fallback handling
 */
export default function OptimizedImage({
  src,
  alt,
  className = '',
  containerClassName = '',
  showSpinner = true,
  spinnerSize = 'md',
  fallbackIcon,
  loading = 'lazy',
  decoding = 'async',
  ...props
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const spinnerDimensions =
    spinnerSize === 'sm' ? 'w-4 h-4' : spinnerSize === 'lg' ? 'w-7 h-7' : 'w-5 h-5';

  return (
    <div className={`relative overflow-hidden ${containerClassName}`}>
      {/* Skeleton Pulse & Shimmer Placeholder */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/90 text-slate-500 select-none z-10">
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-800/70 to-slate-900 animate-pulse" />
          {showSpinner && (
            <div className="relative z-10 flex flex-col items-center gap-1.5">
              <Loader2 className={`${spinnerDimensions} text-cyan-400 animate-spin`} />
              {spinnerSize !== 'sm' && (
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Loading
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Error Fallback */}
      {hasError ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 text-slate-500 p-3 text-center border border-slate-800">
          {fallbackIcon || <HardDrive className="w-6 h-6 text-slate-600 mb-1" />}
          <span className="text-[10px] text-slate-400 font-mono">HM Computer PK</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding={decoding}
          referrerPolicy="no-referrer"
          onLoad={() => setIsLoaded(true)}
          onError={() => {
            setHasError(true);
            setIsLoaded(true);
          }}
          className={`transition-all duration-300 ease-out ${
            isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
          } ${className}`}
          {...props}
        />
      )}
    </div>
  );
}
