import { forwardRef, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import HTMLFlipBook from 'react-pageflip';

interface BookProps {
  children: ReactNode;
  onFlip?: (pageIndex: number) => void;
  onJumpToContents?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  // A number that changes identity each time the ribbon is clicked (not a
  // boolean) so the overlay's key changes too, forcing React to remount it
  // and restart its CSS turn animation from scratch on every click, even two
  // in a row — null means no turn is in progress.
  turnBackOverlay?: number | null;
}

// react-pageflip's "stretch" mode still needs hard min/max caps, which were
// previously fixed numbers — fine on a laptop screen, but a tiny postage
// stamp adrift in a sea of backdrop on a big desktop monitor. Scale the caps
// with the actual viewport instead, keeping the book's ~7:10 page ratio.
function useResponsiveBookCaps() {
  const compute = () => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
    const widthFromHeight = vh * 0.82 * (420 / 600);
    const maxWidth = Math.round(Math.max(280, Math.min(820, vw * 0.42, widthFromHeight)));
    const maxHeight = Math.round(maxWidth * (600 / 420));
    return { maxWidth, maxHeight };
  };

  const [caps, setCaps] = useState(compute);

  useEffect(() => {
    const onResize = () => setCaps(compute());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return caps;
}

export const Book = forwardRef<any, BookProps>(
  ({ children, onFlip, onJumpToContents, onPrev, onNext, turnBackOverlay }, ref) => {
  const { maxWidth, maxHeight } = useResponsiveBookCaps();

  return (
    <div className="book-stage">
      {/* An explicit pixel WIDTH here is required: react-pageflip's "stretch" mode
          measures this wrapper's width to decide its own size (an unsized inline-block
          parent collapses to minWidth), then derives its own height from that width via
          a fixed-aspect-ratio padding-bottom trick — so we must NOT also set a height
          here, or it just adds empty space below the correctly-sized book. */}
      <div className="book-tilt" style={{ width: maxWidth }}>
        <HTMLFlipBook
          ref={ref}
          className="book-shadow"
          style={{}}
          width={420}
          height={600}
          size="stretch"
          // page-flip switches from single-page to a two-page spread once the
          // container is >= 2*minWidth — on a wide monitor that showed the
          // cover as the right half of a spread with an empty left half.
          // Setting minWidth to the full width keeps it in single-page mode
          // at every size, matching the one-page-at-a-time flip elsewhere.
          minWidth={maxWidth}
          maxWidth={maxWidth}
          minHeight={maxHeight}
          maxHeight={maxHeight}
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
        {/* Rendered after HTMLFlipBook (and as an <a>/<button>, which
            react-pageflip's own capture-phase pointer handling forwards
            rather than swallows) so it stays clickable above the library's
            own per-page z-index stacking, which otherwise covers it. */}
        {onJumpToContents && (
          <button
            type="button"
            className="book-ribbon"
            onClick={onJumpToContents}
            aria-label="Jump to the table of contents"
          >
            Contents
          </button>
        )}
        {/* The single-page-turn illusion for jumping back to Contents — see
            the comment on jumpToContents() in App.tsx for why this exists
            instead of a real flipPrev()-driven animation. Keyed so clicking
            the ribbon again mid-animation restarts it cleanly. */}
        {turnBackOverlay != null && <div key={turnBackOverlay} className="page-turn-back-overlay paper-texture" />}
      </div>
      {/* Corner click/drag is a nice detail, not the only way to navigate —
          these always work the same reliable way regardless of gesture
          quirks (see onPrev/onNext in App.tsx). */}
      <div className="book-nav-buttons">
        <button type="button" className="book-nav-button" onClick={onPrev} aria-label="Previous page">
          ‹
        </button>
        <button type="button" className="book-nav-button" onClick={onNext} aria-label="Next page">
          ›
        </button>
      </div>
    </div>
  );
  },
);
Book.displayName = 'Book';
