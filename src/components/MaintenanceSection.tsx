import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Archive,
  Camera,
  CheckCircle2,
  Database,
  Eye,
  FileUp,
  Loader2,
  Lock,
  Plus,
  ScanText,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  extractPaperFromPicture,
  uploadPastPaperPicture,
} from '../services/paperUploadService';
import {
  ARCHIVE_YEARS,
  BLUEPRINT_LIMITS,
  CURRENT_ARCHIVE_YEAR,
  EXAM_TYPES,
  FACULTIES,
  SEMESTERS,
  type ExamType,
  type Faculty,
  type PaperVisibility,
  type PastPaper,
  type PastPaperInput,
  type Semester,
} from '../types/library';

interface MaintenanceSectionProps {
  user: User | null;
  isAdmin: boolean;
  firestorePapers: PastPaper[];
  onSignIn: () => void;
  onSavePaper: (input: PastPaperInput, existingId?: string) => Promise<void>;
  onToggleVisibility: (paperId: string, nextVisibility: PaperVisibility) => Promise<void>;
  onDeletePaper: (paperId: string) => Promise<void>;
  onSeedArchive: () => Promise<number>;
}

const EMPTY_FORM: PastPaperInput = {
  courseCode: '',
  courseTitle: '',
  faculty: FACULTIES[0],
  department: '',
  academicYear: `${CURRENT_ARCHIVE_YEAR - 1}/${CURRENT_ARCHIVE_YEAR}`,
  year: CURRENT_ARCHIVE_YEAR,
  semester: 'Semester 1',
  examType: 'Main Examination',
  lecturer: 'Departmental Archive',
  durationMinutes: 180,
  totalMarks: 70,
  instructions:
    'Answer Question 1 (Compulsory, 30 marks) and ANY TWO questions from Section B (20 marks each).',
  questionsText: '',
  markingNotes: '',
  hasSolutions: false,
  visibility: 'public',
  pageImages: [],
};

export function MaintenanceSection({
  user,
  isAdmin,
  firestorePapers,
  onSignIn,
  onSavePaper,
  onToggleVisibility,
  onDeletePaper,
  onSeedArchive,
}: MaintenanceSectionProps) {
  const [form, setForm] = useState<PastPaperInput>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [uploadingPic, setUploadingPic] = useState(false);
  const [extractingPicUrl, setExtractingPicUrl] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handlePictureUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0 || !user) return;

    const remainingSlots = BLUEPRINT_LIMITS.maxPageImages - form.pageImages.length;
    if (remainingSlots <= 0) {
      setFeedback({
        type: 'err',
        text: `Maximum ${BLUEPRINT_LIMITS.maxPageImages} page pictures allowed per past paper.`,
      });
      return;
    }

    setFeedback(null);
    setUploadingPic(true);
    try {
      const selected = files.slice(0, remainingSlots);
      const uploadedUrls: string[] = [];
      for (const file of selected) {
        const url = await uploadPastPaperPicture(user, file);
        uploadedUrls.push(url);
      }

      setForm((prev) => ({
        ...prev,
        pageImages: [...prev.pageImages, ...uploadedUrls].slice(0, BLUEPRINT_LIMITS.maxPageImages),
      }));

      setFeedback({
        type: 'ok',
        text: `Uploaded ${uploadedUrls.length} past paper ${
          uploadedUrls.length === 1 ? 'picture' : 'pictures'
        }. Click "Read Text from Picture" to auto-fill questions or publish directly.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to upload past paper picture.',
      });
    } finally {
      setUploadingPic(false);
    }
  };

  const handleExtractFromPicture = async (imageUrl: string) => {
    if (!user) return;
    setFeedback(null);
    setExtractingPicUrl(imageUrl);
    try {
      const extracted = await extractPaperFromPicture(user, imageUrl);
      setForm((prev) => {
        const nextFaculty =
          extracted.faculty && FACULTIES.includes(extracted.faculty)
            ? extracted.faculty
            : prev.faculty;
        const nextSemester =
          extracted.semester && SEMESTERS.includes(extracted.semester)
            ? extracted.semester
            : prev.semester;
        const nextExamType =
          extracted.examType && EXAM_TYPES.includes(extracted.examType)
            ? extracted.examType
            : prev.examType;
        const nextYear =
          typeof extracted.year === 'number' &&
          extracted.year >= BLUEPRINT_LIMITS.year.min &&
          extracted.year <= BLUEPRINT_LIMITS.year.max
            ? extracted.year
            : prev.year;
        const combinedQuestions = prev.questionsText.trim()
          ? `${prev.questionsText.trim()}\n\n${(extracted.questionsText || '').trim()}`
          : (extracted.questionsText || '').trim();

        return {
          ...prev,
          courseCode:
            prev.courseCode || (extracted.courseCode ? extracted.courseCode.toUpperCase() : ''),
          courseTitle: prev.courseTitle || extracted.courseTitle || '',
          faculty: nextFaculty,
          department: prev.department || extracted.department || '',
          year: nextYear,
          academicYear:
            prev.academicYear && prev.courseCode
              ? prev.academicYear
              : extracted.academicYear || `${nextYear - 1}/${nextYear}`,
          semester: nextSemester,
          examType: nextExamType,
          durationMinutes:
            extracted.durationMinutes &&
            extracted.durationMinutes >= BLUEPRINT_LIMITS.durationMinutes.min &&
            extracted.durationMinutes <= BLUEPRINT_LIMITS.durationMinutes.max
              ? extracted.durationMinutes
              : prev.durationMinutes,
          totalMarks:
            extracted.totalMarks &&
            extracted.totalMarks >= BLUEPRINT_LIMITS.totalMarks.min &&
            extracted.totalMarks <= BLUEPRINT_LIMITS.totalMarks.max
              ? extracted.totalMarks
              : prev.totalMarks,
          instructions: extracted.instructions || prev.instructions,
          questionsText: combinedQuestions.slice(0, BLUEPRINT_LIMITS.questionsText.max),
        };
      });
      setFeedback({
        type: 'ok',
        text: 'Extracted examination details and questions from the uploaded picture. Review and publish.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to extract text from picture.',
      });
    } finally {
      setExtractingPicUrl(null);
    }
  };

  const handleRemovePicture = (imageUrl: string) => {
    setForm((prev) => ({
      ...prev,
      pageImages: prev.pageImages.filter((u) => u !== imageUrl),
    }));
  };

  const handleFileImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setForm((prev) => ({
        ...prev,
        questionsText: text.slice(0, BLUEPRINT_LIMITS.questionsText.max),
      }));
      setFeedback({
        type: 'ok',
        text: `Imported ${file.name} into the examination questions field.`,
      });
    } catch {
      setFeedback({ type: 'err', text: 'Could not read the selected text file.' });
    }
    e.target.value = '';
  };

  const handleYearChange = (selectedYear: number) => {
    setForm((prev) => ({
      ...prev,
      year: selectedYear,
      academicYear: `${selectedYear - 1}/${selectedYear}`,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      await onSavePaper(form, editingId);
      setFeedback({
        type: 'ok',
        text: editingId
          ? 'Past paper record updated in the University of Eldoret archive.'
          : 'Past paper and uploaded pictures published for student search.',
      });
      setForm(EMPTY_FORM);
      setEditingId(undefined);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to upload past paper.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (paper: PastPaper) => {
    setEditingId(paper.id);
    setForm({
      courseCode: paper.courseCode,
      courseTitle: paper.courseTitle,
      faculty: paper.faculty,
      department: paper.department,
      academicYear: paper.academicYear,
      year: paper.year,
      semester: paper.semester,
      examType: paper.examType,
      lecturer: paper.lecturer || 'Departmental Archive',
      durationMinutes: paper.durationMinutes,
      totalMarks: paper.totalMarks,
      instructions: paper.instructions,
      questionsText: paper.questionsText,
      markingNotes: paper.markingNotes,
      hasSolutions: paper.hasSolutions,
      visibility: paper.visibility,
      pageImages: paper.pageImages || [],
    });
    setFeedback(null);
    document.getElementById('maintenance-upload')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSeed = async () => {
    setFeedback(null);
    setSeeding(true);
    try {
      const count = await onSeedArchive();
      setFeedback({
        type: 'ok',
        text: `Published ${count} University of Eldoret archive papers (2020–2026) to Firestore.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to sync starter papers.',
      });
    } finally {
      setSeeding(false);
    }
  };

  return (
    <section
      id="maintenance-upload"
      className="no-print bg-white border border-slate-200 rounded-lg overflow-hidden"
    >
      <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#9B7E32]">
            Library Maintenance · Past Papers Desk
          </p>
          <h2 className="font-display text-xl font-semibold text-slate-900 mt-0.5">
            Upload Past Papers &amp; Pictures (2020–{CURRENT_ARCHIVE_YEAR})
          </h2>
        </div>

        {user && isAdmin && firestorePapers.length === 0 && (
          <button
            type="button"
            onClick={handleSeed}
            disabled={seeding}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-[#F3F4F6] border border-slate-300 rounded-md hover:bg-slate-200 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Database className="w-3.5 h-3.5" />
            {seeding ? 'Syncing…' : 'Sync 8 Core Papers to Database'}
          </button>
        )}
      </div>

      {!user ? (
        <div className="p-8 sm:p-10 text-center max-w-xl mx-auto space-y-4">
          <Lock className="w-8 h-8 text-[#9B7E32] mx-auto" />
          <h3 className="font-display text-lg font-semibold text-slate-900">
            System Maintenance Sign-In Required
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            The person maintaining the system can sign in here to upload past paper pictures and
            publish examination papers from 2020 to {CURRENT_ARCHIVE_YEAR}.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0B6EFD] rounded-md hover:bg-[#0958CC] transition-colors cursor-pointer"
          >
            Sign In as System Maintenance
          </button>
        </div>
      ) : !isAdmin ? (
        <div className="p-8 sm:p-10 text-center max-w-xl mx-auto space-y-2.5">
          <Lock className="w-7 h-7 text-[#9B7E32] mx-auto" />
          <h3 className="font-display text-lg font-semibold text-slate-900">
            Maintenance Upload Area (Staff Only)
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Signed in as <span className="font-medium text-slate-900">{user.email}</span>. Only
            authorized Library Maintenance staff can upload or edit past examination papers here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="xl:col-span-7 p-4 sm:p-6 bg-white border-b xl:border-b-0 xl:border-r border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#9B7E32]">
                {editingId ? 'Edit Uploaded Past Paper' : 'New Past Paper Upload'}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(undefined);
                    setForm(EMPTY_FORM);
                  }}
                  className="text-xs font-medium text-[#0B6EFD] hover:underline cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            {feedback && (
              <div
                className={`p-3 rounded-md text-xs border flex items-start gap-2 ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {feedback.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                <span>{feedback.text}</span>
              </div>
            )}

            <div className="p-4 rounded-lg border border-dashed border-[#9B7E32]/60 bg-[#FAF7EE] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Upload Past Paper Pictures (JPG, PNG, WebP)
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Attach scanned pages ({form.pageImages.length}/{BLUEPRINT_LIMITS.maxPageImages})
                    so students can view and print the original exam sheet.
                  </p>
                </div>
                <label className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 text-xs font-semibold text-white bg-[#9B7E32] hover:bg-[#846928] rounded-md cursor-pointer transition-colors whitespace-nowrap shrink-0">
                  {uploadingPic ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Camera className="w-4 h-4" />
                  )}
                  {uploadingPic ? 'Uploading Picture…' : 'Upload Paper Picture'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploadingPic}
                    onChange={handlePictureUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              {form.pageImages.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {form.pageImages.map((imgUrl, idx) => (
                    <div
                      key={imgUrl}
                      className="bg-white border border-slate-200 rounded-md p-2 flex items-center gap-3"
                    >
                      <img
                        src={imgUrl}
                        alt={`Uploaded past paper page ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-14 h-16 object-cover rounded border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <p className="text-xs font-medium text-slate-800">
                          Page {idx + 1} Uploaded
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={extractingPicUrl === imgUrl}
                            onClick={() => handleExtractFromPicture(imgUrl)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-white bg-[#0B6EFD] hover:bg-[#0958CC] rounded cursor-pointer disabled:opacity-60"
                          >
                            {extractingPicUrl === imgUrl ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <ScanText className="w-3 h-3" />
                            )}
                            {extractingPicUrl === imgUrl
                              ? 'Reading…'
                              : 'Read Text from Picture'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemovePicture(imgUrl)}
                            aria-label={`Remove page ${idx + 1}`}
                            className="p-1 text-slate-400 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Course Code
                </label>
                <input
                  required
                  type="text"
                  value={form.courseCode}
                  maxLength={BLUEPRINT_LIMITS.courseCode.max}
                  onChange={(e) =>
                    setForm({ ...form, courseCode: e.target.value.toUpperCase() })
                  }
                  placeholder="COMP 225"
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm font-mono uppercase focus:outline-none focus:border-[#0B6EFD]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Course Title
                </label>
                <input
                  required
                  type="text"
                  value={form.courseTitle}
                  maxLength={BLUEPRINT_LIMITS.courseTitle.max}
                  onChange={(e) => setForm({ ...form, courseTitle: e.target.value })}
                  placeholder="Data Structure and Algorithms"
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm focus:outline-none focus:border-[#0B6EFD]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  UoE School
                </label>
                <select
                  value={form.faculty}
                  onChange={(e) => setForm({ ...form, faculty: e.target.value as Faculty })}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm focus:outline-none focus:border-[#0B6EFD]"
                >
                  {FACULTIES.map((fac) => (
                    <option key={fac} value={fac}>
                      {fac}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Department
                </label>
                <input
                  required
                  type="text"
                  value={form.department}
                  maxLength={BLUEPRINT_LIMITS.department.max}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  placeholder="Department of Mathematics & Computer Science"
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm focus:outline-none focus:border-[#0B6EFD]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Exam Year
                </label>
                <select
                  value={form.year}
                  onChange={(e) => handleYearChange(Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm font-mono tabular-nums focus:outline-none focus:border-[#0B6EFD]"
                >
                  {ARCHIVE_YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Academic Year
                </label>
                <input
                  required
                  type="text"
                  value={form.academicYear}
                  maxLength={BLUEPRINT_LIMITS.academicYear.max}
                  onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                  placeholder="2025/2026"
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm font-mono tabular-nums focus:outline-none focus:border-[#0B6EFD]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Semester</label>
                <select
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: e.target.value as Semester })}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm focus:outline-none focus:border-[#0B6EFD]"
                >
                  {SEMESTERS.map((sem) => (
                    <option key={sem} value={sem}>
                      {sem}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Sitting Type
                </label>
                <select
                  value={form.examType}
                  onChange={(e) => setForm({ ...form, examType: e.target.value as ExamType })}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm focus:outline-none focus:border-[#0B6EFD]"
                >
                  {EXAM_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Duration (min)
                </label>
                <input
                  required
                  type="number"
                  min={BLUEPRINT_LIMITS.durationMinutes.min}
                  max={BLUEPRINT_LIMITS.durationMinutes.max}
                  value={form.durationMinutes}
                  onChange={(e) =>
                    setForm({ ...form, durationMinutes: Number(e.target.value) })
                  }
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm font-mono tabular-nums focus:outline-none focus:border-[#0B6EFD]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Total Marks
                </label>
                <input
                  required
                  type="number"
                  min={BLUEPRINT_LIMITS.totalMarks.min}
                  max={BLUEPRINT_LIMITS.totalMarks.max}
                  value={form.totalMarks}
                  onChange={(e) => setForm({ ...form, totalMarks: Number(e.target.value) })}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm font-mono tabular-nums focus:outline-none focus:border-[#0B6EFD]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Candidate Instructions
              </label>
              <textarea
                required
                rows={2}
                value={form.instructions}
                maxLength={BLUEPRINT_LIMITS.instructions.max}
                onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm focus:outline-none focus:border-[#0B6EFD]"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <label className="block text-xs font-medium text-slate-600">
                  Examination Questions (Searchable Text)
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B6EFD] hover:underline cursor-pointer">
                  <FileUp className="w-3.5 h-3.5" />
                  Import .txt / .md
                  <input
                    type="file"
                    accept=".txt,.md,text/plain"
                    onChange={handleFileImport}
                    className="sr-only"
                  />
                </label>
              </div>
              <textarea
                required
                rows={5}
                value={form.questionsText}
                maxLength={BLUEPRINT_LIMITS.questionsText.max}
                onChange={(e) => setForm({ ...form, questionsText: e.target.value })}
                placeholder="Auto-filled from picture or paste examination questions (minimum 20 characters)..."
                className="w-full bg-white border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm focus:outline-none focus:border-[#0B6EFD]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Examiner Marking Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={form.markingNotes}
                maxLength={BLUEPRINT_LIMITS.markingNotes.max}
                onChange={(e) =>
                  setForm({
                    ...form,
                    markingNotes: e.target.value,
                    hasSolutions: e.target.value.trim().length > 0,
                  })
                }
                placeholder="Key solution hints or rubric criteria..."
                className="w-full bg-white border border-slate-300 rounded-md px-3 py-2.5 sm:py-2 text-base sm:text-sm focus:outline-none focus:border-[#0B6EFD]"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pt-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                <span>Visibility:</span>
                <select
                  value={form.visibility}
                  onChange={(e) =>
                    setForm({ ...form, visibility: e.target.value as PaperVisibility })
                  }
                  className="bg-white border border-slate-300 rounded px-2.5 py-2 sm:py-1 text-base sm:text-xs"
                >
                  <option value="public">Public (Searchable by Students)</option>
                  <option value="archived">Archived (Maintenance Only)</option>
                </select>
              </label>

              <button
                type="submit"
                disabled={submitting || uploadingPic}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 text-xs font-semibold text-white bg-[#0B6EFD] rounded-md hover:bg-[#0958CC] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {submitting
                  ? 'Publishing…'
                  : editingId
                    ? 'Save Changes'
                    : 'Publish Past Paper'}
              </button>
            </div>
          </form>

          <div className="xl:col-span-5 p-4 sm:p-6 bg-[#F3F4F6] space-y-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Uploaded Database Papers
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {firestorePapers.length} uploaded{' '}
                {firestorePapers.length === 1 ? 'paper' : 'papers'} in live Firestore
              </p>
            </div>

            {firestorePapers.length === 0 ? (
              <div className="p-6 bg-white border border-slate-200 rounded-lg text-xs text-slate-600 leading-relaxed">
                No papers uploaded to Firestore yet. Upload a past paper picture or sync the starter
                papers above.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
                {firestorePapers.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 bg-white border border-slate-200 rounded-lg space-y-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-semibold text-[#9B7E32]">
                        {p.courseCode} · {p.year} ({p.academicYear})
                      </p>
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {p.courseTitle}
                      </p>
                      <p className="text-xs text-slate-500">
                        {p.visibility === 'public' ? 'Public' : 'Archived'} · {p.semester}
                        {p.pageImages.length > 0
                          ? ` · ${p.pageImages.length} scanned ${p.pageImages.length === 1 ? 'page' : 'pages'}`
                          : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(p)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleVisibility(
                            p.id,
                            p.visibility === 'public' ? 'archived' : 'public'
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                      >
                        {p.visibility === 'public' ? (
                          <>
                            <Archive className="w-3 h-3" />
                            Archive
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" />
                            Publish
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePaper(p.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
