import { forwardRef } from 'react';
import type { ReactNode } from 'react';

interface PageProps {
  children: ReactNode;
  pageNumber?: number;
  variant?: 'paper' | 'cover';
  className?: string;
}

export const Page = forwardRef<HTMLDivElement, PageProps>(
  ({ children, pageNumber, variant = 'paper', className = '' }, ref) => {
    const isCover = variant === 'cover';
    return (
      <div
        ref={ref}
        className={[
          'page relative flex h-full w-full flex-col overflow-hidden',
          isCover ? 'leather-texture' : 'paper-texture',
          className,
        ].join(' ')}
      >
        <div
          className={[
            'flex h-full w-full flex-col px-8 py-10 sm:px-12 sm:py-14',
            isCover ? 'text-parchment' : 'text-ink',
          ].join(' ')}
          style={{ color: isCover ? 'var(--color-parchment)' : undefined }}
        >
          {children}
        </div>
        {!isCover && pageNumber !== undefined && (
          <div
            className="absolute bottom-4 left-0 right-0 text-center text-sm tracking-widest"
            style={{ color: 'var(--color-ink-faded)', fontFamily: 'var(--font-display)' }}
          >
            {pageNumber}
          </div>
        )}
        {!isCover && (
          <div
            className="pointer-events-none absolute inset-3 border"
            style={{ borderColor: 'rgba(90, 56, 37, 0.25)' }}
          />
        )}
      </div>
    );
  },
);
Page.displayName = 'Page';
