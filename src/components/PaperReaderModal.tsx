import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Printer,
  Save,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { BLUEPRINT_LIMITS, type BookmarkRecord, type PastPaper } from '../types/library';
import { downloadPaperAsText, formatPaperCitation } from '../utils/paperSearch';

interface PaperReaderModalProps {
  paper: PastPaper | null;
  user: User | null;
  bookmark: BookmarkRecord | undefined;
  onClose: () => void;
  onToggleBookmark: (paper: PastPaper) => Promise<void>;
  onSavePersonalNote: (paperId: string, note: string) => Promise<void>;
  onRequireSignIn: () => void;
}

export function PaperReaderModal({
  paper,
  user,
  bookmark,
  onClose,
  onToggleBookmark,
  onSavePersonalNote,
  onRequireSignIn,
}: PaperReaderModalProps) {
  const [activeTab, setActiveTab] = useState<'questions' | 'scans' | 'notes'>('questions');
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);
  const [citationCopied, setCitationCopied] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);

  useEffect(() => {
    if (!paper) return;
    setActiveTab(paper.pageImages.length > 0 ? 'scans' : 'questions');
    setNoteDraft(bookmark?.personalNote ?? '');
    setNoteSavedFeedback(false);
    setCitationCopied(false);
    setZoomScale(1);
  }, [paper?.id, paper?.pageImages.length, bookmark?.personalNote]);

  useEffect(() => {
    if (!paper) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paper, onClose]);

  if (!paper) return null;

  const handleSaveNote = async () => {
    if (!user) {
      onRequireSignIn();
      return;
    }
    setSavingNote(true);
    try {
      await onSavePersonalNote(paper.id, noteDraft);
      setNoteSavedFeedback(true);
      setTimeout(() => setNoteSavedFeedback(false), 2000);
    } finally {
      setSavingNote(false);
    }
  };

  const handleCopyCitation = async () => {
    try {
      await navigator.clipboard.writeText(formatPaperCitation(paper));
      setCitationCopied(true);
      setTimeout(() => setCitationCopied(false), 2000);
    } catch {
      // Clipboard may be restricted
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-paper-title"
    >
      <div className="min-h-screen p-0 sm:py-4 sm:px-6 flex justify-center items-start">
        <div className="w-full max-w-6xl bg-[#E5E7EB] sm:border sm:border-slate-300 sm:rounded-lg overflow-hidden sm:my-2 min-h-screen sm:min-h-0">
          <div className="no-print sticky top-0 z-10 bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 sm:py-4 space-y-3 sm:space-y-0 sm:flex sm:items-center sm:justify-between gap-4">
            <div className="flex items-start justify-between gap-3 min-w-0">
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#9B7E32] font-semibold">
                  {paper.courseCode} · {paper.academicYear} · {paper.semester}
                </p>
                <h2
                  id="reader-paper-title"
                  className="font-display text-base sm:text-xl font-semibold text-slate-900 truncate"
                >
                  {paper.courseTitle}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close examination reader"
                className="sm:hidden min-w-10 min-h-10 inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:border-slate-400 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / Save PDF
              </button>

              <button
                type="button"
                onClick={() => downloadPaperAsText(paper)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:border-slate-400 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Download TXT
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(paper)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  bookmark
                    ? 'bg-[#6B2D24] text-white border-[#6B2D24]'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {bookmark ? 'Saved in Folder' : 'Save Paper'}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close examination reader"
                className="hidden sm:inline-flex p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-8 p-4 sm:p-10 bg-white border-b lg:border-b-0 lg:border-r border-slate-200">
              {(paper.pageImages.length > 0 || (paper.hasSolutions && paper.markingNotes)) && (
                <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
                    {paper.pageImages.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('scans')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          activeTab === 'scans'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        Scanned Pages ({paper.pageImages.length})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveTab('questions')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        activeTab === 'questions'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Transcribed Text
                    </button>
                    {paper.hasSolutions && paper.markingNotes && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('notes')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          activeTab === 'notes'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Examiner Notes
                      </button>
                    )}
                  </div>

                  {activeTab === 'scans' && paper.pageImages.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setZoomScale((z) => Math.max(0.75, z - 0.25))}
                        aria-label="Zoom out paper image"
                        className="p-1.5 border border-slate-300 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
                      >
                        <ZoomOut className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-mono tabular-nums text-slate-600 w-12 text-center">
                        {Math.round(zoomScale * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => setZoomScale((z) => Math.min(2, z + 0.25))}
                        aria-label="Zoom in paper image"
                        className="p-1.5 border border-slate-300 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="border-b border-slate-300 pb-6 mb-6 text-center space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#9B7E32]">
                  University of Eldoret · Office of the Registrar (Academic &amp; Examinations)
                </p>
                <p className="text-sm font-medium text-slate-700">{paper.faculty}</p>
                <h3 className="font-display text-2xl font-semibold text-slate-900 pt-2">
                  {paper.courseCode}: {paper.courseTitle}
                </h3>
                <p className="text-xs font-mono text-slate-600 tabular-nums pt-1">
                  {paper.examType} · {paper.academicYear} ({paper.semester}) · Time Allowed:{' '}
                  {paper.durationMinutes} Minutes · Total Marks: {paper.totalMarks}
                </p>
              </div>

              {activeTab === 'scans' && paper.pageImages.length > 0 ? (
                <div className="space-y-6">
                  {paper.pageImages.map((imgUrl, index) => (
                    <figure
                      key={imgUrl}
                      className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50"
                    >
                      <div className="print-expand overflow-auto max-h-[75vh] p-2">
                        <img
                          src={imgUrl}
                          alt={`${paper.courseCode} Past Paper Page ${index + 1}`}
                          referrerPolicy="no-referrer"
                          style={{ width: `${zoomScale * 100}%` }}
                          className="mx-auto rounded transition-all"
                        />
                      </div>
                      <figcaption className="px-4 py-2 bg-white border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
                        <span>
                          Page {index + 1} of {paper.pageImages.length} — Uploaded by UoE Maintenance
                        </span>
                        <a
                          href={imgUrl}
                          download={`${paper.courseCode.replace(/\s+/g, '_')}_page_${index + 1}`}
                          className="font-medium text-[#0B6EFD] hover:underline"
                        >
                          Save Image
                        </a>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : activeTab === 'questions' ? (
                <div className="space-y-6 max-w-prose">
                  <div className="p-4 bg-[#F3F4F6] border border-slate-200 rounded-md">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      Instructions to Candidates
                    </p>
                    <p className="text-sm text-slate-800 leading-relaxed">{paper.instructions}</p>
                  </div>

                  <div className="font-sans text-[15px] text-slate-900 leading-relaxed whitespace-pre-wrap">
                    {paper.questionsText}
                  </div>
                </div>
              ) : (
                <div className="space-y-4 max-w-prose">
                  <div className="p-5 bg-[#F3F4F6] border border-slate-200 rounded-md">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Examiner Guide &amp; Solution Key Summary
                    </p>
                    <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                      {paper.markingNotes}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <aside className="no-print lg:col-span-4 p-6 space-y-8 bg-[#E5E7EB]">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[#9B7E32] mb-3">
                  Archival Accession Record
                </h4>
                <dl className="divide-y divide-slate-200 border-t border-b border-slate-200 text-xs">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">Accession ID</dt>
                    <dd className="font-mono text-slate-900 text-right break-all">{paper.id}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">Department</dt>
                    <dd className="text-slate-900 text-right">{paper.department}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">Sitting</dt>
                    <dd className="text-slate-900 text-right">{paper.examType}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">Duration &amp; Marks</dt>
                    <dd className="font-mono tabular-nums text-slate-900 text-right">
                      {paper.durationMinutes} min / {paper.totalMarks} pts
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">Scanned Pictures</dt>
                    <dd className="font-mono tabular-nums text-slate-900 text-right">
                      {paper.pageImages.length} {paper.pageImages.length === 1 ? 'page' : 'pages'}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={handleCopyCitation}
                  className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:border-slate-400 transition-colors cursor-pointer"
                >
                  {citationCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      Citation Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Academic Citation
                    </>
                  )}
                </button>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-widest text-[#9B7E32]">
                    Personal Revision Notes
                  </h4>
                  <span className="text-[11px] font-mono tabular-nums text-slate-400">
                    {noteDraft.length}/{BLUEPRINT_LIMITS.personalNote.max}
                  </span>
                </div>

                {user ? (
                  <>
                    <textarea
                      value={noteDraft}
                      onChange={(e) =>
                        setNoteDraft(e.target.value.slice(0, BLUEPRINT_LIMITS.personalNote.max))
                      }
                      rows={5}
                      placeholder="Jot down formulas, tricky sub-questions, or topics to revisit..."
                      className="w-full bg-white border border-slate-300 rounded-md p-3 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B6EFD]"
                    />
                    <button
                      type="button"
                      onClick={handleSaveNote}
                      disabled={savingNote}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B6EFD] rounded-md hover:bg-[#0958CC] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {savingNote
                        ? 'Saving to Study Folder…'
                        : noteSavedFeedback
                          ? 'Saved to Study Folder'
                          : 'Save Paper & Note'}
                    </button>
                  </>
                ) : (
                  <div className="p-4 bg-white border border-slate-200 rounded-md space-y-3">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Sign in with your Google account to bookmark past papers and keep private
                      revision notes across sessions.
                    </p>
                    <button
                      type="button"
                      onClick={onRequireSignIn}
                      className="w-full px-3 py-2 text-xs font-semibold text-white bg-[#0B6EFD] rounded-md hover:bg-[#0958CC] transition-colors cursor-pointer"
                    >
                      Sign In with Google
                    </button>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
