import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChapterKey } from './api/client';
import { trackChapterView } from './api/client';
import { Book } from './components/book/Book';
import { Page } from './components/book/Page';
import { CoverPage } from './components/chapters/CoverPage';
import { TitlePage } from './components/chapters/TitlePage';
import { TableOfContentsPage } from './components/chapters/TableOfContentsPage';
import { PrefacePage } from './components/chapters/PrefacePage';
import { SkillsPage } from './components/chapters/SkillsPage';
import { ExperiencePage } from './components/chapters/ExperiencePage';
import { ProjectPage } from './components/chapters/ProjectPage';
import { EducationPage } from './components/chapters/EducationPage';
import { AskTheBookPage } from './components/chapters/AskTheBookPage';
import { ArchitecturePage } from './components/chapters/ArchitecturePage';
import { BackCoverPage } from './components/chapters/BackCoverPage';
import { LoadingScreen } from './components/LoadingScreen';
import { useBookData } from './hooks/useBookData';
import { ActivePageProvider } from './context/ActivePageContext';

function keyToChapter(key: string): ChapterKey {
  if (key.startsWith('experience-')) return 'experience';
  if (key.startsWith('project-')) return 'projects';
  return key as ChapterKey;
}

function App() {
  const state = useBookData();
  const bookRef = useRef<any>(null);
  const [activePage, setActivePage] = useState(0);
  const pendingFlipResolve = useRef<(() => void) | null>(null);
  const flipToken = useRef(0);

  const handleFlip = (index: number) => {
    setActivePage(index);
    pendingFlipResolve.current?.();
    pendingFlipResolve.current = null;
  };

  // react-pageflip's own public flipPrev()/flip(lowerIndex) silently no-op
  // for any backward target: both compute a fixed point assuming a real
  // two-page spread, which in our forced single-page layout lands on a
  // "previous page" that was never actually rendered (see the comment on
  // flipTo below for the full story). But a *real* user's click on the left
  // side of a page does genuinely flip backward — because it uses the
  // page's actual on-screen position, not a hardcoded point, and grabs the
  // page that's actually there. So instead of calling the broken API,
  // dispatch the exact native mousedown/mouseup sequence react-pageflip's
  // own gesture handling listens for (on its internal ".stf__block"
  // element), at a point inside its left corner — this runs through the
  // library's real, working gesture code and plays a real animated flip.
  const dispatchCornerFlip = () => {
    const el = document.querySelector('.stf__block') as HTMLElement | null;
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const x = rect.left + rect.width * 0.04;
    const y = rect.top + rect.height * 0.92;
    const opts = { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, button: 0 };
    el.dispatchEvent(new MouseEvent('mousedown', opts));
    el.dispatchEvent(new MouseEvent('mouseup', opts));
    return true;
  };

  // Walks backward one real flip at a time via dispatchCornerFlip(), firing
  // the next one well before the previous animation has finished (tested
  // safe down to ~60ms between dispatches, with no visual corruption — the
  // library's own gesture-restart handling here tolerates rapid
  // re-triggering far better than calling flipNext()/flipPrev() repeatedly
  // does). The reader sees every intervening page turn, just too fast to
  // read — the same as riffling a real book, where you're not meant to read
  // each page, just see it move. A final turnToPage() guarantees an exact
  // landing regardless of any timing lag during the riffle.
  const RIFFLE_INTERVAL_MS = 100;

  // Reads the current token rather than minting its own — this is only ever
  // called from flipTo, right after flipTo itself already incremented it.
  const riffleBack = async (index: number) => {
    const pageFlip = bookRef.current?.pageFlip();
    if (!pageFlip) return;
    const myToken = flipToken.current;

    for (let guard = 0; guard < 200 && flipToken.current === myToken; guard++) {
      if (pageFlip.getCurrentPageIndex() <= index) break;
      if (!dispatchCornerFlip()) break;
      await new Promise((resolve) => setTimeout(resolve, RIFFLE_INTERVAL_MS));
    }

    // The last dispatched flip may still be animating/settling here — correcting
    // the final position before it's actually done gets silently overridden a
    // moment later when that animation finishes. Wait for it to genuinely settle
    // first.
    for (let i = 0; i < 100 && pageFlip.getState() !== 'read'; i++) {
      await new Promise((resolve) => setTimeout(resolve, 30));
    }

    if (flipToken.current === myToken) {
      pageFlip.turnToPage(index);
      setActivePage(index);
    }
  };

  // Moves the book toward `index`. A click while a move is already in
  // progress retargets it (the stale move sees its token is no longer
  // current and stops after its in-flight step).
  //
  // - Backward: riffle there via riffleBack above — fast, and still every
  //   page genuinely, visibly turning.
  // - Forward, 3 pages or fewer: flip one real page at a time — few enough
  //   flips that watching each one is still pleasant, not tedious.
  // - Forward, more than 3 pages: react-pageflip's `.flip(page)` plays a
  //   real animated flip directly to an arbitrary page, not just the next
  //   one — so always use exactly 3 of those, to evenly-spaced waypoints,
  //   instead of one real flip per intervening page (which for a far-off
  //   target like the last chapter meant sitting through a dozen-plus
  //   flips).
  const flipTo = async (index: number) => {
    const pageFlip = bookRef.current?.pageFlip();
    if (!pageFlip) return;
    const myToken = ++flipToken.current;
    const start = pageFlip.getCurrentPageIndex();
    if (start === index) return;

    if (index < start) {
      await riffleBack(index);
      return;
    }

    // react-pageflip's getState() returns to "read" only once an in-progress
    // flip has fully finished animating. Waiting for that — rather than a
    // fixed timeout — is what actually prevents issuing the next flip while
    // the current one is still turning: doing that interrupts the animation
    // and makes the page snap away instead of visibly turning.
    const waitUntilIdle = async () => {
      for (let i = 0; i < 100 && pageFlip.getState() !== 'read'; i++) {
        await new Promise((resolve) => setTimeout(resolve, 30));
      }
    };

    const distance = index - start;

    if (distance <= 3) {
      for (let guard = 0; guard < 10 && flipToken.current === myToken; guard++) {
        await waitUntilIdle();
        const current = pageFlip.getCurrentPageIndex();
        if (current === index) break;

        const flipped = new Promise<void>((resolve) => {
          pendingFlipResolve.current = resolve;
        });
        pageFlip.flipNext();
        // Last-resort circuit breaker only — waitUntilIdle() above is what
        // normally paces the walk, so this should essentially never fire.
        await Promise.race([flipped, new Promise((resolve) => setTimeout(resolve, 4000))]);
      }
      return;
    }

    const waypoints = [start + Math.round(distance / 3), start + Math.round((2 * distance) / 3), index];
    for (const waypoint of waypoints) {
      if (flipToken.current !== myToken) return;
      await waitUntilIdle();
      pageFlip.flip(waypoint, 'top');
      for (let i = 0; i < 100 && flipToken.current === myToken; i++) {
        if (pageFlip.getCurrentPageIndex() === waypoint && pageFlip.getState() === 'read') break;
        await new Promise((resolve) => setTimeout(resolve, 30));
      }
      setActivePage(pageFlip.getCurrentPageIndex());
    }
  };

  // react-pageflip's own drag/swipe gesture occasionally leaves a flip
  // mid-animation if the pointer is released somewhere it doesn't expect
  // (dragged off the book, a fast flick, etc.) — the page then stays
  // visually half-turned indefinitely. As a safety net, if the library's
  // state is still "flipping" well after any pointer-up/cancel anywhere on
  // the page, snap it back to a clean, fully-rendered view of whatever page
  // it's actually on, instead of leaving it looking permanently torn.
  useEffect(() => {
    const checkStuck = () => {
      const pageFlip = bookRef.current?.pageFlip();
      if (!pageFlip || pageFlip.getState() === 'read') return;
      setTimeout(() => {
        if (pageFlip.getState() !== 'read') {
          pageFlip.turnToPage(pageFlip.getCurrentPageIndex());
          setActivePage(pageFlip.getCurrentPageIndex());
        }
      }, 1500);
    };
    window.addEventListener('pointerup', checkStuck);
    window.addEventListener('pointercancel', checkStuck);
    return () => {
      window.removeEventListener('pointerup', checkStuck);
      window.removeEventListener('pointercancel', checkStuck);
    };
  }, []);

  // disableFlipByClick={false} on HTMLFlipBook (Book.tsx) — needed so a plain
  // corner click flips reliably — also re-enables react-pageflip's own
  // click/gesture detection, which decides flip direction purely by WHERE on
  // the page a click lands (left half of the page = "go backward"), with no
  // regard for what element was actually clicked. Our Table of Contents
  // links are left-aligned text sitting on that left half, so clicking one
  // was also triggering the library's own single backward flip in addition
  // to our own onClick handler — visible as a flip back one page before the
  // intended forward jump even began.
  //
  // Fix: stop these events from ever reaching the library's listener when
  // they land on one of our own interactive elements, from a window-level
  // capture listener that runs before react-pageflip's own. Deliberately NOT
  // stopping 'click' itself — our own onClick handlers depend on that event
  // reaching React normally, and the browser dispatches it independently of
  // whatever happened to the earlier pointerdown/mousedown/mouseup.
  useEffect(() => {
    const isOnInteractiveElement = (e: Event) => {
      const el = e.target as HTMLElement | null;
      return !!el?.closest('button, a, input, textarea, select');
    };
    const stopIfInteractive = (e: Event) => {
      if (isOnInteractiveElement(e)) e.stopPropagation();
    };
    window.addEventListener('pointerdown', stopIfInteractive, true);
    window.addEventListener('mousedown', stopIfInteractive, true);
    window.addEventListener('mouseup', stopIfInteractive, true);
    return () => {
      window.removeEventListener('pointerdown', stopIfInteractive, true);
      window.removeEventListener('mousedown', stopIfInteractive, true);
      window.removeEventListener('mouseup', stopIfInteractive, true);
    };
  }, []);

  const pages = useMemo(() => {
    if (state.status !== 'ready') return null;
    const { profile, skills, experience, projects, education } = state.data;

    let printedPageNumber = 0;
    const nextPageNumber = () => ++printedPageNumber;

    const tocTargets: { label: string; index: number }[] = [];
    const nodes: { key: string; element: React.ReactNode }[] = [];

    const addNode = (key: string, element: React.ReactNode) => {
      nodes.push({ key, element });
    };

    // 0: front cover
    addNode('cover', (
      <Page key="cover" variant="cover">
        <CoverPage name={profile.name} title={profile.title} />
      </Page>
    ));

    // 1: title page
    addNode('title', (
      <Page key="title" pageNumber={nextPageNumber()}>
        <TitlePage profile={profile} />
      </Page>
    ));

    // 2: table of contents (filled in after we know indices)
    const tocIndex = nodes.length;
    addNode('toc', <Page key="toc" pageNumber={nextPageNumber()}>&nbsp;</Page>);

    // Preface
    tocTargets.push({ label: 'Preface', index: nodes.length });
    addNode('preface', (
      <Page key="preface" pageNumber={nextPageNumber()}>
        <PrefacePage summary={profile.summary} />
      </Page>
    ));

    // Skills
    tocTargets.push({ label: 'Index of Skills', index: nodes.length });
    addNode('skills', (
      <Page key="skills" pageNumber={nextPageNumber()}>
        <SkillsPage skills={skills} />
      </Page>
    ));

    // Experience
    tocTargets.push({ label: 'Experience', index: nodes.length });
    experience.forEach((entry) => {
      addNode(`experience-${entry._id}`, (
        <Page key={`experience-${entry._id}`} pageNumber={nextPageNumber()}>
          <ExperiencePage experience={entry} />
        </Page>
      ));
    });

    // Projects
    tocTargets.push({ label: 'Selected Projects', index: nodes.length });
    projects.forEach((project) => {
      addNode(`project-${project._id}`, (
        <Page key={`project-${project._id}`} pageNumber={nextPageNumber()}>
          <ProjectPage project={project} />
        </Page>
      ));
    });

    // Education
    tocTargets.push({ label: 'Education', index: nodes.length });
    addNode('education', (
      <Page key="education" pageNumber={nextPageNumber()}>
        <EducationPage education={education} />
      </Page>
    ));

    // Ask the Book
    tocTargets.push({ label: 'Ask the Book', index: nodes.length });
    const askPageIndex = nodes.length;
    addNode('ask', (
      <Page key="ask" pageNumber={nextPageNumber()}>
        <AskTheBookPage bookData={state.data} pageIndex={askPageIndex} />
      </Page>
    ));

    // How This Book Works
    tocTargets.push({ label: 'How This Book Works', index: nodes.length });
    const architecturePageIndex = nodes.length;
    addNode('architecture', (
      <Page key="architecture" pageNumber={nextPageNumber()}>
        <ArchitecturePage pageIndex={architecturePageIndex} />
      </Page>
    ));

    // Back cover
    addNode('back-cover', (
      <Page key="back-cover" variant="cover">
        <BackCoverPage profile={profile} />
      </Page>
    ));

    // Now fill in the real TOC page with working links
    nodes[tocIndex] = {
      key: 'toc',
      element: (
        <Page key="toc" pageNumber={2}>
          <TableOfContentsPage
            entries={tocTargets.map((t) => ({
              label: t.label,
              pageNumber: t.index + 1,
              onClick: () => flipTo(t.index),
            }))}
          />
        </Page>
      ),
    };

    return {
      pages: nodes.map((n) => n.element),
      chapterByIndex: nodes.map((n) => keyToChapter(n.key)),
      tocIndex,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  // A reader's raw click/drag on the book's corners is a nice-to-have, not
  // the only way in: these buttons and arrow keys always move exactly one
  // page via the same reliable path flipTo() uses elsewhere (flipNext()
  // forward, the fake-turn overlay backward), rather than depending on
  // react-pageflip's own gesture/direction detection at all.
  const goNext = () => {
    const pageFlip = bookRef.current?.pageFlip();
    if (!pageFlip || !pages) return;
    const current = pageFlip.getCurrentPageIndex();
    if (current < pages.pages.length - 1) flipTo(current + 1);
  };
  const goPrev = () => {
    const pageFlip = bookRef.current?.pageFlip();
    if (!pageFlip) return;
    const current = pageFlip.getCurrentPageIndex();
    if (current > 0) flipTo(current - 1);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pages]);

  useEffect(() => {
    if (!pages) return;
    const chapter = pages.chapterByIndex[activePage];
    if (chapter) trackChapterView(chapter);
  }, [activePage, pages]);

  if (state.status === 'loading') {
    return <LoadingScreen />;
  }

  if (state.status === 'error') {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center gap-3 room-backdrop text-center px-6">
        <p style={{ color: 'var(--color-parchment)', fontFamily: 'var(--font-display)' }}>
          The book could not be opened.
        </p>
        <p className="text-sm" style={{ color: 'var(--color-parchment-dark)' }}>
          {state.message}
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen items-center justify-center room-backdrop p-4">
      <ActivePageProvider value={activePage}>
        <Book
          ref={bookRef}
          onFlip={handleFlip}
          onJumpToContents={pages ? () => flipTo(pages.tocIndex) : undefined}
          onPrev={goPrev}
          onNext={goNext}
        >
          {pages?.pages}
        </Book>
      </ActivePageProvider>
    </div>
  );
}

export default App;
