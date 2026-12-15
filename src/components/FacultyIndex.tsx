import { ArrowRight } from 'lucide-react';
import { FACULTIES, type Faculty, type PastPaper } from '../types/library';

interface FacultyIndexProps {
  papers: PastPaper[];
  selectedFaculty: Faculty | 'All';
  onSelectFaculty: (faculty: Faculty | 'All') => void;
}

export function FacultyIndex({
  papers,
  selectedFaculty,
  onSelectFaculty,
}: FacultyIndexProps) {
  return (
    <section id="faculties" className="no-print bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-slate-200">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#9B7E32]">
            University of Eldoret Schools
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select any academic school to filter past papers from 2020 to 2026.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 pt-5">
        <button
          type="button"
          onClick={() => {
            onSelectFaculty('All');
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className={`text-left p-4 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
            selectedFaculty === 'All'
              ? 'bg-[#FAF7EE] border-[#9B7E32] text-slate-900'
              : 'bg-[#F3F4F6] border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-white'
          }`}
        >
          <div className="min-w-0">
            <p className="text-xs font-mono text-[#9B7E32] font-semibold">ALL</p>
            <p className="text-sm font-semibold truncate mt-0.5">All UoE Schools</p>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {papers.length} {papers.length === 1 ? 'paper' : 'papers'}
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>

        {FACULTIES.map((faculty, idx) => {
          const count = papers.filter((p) => p.faculty === faculty).length;
          const active = selectedFaculty === faculty;
          return (
            <button
              key={faculty}
              type="button"
              onClick={() => {
                onSelectFaculty(faculty);
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`text-left p-4 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                active
                  ? 'bg-[#FAF7EE] border-[#9B7E32] text-slate-900'
                  : 'bg-[#F3F4F6] border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-white'
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#9B7E32] tabular-nums font-semibold">
                  {String(idx + 1).padStart(2, '0')}
                </p>
                <p className="text-sm font-semibold truncate mt-0.5">{faculty}</p>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {count} {count === 1 ? 'paper' : 'papers'}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
