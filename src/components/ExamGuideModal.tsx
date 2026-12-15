import { useEffect } from 'react';
import { X } from 'lucide-react';

interface ExamGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function ExamGuideModal({ open, onClose }: ExamGuideModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="University of Eldoret Examination Archive Guide"
    >
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#9B7E32]">
              UoE Library Help
            </p>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              How to Search &amp; Access Past Papers
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close exam guide"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm text-slate-700 leading-relaxed">
          <div>
            <h3 className="font-semibold text-slate-900 mb-1">1. Instant Search (2020–2026)</h3>
            <p>
              Type a University of Eldoret unit code with or without spaces (e.g.{' '}
              <span className="font-mono">COMP225</span> or <span className="font-mono">COMP 225</span>),
              a unit name, a school, an examination year (2020 to 2026), or any keyword
              inside the questions. Press{' '}
              <span className="font-mono px-1.5 py-0.5 border border-slate-300 rounded text-xs">/</span>{' '}
              anywhere to jump straight to the search bar.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 mb-1">2. View Scanned Pictures, Print PDF, or Download TXT</h3>
            <p>
              Open any past paper to view scanned exam sheet pictures with zoom controls, select{' '}
              <span className="font-medium text-slate-900">Print / Save PDF</span> for a clean
              University of Eldoret examination sheet, or download a plain-text copy for offline
              revision.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 mb-1">3. Library Maintenance Picture Uploads</h3>
            <p>
              Authorized staff under <span className="font-medium text-[#9B7E32]">Maintenance</span>{' '}
              can upload pictures of past papers (2020 to the current year), extract searchable
              questions directly from the photo, and publish them immediately for all students.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
