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
  const [isJumping, setIsJumping] = useState(false);
  const pendingFlipResolve = useRef<(() => void) | null>(null);
  const flipToken = useRef(0);

  const handleFlip = (index: number) => {
    setActivePage(index);
    pendingFlipResolve.current?.();
    pendingFlipResolve.current = null;
  };

  // Walks the book one page at a time toward `index`, like a reader actually
  // turning pages, instead of jumping straight there. A click while a walk
  // is already in progress retargets it (the stale walk's loop sees its
  // token is no longer current and stops after its in-flight flip).
  const flipTo = async (index: number) => {
    const pageFlip = bookRef.current?.pageFlip();
    if (!pageFlip) return;
    const myToken = ++flipToken.current;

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

    for (let guard = 0; guard < 200 && flipToken.current === myToken; guard++) {
      await waitUntilIdle();
      const current = pageFlip.getCurrentPageIndex();
      if (current === index) break;

      const flipped = new Promise<void>((resolve) => {
        pendingFlipResolve.current = resolve;
      });
      if (index > current) {
        pageFlip.flipNext();
      } else {
        pageFlip.flipPrev();
      }
      // Last-resort circuit breaker only — waitUntilIdle() above is what
      // normally paces the walk, so this should essentially never fire.
      await Promise.race([flipped, new Promise((resolve) => setTimeout(resolve, 4000))]);
    }
  };

  // react-pageflip's flipPrev() — the animated single-page-back flip flipTo()
  // relies on — silently no-ops when called programmatically (a library
  // quirk, not specific to any one page). turnToPage() jumps reliably in
  // either direction but has no animation at all, so this fades the book out
  // and back in around the jump: not a real page-turn, but it softens what
  // would otherwise be a hard, disorienting cut straight to the Contents page.
  const jumpToContents = () => {
    if (!pages) return;
    const pageFlip = bookRef.current?.pageFlip();
    if (!pageFlip) return;
    flipToken.current++; // cancel any in-progress animated walk
    setIsJumping(true);
    setTimeout(() => {
      pageFlip.turnToPage(pages.tocIndex);
      setActivePage(pages.tocIndex);
      setTimeout(() => setIsJumping(false), 20);
    }, 200);
  };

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
          onJumpToContents={pages ? jumpToContents : undefined}
          isJumping={isJumping}
        >
          {pages?.pages}
        </Book>
      </ActivePageProvider>
    </div>
  );
}

export default App;
