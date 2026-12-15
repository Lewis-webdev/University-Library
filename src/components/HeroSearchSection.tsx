import type { RefObject } from 'react';
import { BookOpen, Camera, Search, X } from 'lucide-react';

interface HeroSearchSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onQuickSearch: (term: string) => void;
  onOpenMaintenance: () => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  totalPapers: number;
  facultyCount: number;
  yearsRange: string;
  solutionsCount: number;
}

const QUICK_SEARCH_EXAMPLES = [
  'COMP 225',
  'COMP 214',
  'PHYS 222',
  'AGRI 302',
  '2026',
];

export function HeroSearchSection({
  searchQuery,
  onSearchChange,
  onQuickSearch,
  onOpenMaintenance,
  searchInputRef,
  totalPapers,
  facultyCount,
  yearsRange,
  solutionsCount,
}: HeroSearchSectionProps) {
  return (
    <section id="top" className="no-print space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-lg p-4 sm:p-8 flex flex-col justify-between gap-5 sm:gap-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#9B7E32] mb-2">
              UoE Library Repository · Past Papers {yearsRange}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 leading-snug">
              Search University of Eldoret Past Papers
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              Search past examination papers uploaded by Library Maintenance from 2020 to the
              current year by unit code, unit name, school, year, or keywords inside the paper.
            </p>
          </div>

          <div className="space-y-3">
            <label htmlFor="library-paper-search" className="sr-only">
              Search University of Eldoret past examination papers
            </label>
            <div className="relative flex items-center bg-[#F3F4F6] border border-slate-300 rounded-lg focus-within:bg-white focus-within:border-[#0B6EFD] focus-within:ring-2 focus-within:ring-[#0B6EFD]/15 transition-all">
              <Search className="w-5 h-5 text-slate-400 ml-4 shrink-0" aria-hidden="true" />
              <input
                ref={searchInputRef}
                id="library-paper-search"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search unit code (e.g. COMP 225, PHYS 222), unit name, or topic..."
                className="w-full px-3 sm:px-3.5 py-3 sm:py-3.5 text-base text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="mr-2 p-2 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-200/70 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <span className="hidden sm:inline-flex items-center mr-3 px-2 py-1 text-xs font-mono text-slate-400 bg-white border border-slate-200 rounded">
                  /
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-slate-500">
              <span>Quick search:</span>
              {QUICK_SEARCH_EXAMPLES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => onQuickSearch(term)}
                  className="font-medium text-[#0B6EFD] hover:underline underline-offset-4 py-1 px-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-slate-500">Indexed Papers</p>
              <p className="mt-0.5 text-xl font-semibold font-mono tabular-nums text-slate-900">
                {totalPapers}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">UoE Schools</p>
              <p className="mt-0.5 text-xl font-semibold font-mono tabular-nums text-slate-900">
                {facultyCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Archive Years</p>
              <p className="mt-0.5 text-xl font-semibold font-mono tabular-nums text-slate-900">
                {yearsRange}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Examiner Notes</p>
              <p className="mt-0.5 text-xl font-semibold font-mono tabular-nums text-slate-900">
                {solutionsCount}
              </p>
            </div>
          </div>
        </div>

        <div className="xl:col-span-4 flex flex-col gap-4">
          <div className="bg-[#0B6EFD] text-white rounded-lg p-6 flex flex-col justify-between flex-1">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-blue-100">
                  Library Maintenance
                </p>
                <h2 className="font-display text-xl font-semibold mt-1 text-white">
                  Upload Past Paper Pictures
                </h2>
                <p className="text-xs text-blue-100 mt-2 leading-relaxed">
                  Maintenance staff can upload photos or scans of past papers (2020–2026) and
                  auto-extract searchable questions.
                </p>
              </div>
              <Camera className="w-7 h-7 text-blue-100 shrink-0" />
            </div>

            <div className="mt-5">
              <button
                type="button"
                onClick={onOpenMaintenance}
                className="px-4 py-2 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/40 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Go to Maintenance Upload
              </button>
            </div>
          </div>

          <div className="bg-[#2E339B] text-white rounded-lg p-6 flex items-start gap-4">
            <div className="p-2.5 rounded-md bg-white/15 shrink-0">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
                SEMESTER 1 2026/2027
              </p>
              <p className="text-sm font-semibold text-white mt-0.5">
                University of Eldoret Exam Archive
              </p>
              <p className="text-xs text-indigo-100 mt-1">
                Open student access to verified past papers, scanned pages, and printable PDF
                sheets.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
