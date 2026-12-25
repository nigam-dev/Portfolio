import { useMemo, useRef, useState } from 'react';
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
import { BackCoverPage } from './components/chapters/BackCoverPage';
import { LoadingScreen } from './components/LoadingScreen';
import { useBookData } from './hooks/useBookData';
import { ActivePageProvider } from './context/ActivePageContext';

function App() {
  const state = useBookData();
  const bookRef = useRef<any>(null);
  const [activePage, setActivePage] = useState(0);

  const flipTo = (index: number) => {
    bookRef.current?.pageFlip()?.flip(index);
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

    return nodes.map((n) => n.element);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (state.status === 'loading') {
    return <LoadingScreen />;
  }

  if (state.status === 'error') {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center gap-3 leather-texture text-center px-6">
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
    <div className="flex h-screen w-screen items-center justify-center leather-texture p-4">
      <ActivePageProvider value={activePage}>
        <Book ref={bookRef} onFlip={setActivePage}>
          {pages}
        </Book>
      </ActivePageProvider>
    </div>
  );
}

export default App;
