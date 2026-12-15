import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { CatalogBrowser } from './components/CatalogBrowser';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExamGuideModal } from './components/ExamGuideModal';
import { FacultyIndex } from './components/FacultyIndex';
import { Header } from './components/Header';
import { HeroSearchSection } from './components/HeroSearchSection';
import { MaintenanceSection } from './components/MaintenanceSection';
import { PaperReaderModal } from './components/PaperReaderModal';
import { Sidebar, type SidebarSection } from './components/Sidebar';
import { StudyFolderDrawer } from './components/StudyFolderDrawer';
import { CORE_ARCHIVE_PAPERS } from './data/universityArchive';
import { auth, signInWithGoogle, signOutUser } from './lib/firebase';
import {
  checkIsAdmin,
  createOrUpdateFirestorePaper,
  deleteFirestorePaper,
  fetchFirestorePapers,
  fetchUserBookmarks,
  removeUserBookmark,
  saveUserBookmark,
  seedArchiveToFirestore,
  toggleFirestorePaperVisibility,
  updateUserBookmarkNote,
} from './services/papersService';
import {
  ARCHIVE_YEARS,
  CURRENT_ARCHIVE_YEAR,
  FACULTIES,
  START_ARCHIVE_YEAR,
  type BookmarkRecord,
  type PaperVisibility,
  type PastPaper,
  type PastPaperInput,
} from './types/library';
import {
  downloadPaperAsText,
  filterAndSortPapers,
  type SearchFilters,
} from './utils/paperSearch';

const INITIAL_FILTERS: SearchFilters = {
  query: '',
  faculty: 'All',
  year: 'All',
  semester: 'All',
  examType: 'All',
  solutionsOnly: false,
  sortBy: 'relevance',
};

function LibraryPortal() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const [firestorePapers, setFirestorePapers] = useState<PastPaper[]>([]);
  const [loadingPapers, setLoadingPapers] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [filters, setFilters] = useState<SearchFilters>(INITIAL_FILTERS);

  const [activePaper, setActivePaper] = useState<PastPaper | null>(null);
  const [studyFolderOpen, setStudyFolderOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SidebarSection>('catalog');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        const adminFlag = await checkIsAdmin(nextUser);
        setIsAdmin(adminFlag);
      } else {
        setIsAdmin(false);
        setBookmarks([]);
      }
    });
    return unsubscribe;
  }, []);

  const loadCatalog = useCallback(async (adminAccess: boolean) => {
    setLoadingPapers(true);
    setLoadError(null);
    try {
      const liveDocs = await fetchFirestorePapers(adminAccess);
      setFirestorePapers(liveDocs);
    } catch (err) {
      let msg = 'Unable to connect to live catalog.';
      try {
        const parsed = JSON.parse((err as Error).message);
        if (parsed?.error) msg = parsed.error;
      } catch {
        if (err instanceof Error) msg = err.message;
      }
      setLoadError(msg);
    } finally {
      setLoadingPapers(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    loadCatalog(isAdmin);
  }, [authReady, isAdmin, loadCatalog]);

  const loadBookmarks = useCallback(async (uid: string) => {
    try {
      const list = await fetchUserBookmarks(uid);
      setBookmarks(list);
    } catch {
      // Errors logged via handleFirestoreError
    }
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    loadBookmarks(user.uid);
  }, [authReady, user, loadBookmarks]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const allPapers = useMemo(() => {
    const map = new Map<string, PastPaper>();
    for (const p of CORE_ARCHIVE_PAPERS) {
      map.set(p.id, p);
    }
    for (const p of firestorePapers) {
      map.set(p.id, p);
    }
    return Array.from(map.values()).filter((p) => p.visibility === 'public' || isAdmin);
  }, [firestorePapers, isAdmin]);

  const filteredPapers = useMemo(
    () => filterAndSortPapers(allPapers, filters),
    [allPapers, filters]
  );

  const availableYears = useMemo(() => {
    const years = new Set<number>(ARCHIVE_YEARS);
    for (const p of allPapers) {
      years.add(p.year);
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [allPapers]);

  const yearsRange = useMemo(() => {
    if (availableYears.length === 0) return `${START_ARCHIVE_YEAR}–${CURRENT_ARCHIVE_YEAR}`;
    const min = Math.min(START_ARCHIVE_YEAR, availableYears[availableYears.length - 1]);
    const max = Math.max(CURRENT_ARCHIVE_YEAR, availableYears[0]);
    return `${min}–${max}`;
  }, [availableYears]);

  const solutionsCount = useMemo(
    () => allPapers.filter((p) => p.hasSolutions).length,
    [allPapers]
  );

  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.map((b) => b.paperId)),
    [bookmarks]
  );

  const handleAuthAction = async () => {
    setAuthBusy(true);
    try {
      if (user) {
        await signOutUser();
        showToast('Signed out of University of Eldoret Library.');
      } else {
        await signInWithGoogle();
        showToast('Signed in successfully.');
      }
    } catch {
      showToast('Sign-in was cancelled or blocked by your browser.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleToggleBookmark = async (paper: PastPaper) => {
    if (!user) {
      await handleAuthAction();
      return;
    }
    const exists = bookmarks.find((b) => b.paperId === paper.id);
    if (exists) {
      await removeUserBookmark(user.uid, paper.id);
      setBookmarks((prev) => prev.filter((b) => b.paperId !== paper.id));
      showToast(`Removed ${paper.courseCode} from your Study Folder.`);
    } else {
      await saveUserBookmark(user.uid, paper, '');
      await loadBookmarks(user.uid);
      showToast(`Saved ${paper.courseCode} to your Study Folder.`);
    }
  };

  const handleSavePersonalNote = async (paperId: string, note: string) => {
    if (!user) return;
    const existing = bookmarks.find((b) => b.paperId === paperId);
    const paper = allPapers.find((p) => p.id === paperId);
    if (existing) {
      await updateUserBookmarkNote(user.uid, paperId, note);
    } else if (paper) {
      await saveUserBookmark(user.uid, paper, note);
    }
    await loadBookmarks(user.uid);
  };

  const handleSaveMaintenancePaper = async (input: PastPaperInput, existingId?: string) => {
    if (!user) return;
    await createOrUpdateFirestorePaper(input, user, existingId);
    await loadCatalog(isAdmin);
  };

  const handleToggleVisibility = async (paperId: string, next: PaperVisibility) => {
    await toggleFirestorePaperVisibility(paperId, next);
    await loadCatalog(isAdmin);
  };

  const handleDeletePaper = async (paperId: string) => {
    await deleteFirestorePaper(paperId);
    await loadCatalog(isAdmin);
  };

  const handleSeedArchive = async () => {
    if (!user) return 0;
    const count = await seedArchiveToFirestore(user);
    await loadCatalog(isAdmin);
    return count;
  };

  const handleSelectSection = useCallback((section: SidebarSection) => {
    setActiveSection(section);
    if (section === 'catalog') {
      document.getElementById('top')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => searchInputRef.current?.focus(), 200);
    } else if (section === 'units') {
      setFilters((prev) => ({
        ...prev,
        faculty: 'School of Science',
        query: '',
      }));
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    } else if (section === 'schools') {
      document.getElementById('faculties')?.scrollIntoView({ behavior: 'smooth' });
    } else if (section === 'study') {
      setStudyFolderOpen(true);
    } else if (section === 'maintenance') {
      document.getElementById('maintenance-upload')?.scrollIntoView({ behavior: 'smooth' });
    } else if (section === 'guide') {
      setGuideOpen(true);
    }
  }, []);

  return (
    <div className="min-h-screen flex bg-[#E5E7EB] text-slate-900">
      <Sidebar
        open={sidebarOpen}
        activeSection={activeSection}
        bookmarkCount={bookmarks.length}
        onClose={() => setSidebarOpen(false)}
        onSelectSection={handleSelectSection}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          user={user}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          onNavigateCatalog={() => handleSelectSection('catalog')}
          onAuthAction={handleAuthAction}
          authBusy={authBusy}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
          <HeroSearchSection
            searchQuery={filters.query}
            onSearchChange={(q) => setFilters((prev) => ({ ...prev, query: q }))}
            onQuickSearch={(term) => {
              setFilters((prev) => ({ ...prev, query: term }));
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
            }}
            onOpenMaintenance={() => handleSelectSection('maintenance')}
            searchInputRef={searchInputRef}
            totalPapers={allPapers.length}
            facultyCount={FACULTIES.length}
            yearsRange={yearsRange}
            solutionsCount={solutionsCount}
          />

          <CatalogBrowser
            papers={filteredPapers}
            availableYears={availableYears}
            filters={filters}
            onFiltersChange={setFilters}
            onResetFilters={() => setFilters(INITIAL_FILTERS)}
            onOpenPaper={(paper) => setActivePaper(paper)}
            onToggleBookmark={handleToggleBookmark}
            onDownloadPaper={downloadPaperAsText}
            bookmarkedIds={bookmarkedIds}
            loading={loadingPapers}
            loadError={loadError}
          />

          <FacultyIndex
            papers={allPapers}
            selectedFaculty={filters.faculty}
            onSelectFaculty={(faculty) => setFilters((prev) => ({ ...prev, faculty }))}
          />

          <MaintenanceSection
            user={user}
            isAdmin={isAdmin}
            firestorePapers={firestorePapers}
            onSignIn={handleAuthAction}
            onSavePaper={handleSaveMaintenancePaper}
            onToggleVisibility={handleToggleVisibility}
            onDeletePaper={handleDeletePaper}
            onSeedArchive={handleSeedArchive}
          />
        </main>

        <footer className="no-print border-t border-slate-200 bg-white mt-auto">
          <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              University of Eldoret Library · Past Examination Papers Repository (2020–{CURRENT_ARCHIVE_YEAR})
            </p>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                className="hover:text-[#9B7E32] hover:underline underline-offset-4 cursor-pointer"
              >
                Search &amp; Exam Guide
              </button>
              <button
                type="button"
                onClick={() => setStudyFolderOpen(true)}
                className="hover:text-[#9B7E32] hover:underline underline-offset-4 cursor-pointer"
              >
                Study Folder
              </button>
              <button
                type="button"
                onClick={() => handleSelectSection('maintenance')}
                className="hover:text-[#9B7E32] hover:underline underline-offset-4 cursor-pointer"
              >
                Maintenance
              </button>
            </div>
          </div>
        </footer>
      </div>

      <PaperReaderModal
        paper={activePaper}
        user={user}
        bookmark={bookmarks.find((b) => b.paperId === activePaper?.id)}
        onClose={() => setActivePaper(null)}
        onToggleBookmark={handleToggleBookmark}
        onSavePersonalNote={handleSavePersonalNote}
        onRequireSignIn={handleAuthAction}
      />

      <StudyFolderDrawer
        open={studyFolderOpen}
        user={user}
        bookmarks={bookmarks}
        allPapers={allPapers}
        onClose={() => setStudyFolderOpen(false)}
        onOpenPaper={(paper) => setActivePaper(paper)}
        onRemoveBookmark={async (paperId) => {
          if (!user) return;
          await removeUserBookmark(user.uid, paperId);
          setBookmarks((prev) => prev.filter((b) => b.paperId !== paperId));
        }}
        onSignIn={handleAuthAction}
      />

      <ExamGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 bg-[#6B2D24] text-white text-xs font-medium px-4 py-3 rounded-md shadow-lg border border-[#9B7E32]/40"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LibraryPortal />
    </ErrorBoundary>
  );
}
