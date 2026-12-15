import { useEffect } from 'react';
import { BookOpen, Bookmark, Trash2, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { BookmarkRecord, PastPaper } from '../types/library';

interface StudyFolderDrawerProps {
  open: boolean;
  user: User | null;
  bookmarks: BookmarkRecord[];
  allPapers: PastPaper[];
  onClose: () => void;
  onOpenPaper: (paper: PastPaper) => void;
  onRemoveBookmark: (paperId: string) => void;
  onSignIn: () => void;
}

export function StudyFolderDrawer({
  open,
  user,
  bookmarks,
  allPapers,
  onClose,
  onOpenPaper,
  onRemoveBookmark,
  onSignIn,
}: StudyFolderDrawerProps) {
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
      className="no-print fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Student Study Folder"
    >
      <div className="w-full max-w-lg bg-[#E5E7EB] border-l border-slate-300 h-full flex flex-col">
        <div className="px-6 py-5 bg-white border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#9B7E32]">
              Personal Revision Shelf
            </p>
            <h2 className="font-display text-xl font-semibold text-slate-900 mt-0.5">
              Student Study Folder
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close study folder"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!user ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center space-y-4">
              <Bookmark className="w-8 h-8 text-[#9B7E32] mx-auto" />
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Sign in to sync your saved past papers
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Searching and reading papers is always open without login. Sign in with Google to
                save papers and attach personal revision notes across devices.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#0B6EFD] rounded-md hover:bg-[#0958CC] transition-colors cursor-pointer"
              >
                Sign In with Google
              </button>
            </div>
          ) : bookmarks.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center space-y-3">
              <Bookmark className="w-8 h-8 text-[#9B7E32] mx-auto" />
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Your study folder is empty
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Click the bookmark icon on any past paper in the repository to keep it handy for
                exam preparation.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 tabular-nums">
                {bookmarks.length} saved {bookmarks.length === 1 ? 'paper' : 'papers'}
              </p>
              {bookmarks.map((bm) => {
                const matchedPaper = allPapers.find((p) => p.id === bm.paperId);
                return (
                  <div
                    key={bm.paperId}
                    className="bg-white border border-slate-200 rounded-lg p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-mono text-[#9B7E32] font-semibold">
                          {bm.courseCode} · {bm.academicYear}
                        </p>
                        <h4 className="font-display text-base font-semibold text-slate-900 mt-0.5">
                          {bm.courseTitle}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {bm.faculty} · {bm.examType}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveBookmark(bm.paperId)}
                        aria-label={`Remove ${bm.courseCode} from study folder`}
                        className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {bm.personalNote && (
                      <p className="text-xs text-slate-700 bg-[#F3F4F6] border border-slate-200 rounded p-2.5 leading-relaxed">
                        {bm.personalNote}
                      </p>
                    )}

                    {matchedPaper && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenPaper(matchedPaper);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B6EFD] hover:underline underline-offset-4 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Open Examination Paper
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
