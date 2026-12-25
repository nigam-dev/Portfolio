import { forwardRef } from 'react';
import type { ReactNode } from 'react';
import HTMLFlipBook from 'react-pageflip';

interface BookProps {
  children: ReactNode;
  onFlip?: (pageIndex: number) => void;
}

export const Book = forwardRef<any, BookProps>(({ children, onFlip }, ref) => {
  return (
    <HTMLFlipBook
      ref={ref}
      className="book-shadow"
      style={{}}
      width={420}
      height={600}
      size="stretch"
      minWidth={280}
      maxWidth={560}
      minHeight={400}
      maxHeight={760}
      maxShadowOpacity={0.4}
      showCover={true}
      mobileScrollSupport={true}
      flippingTime={700}
      usePortrait={true}
      startPage={0}
      drawShadow={true}
      startZIndex={0}
      autoSize={true}
      clickEventForward={true}
      useMouseEvents={true}
      swipeDistance={30}
      showPageCorners={true}
      disableFlipByClick={false}
      onFlip={(e: any) => onFlip?.(e.data)}
    >
      {children}
    </HTMLFlipBook>
  );
});
Book.displayName = 'Book';
