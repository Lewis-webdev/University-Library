import {
  Bookmark,
  BookOpen,
  Download,
  FileSearch,
  Image as ImageIcon,
  RotateCcw,
} from 'lucide-react';
import {
  EXAM_TYPES,
  FACULTIES,
  SEMESTERS,
  type ExamType,
  type Faculty,
  type PastPaper,
  type Semester,
} from '../types/library';
import { extractQuestionSnippet, type SearchFilters } from '../utils/paperSearch';

interface CatalogBrowserProps {
  papers: PastPaper[];
  availableYears: number[];
  filters: SearchFilters;
  onFiltersChange: (next: SearchFilters) => void;
  onResetFilters: () => void;
  onOpenPaper: (paper: PastPaper) => void;
  onToggleBookmark: (paper: PastPaper) => void;
  onDownloadPaper: (paper: PastPaper) => void;
  bookmarkedIds: Set<string>;
  loading: boolean;
  loadError: string | null;
}

export function CatalogBrowser({
  papers,
  availableYears,
  filters,
  onFiltersChange,
  onResetFilters,
  onOpenPaper,
  onToggleBookmark,
  onDownloadPaper,
  bookmarkedIds,
  loading,
  loadError,
}: CatalogBrowserProps) {
  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.faculty !== 'All' ||
    filters.year !== 'All' ||
    filters.semester !== 'All' ||
    filters.examType !== 'All' ||
    filters.solutionsOnly;

  return (
    <section id="catalog" className="no-print bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#9B7E32]">
            Past Papers Repository
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Showing <span className="font-semibold text-slate-900">{papers.length}</span>{' '}
            {papers.length === 1 ? 'past paper' : 'past papers'}
            {filters.query.trim() ? ` matching “${filters.query.trim()}”` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <label htmlFor="sort-select" className="font-medium whitespace-nowrap">
              Sort
            </label>
            <select
              id="sort-select"
              value={filters.sortBy}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  sortBy: e.target.value as SearchFilters['sortBy'],
                })
              }
              className="bg-white border border-slate-300 rounded-md px-2.5 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#0B6EFD]"
            >
              <option value="relevance">Best Match</option>
              <option value="newest">Newest Year</option>
              <option value="code">Unit Code (A–Z)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() =>
              onFiltersChange({ ...filters, solutionsOnly: !filters.solutionsOnly })
            }
            className={`px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filters.solutionsOnly
                ? 'bg-[#6B2D24] text-white border-[#6B2D24]'
                : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
            }`}
          >
            Examiner Notes Only
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B6EFD] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 py-4 border-b border-slate-200">
        <div>
          <label htmlFor="filter-faculty" className="block text-xs font-medium text-slate-500 mb-1">
            School
          </label>
          <select
            id="filter-faculty"
            value={filters.faculty}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                faculty: e.target.value as Faculty | 'All',
              })
            }
            className="w-full bg-[#F3F4F6] border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:border-[#0B6EFD]"
          >
            <option value="All">All Schools</option>
            {FACULTIES.map((fac) => (
              <option key={fac} value={fac}>
                {fac}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-year" className="block text-xs font-medium text-slate-500 mb-1">
            Examination Year
          </label>
          <select
            id="filter-year"
            value={filters.year}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                year: e.target.value === 'All' ? 'All' : Number(e.target.value),
              })
            }
            className="w-full bg-[#F3F4F6] border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-800 tabular-nums focus:bg-white focus:outline-none focus:border-[#0B6EFD]"
          >
            <option value="All">All Years (2020–2026)</option>
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-semester" className="block text-xs font-medium text-slate-500 mb-1">
            Term / Semester
          </label>
          <select
            id="filter-semester"
            value={filters.semester}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                semester: e.target.value as Semester | 'All',
              })
            }
            className="w-full bg-[#F3F4F6] border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:border-[#0B6EFD]"
          >
            <option value="All">All Terms</option>
            {SEMESTERS.map((sem) => (
              <option key={sem} value={sem}>
                {sem}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-exam-type" className="block text-xs font-medium text-slate-500 mb-1">
            Examination Type
          </label>
          <select
            id="filter-exam-type"
            value={filters.examType}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                examType: e.target.value as ExamType | 'All',
              })
            }
            className="w-full bg-[#F3F4F6] border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:border-[#0B6EFD]"
          >
            <option value="All">All Exam Types</option>
            {EXAM_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadError && (
        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900">
          Live database sync notice: {loadError} Showing core archival holdings.
        </div>
      )}

      {loading ? (
        <div className="divide-y divide-slate-200 mt-2">
          {[1, 2, 3, 4].map((skeleton) => (
            <div key={skeleton} className="py-5 animate-pulse">
              <div className="h-3 w-48 bg-slate-200 rounded mb-3" />
              <div className="h-5 w-2/3 bg-slate-200 rounded mb-2" />
              <div className="h-3 w-1/2 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : papers.length === 0 ? (
        <div className="py-14 text-center">
          <FileSearch className="w-9 h-9 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display text-xl font-semibold text-slate-900">
            No matching past papers found
          </h3>
          <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
            Try searching by a unit code (such as COMP 225, PHYS 222, AGRI 302), unit title, year,
            or clear active filters.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B6EFD] rounded-md hover:bg-[#0958CC] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Show All Archived Papers
          </button>
        </div>
      ) : (
        <>
          <div className="md:hidden divide-y divide-slate-200">
            {papers.map((paper) => {
              const isBookmarked = bookmarkedIds.has(paper.id);
              const snippet = extractQuestionSnippet(paper, filters.query);

              return (
                <article key={paper.id} className="py-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#9B7E32]">
                      {paper.courseCode}
                    </span>
                    <span className="text-slate-500 tabular-nums">
                      {paper.academicYear} · {paper.semester}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenPaper(paper)}
                    className="block text-left text-base font-semibold text-slate-900 hover:text-[#0B6EFD] transition-colors cursor-pointer"
                  >
                    {paper.courseTitle}
                  </button>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                    <span>{paper.faculty}</span>
                    {paper.pageImages.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#9B7E32]">
                          <ImageIcon className="w-3 h-3" />
                          {paper.pageImages.length}{' '}
                          {paper.pageImages.length === 1 ? 'scanned page' : 'scanned pages'}
                        </span>
                      </>
                    )}
                    {paper.hasSolutions && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-emerald-700">Examiner Notes</span>
                      </>
                    )}
                    {paper.visibility === 'archived' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-amber-800">Archived (Maintenance)</span>
                      </>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{snippet}</p>

                  <div className="grid grid-cols-[1fr_auto_auto] gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenPaper(paper)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-[#0B6EFD] rounded-md hover:bg-[#0958CC] transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {paper.pageImages.length > 0 ? 'View Scanned Paper' : 'Read Paper'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(paper)}
                      aria-pressed={isBookmarked}
                      aria-label={isBookmarked ? 'Saved in study folder' : 'Save paper'}
                      className={`min-w-10 min-h-10 inline-flex items-center justify-center rounded-md border transition-colors cursor-pointer ${
                        isBookmarked
                          ? 'bg-[#6B2D24] text-white border-[#6B2D24]'
                          : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDownloadPaper(paper)}
                      aria-label={`Download ${paper.courseCode}`}
                      className="min-w-10 min-h-10 inline-flex items-center justify-center text-slate-600 bg-white border border-slate-300 rounded-md hover:border-slate-400 hover:text-slate-900 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-3.5 pr-4">Unit Name &amp; Preview</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Unit Code</th>
                <th className="py-3.5 px-4 whitespace-nowrap hidden md:table-cell">Sitting</th>
                <th className="py-3.5 pl-4 text-right whitespace-nowrap">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {papers.map((paper) => {
                const isBookmarked = bookmarkedIds.has(paper.id);
                const snippet = extractQuestionSnippet(paper, filters.query);

                return (
                  <tr
                    key={paper.id}
                    className="hover:bg-[#F3F4F6]/80 transition-colors align-top"
                  >
                    <td className="py-4 pr-4">
                      <button
                        type="button"
                        onClick={() => onOpenPaper(paper)}
                        className="text-left font-medium text-slate-900 hover:text-[#0B6EFD] transition-colors cursor-pointer"
                      >
                        {paper.courseTitle}
                      </button>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-1">
                        <span>{paper.faculty}</span>
                        {paper.pageImages.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-medium text-[#9B7E32]">
                              <ImageIcon className="w-3 h-3" />
                              {paper.pageImages.length}{' '}
                              {paper.pageImages.length === 1 ? 'scanned page' : 'scanned pages'}
                            </span>
                          </>
                        )}
                        {paper.hasSolutions && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-emerald-700">Examiner Notes</span>
                          </>
                        )}
                        {paper.visibility === 'archived' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-amber-800">
                              Archived (Maintenance)
                            </span>
                          </>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-1 mt-1.5 max-w-2xl">
                        {snippet}
                      </p>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold text-slate-800">
                        {paper.courseCode}
                      </span>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap hidden md:table-cell text-xs text-slate-600 tabular-nums">
                      <div>{paper.academicYear}</div>
                      <div className="text-slate-400">{paper.semester}</div>
                    </td>

                    <td className="py-4 pl-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenPaper(paper)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B6EFD] rounded hover:bg-[#0958CC] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          {paper.pageImages.length > 0 ? 'View Scan' : 'Read'}
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleBookmark(paper)}
                          aria-pressed={isBookmarked}
                          aria-label={isBookmarked ? 'Saved in study folder' : 'Save paper'}
                          className={`p-1.5 rounded border transition-colors cursor-pointer ${
                            isBookmarked
                              ? 'bg-[#6B2D24] text-white border-[#6B2D24]'
                              : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDownloadPaper(paper)}
                          aria-label={`Download ${paper.courseCode}`}
                          className="p-1.5 text-slate-600 bg-white border border-slate-300 rounded hover:border-slate-400 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}
    </section>
  );
}
