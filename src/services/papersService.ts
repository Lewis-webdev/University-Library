import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  OperationType,
  ROOT_ADMIN_EMAIL,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import { SEED_FIRESTORE_PAPERS } from '../data/universityArchive';
import {
  ACADEMIC_YEAR_REGEX,
  BLUEPRINT_LIMITS,
  COURSE_CODE_REGEX,
  VALID_ID_REGEX,
  type BookmarkRecord,
  type PaperVisibility,
  type PastPaper,
  type PastPaperInput,
} from '../types/library';

const PAST_PAPERS_COLLECTION = 'pastPapers';

function timestampToIso(ts: unknown): string | undefined {
  if (ts && typeof ts === 'object' && 'toDate' in ts && typeof (ts as Timestamp).toDate === 'function') {
    return (ts as Timestamp).toDate().toISOString();
  }
  return undefined;
}

export function sanitizePaperId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_\-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
  return cleaned || `paper-${Date.now()}`;
}

export function validatePastPaperInput(input: PastPaperInput): string | null {
  const code = input.courseCode.trim().toUpperCase();
  if (
    code.length < BLUEPRINT_LIMITS.courseCode.min ||
    code.length > BLUEPRINT_LIMITS.courseCode.max ||
    !COURSE_CODE_REGEX.test(code)
  ) {
    return 'Course code must be 2–24 characters using uppercase letters, numbers, spaces, or hyphens (e.g. CSC 301).';
  }
  const title = input.courseTitle.trim();
  if (title.length < BLUEPRINT_LIMITS.courseTitle.min || title.length > BLUEPRINT_LIMITS.courseTitle.max) {
    return 'Course title must be between 3 and 160 characters.';
  }
  const dept = input.department.trim();
  if (dept.length < BLUEPRINT_LIMITS.department.min || dept.length > BLUEPRINT_LIMITS.department.max) {
    return 'Department must be between 2 and 120 characters.';
  }
  const acad = input.academicYear.trim();
  if (
    acad.length < BLUEPRINT_LIMITS.academicYear.min ||
    acad.length > BLUEPRINT_LIMITS.academicYear.max ||
    !ACADEMIC_YEAR_REGEX.test(acad)
  ) {
    return 'Academic year must match YYYY or YYYY/YYYY (e.g. 2024/2025).';
  }
  if (
    !Number.isInteger(input.year) ||
    input.year < BLUEPRINT_LIMITS.year.min ||
    input.year > BLUEPRINT_LIMITS.year.max
  ) {
    return 'Calendar year must be an integer from 2020 to the current/upcoming academic year (2020–2030).';
  }
  const lecturer = (input.lecturer || 'Departmental Archive').trim();
  if (lecturer.length > BLUEPRINT_LIMITS.lecturer.max) {
    return 'Lecturer label cannot exceed 120 characters.';
  }
  if (
    !Number.isInteger(input.durationMinutes) ||
    input.durationMinutes < BLUEPRINT_LIMITS.durationMinutes.min ||
    input.durationMinutes > BLUEPRINT_LIMITS.durationMinutes.max
  ) {
    return 'Duration must be between 30 and 300 minutes.';
  }
  if (
    !Number.isInteger(input.totalMarks) ||
    input.totalMarks < BLUEPRINT_LIMITS.totalMarks.min ||
    input.totalMarks > BLUEPRINT_LIMITS.totalMarks.max
  ) {
    return 'Total marks must be between 10 and 500.';
  }
  const instructions = input.instructions.trim();
  if (
    instructions.length < BLUEPRINT_LIMITS.instructions.min ||
    instructions.length > BLUEPRINT_LIMITS.instructions.max
  ) {
    return 'Candidate instructions must be between 5 and 1,500 characters.';
  }
  const questions = input.questionsText.trim();
  if (
    questions.length < BLUEPRINT_LIMITS.questionsText.min ||
    questions.length > BLUEPRINT_LIMITS.questionsText.max
  ) {
    return 'Examination questions text must be between 20 and 25,000 characters.';
  }
  if (input.markingNotes.trim().length > BLUEPRINT_LIMITS.markingNotes.max) {
    return 'Examiner marking notes cannot exceed 6,000 characters.';
  }
  return null;
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === ROOT_ADMIN_EMAIL) return true;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export async function fetchFirestorePapers(includeArchived: boolean): Promise<PastPaper[]> {
  try {
    const q = includeArchived
      ? query(collection(db, PAST_PAPERS_COLLECTION), limit(100))
      : query(
          collection(db, PAST_PAPERS_COLLECTION),
          where('visibility', '==', 'public'),
          limit(100)
        );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        courseCode: String(data.courseCode ?? ''),
        courseTitle: String(data.courseTitle ?? ''),
        faculty: data.faculty,
        department: String(data.department ?? ''),
        academicYear: String(data.academicYear ?? ''),
        year: Number(data.year ?? 2026),
        semester: data.semester,
        examType: data.examType,
        lecturer: String(data.lecturer ?? ''),
        durationMinutes: Number(data.durationMinutes ?? 180),
        totalMarks: Number(data.totalMarks ?? 70),
        instructions: String(data.instructions ?? ''),
        questionsText: String(data.questionsText ?? ''),
        markingNotes: String(data.markingNotes ?? ''),
        hasSolutions: Boolean(data.hasSolutions),
        visibility: (data.visibility as PaperVisibility) ?? 'public',
        pageImages: Array.isArray(data.pageImages)
          ? data.pageImages
              .filter((u): u is string => typeof u === 'string' && u.length > 0)
              .slice(0, BLUEPRINT_LIMITS.maxPageImages)
          : [],
        uploadedByUid: String(data.uploadedByUid ?? ''),
        uploadedByName: String(data.uploadedByName ?? 'UoE Library Maintenance'),
        source: 'firestore' as const,
        createdAtIso: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PAST_PAPERS_COLLECTION);
  }
}

export async function createOrUpdateFirestorePaper(
  input: PastPaperInput,
  user: User,
  existingId?: string
): Promise<string> {
  const validationError = validatePastPaperInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const normalizedCourseCode = input.courseCode.trim().toUpperCase().slice(0, BLUEPRINT_LIMITS.courseCode.max);
  const paperId =
    existingId && VALID_ID_REGEX.test(existingId)
      ? existingId
      : sanitizePaperId(`${normalizedCourseCode}-${input.year}-${input.semester}-${Date.now().toString(36)}`);

  const docRef = doc(db, PAST_PAPERS_COLLECTION, paperId);
  const path = `${PAST_PAPERS_COLLECTION}/${paperId}`;

  const cleanMarkingNotes = input.markingNotes.trim().slice(0, BLUEPRINT_LIMITS.markingNotes.max);
  const cleanPageImages = (input.pageImages || [])
    .map((u) => u.trim())
    .filter((u) => u.length > 0 && u.length <= 256)
    .slice(0, BLUEPRINT_LIMITS.maxPageImages);

  const sharedPayload = {
    courseCode: normalizedCourseCode,
    courseTitle: input.courseTitle.trim().slice(0, BLUEPRINT_LIMITS.courseTitle.max),
    faculty: input.faculty,
    department: input.department.trim().slice(0, BLUEPRINT_LIMITS.department.max),
    academicYear: input.academicYear.trim().slice(0, BLUEPRINT_LIMITS.academicYear.max),
    year: Math.trunc(input.year),
    semester: input.semester,
    examType: input.examType,
    lecturer: (input.lecturer.trim() || 'Departmental Archive').slice(0, BLUEPRINT_LIMITS.lecturer.max),
    durationMinutes: Math.trunc(input.durationMinutes),
    totalMarks: Math.trunc(input.totalMarks),
    instructions: input.instructions.trim().slice(0, BLUEPRINT_LIMITS.instructions.max),
    questionsText: input.questionsText.trim().slice(0, BLUEPRINT_LIMITS.questionsText.max),
    markingNotes: cleanMarkingNotes,
    hasSolutions: Boolean(input.hasSolutions && cleanMarkingNotes.length > 0),
    visibility: input.visibility,
    pageImages: cleanPageImages,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(docRef, sharedPayload);
    } else {
      await setDoc(docRef, {
        ...sharedPayload,
        uploadedByUid: user.uid,
        uploadedByName: (user.displayName || user.email || 'UoE Library Maintenance').slice(0, 120),
        createdAt: serverTimestamp(),
      });
    }
    return paperId;
  } catch (error) {
    handleFirestoreError(
      error,
      existingId ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function toggleFirestorePaperVisibility(
  paperId: string,
  visibility: PaperVisibility
): Promise<void> {
  const path = `${PAST_PAPERS_COLLECTION}/${paperId}`;
  try {
    await updateDoc(doc(db, PAST_PAPERS_COLLECTION, paperId), {
      visibility,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirestorePaper(paperId: string): Promise<void> {
  const path = `${PAST_PAPERS_COLLECTION}/${paperId}`;
  try {
    await deleteDoc(doc(db, PAST_PAPERS_COLLECTION, paperId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedArchiveToFirestore(user: User): Promise<number> {
  const batch = writeBatch(db);
  let count = 0;
  try {
    for (const paper of SEED_FIRESTORE_PAPERS) {
      const ref = doc(db, PAST_PAPERS_COLLECTION, paper.id);
      batch.set(ref, {
        courseCode: paper.courseCode,
        courseTitle: paper.courseTitle,
        faculty: paper.faculty,
        department: paper.department,
        academicYear: paper.academicYear,
        year: paper.year,
        semester: paper.semester,
        examType: paper.examType,
        lecturer: paper.lecturer,
        durationMinutes: paper.durationMinutes,
        totalMarks: paper.totalMarks,
        instructions: paper.instructions,
        questionsText: paper.questionsText,
        markingNotes: paper.markingNotes,
        hasSolutions: paper.hasSolutions,
        visibility: 'public',
        pageImages: paper.pageImages,
        uploadedByUid: user.uid,
        uploadedByName: (user.displayName || user.email || 'UoE Library Maintenance').slice(0, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      count += 1;
    }
    await batch.commit();
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PAST_PAPERS_COLLECTION);
  }
}

export async function fetchUserBookmarks(uid: string): Promise<BookmarkRecord[]> {
  const path = `users/${uid}/bookmarks`;
  try {
    const q = query(
      collection(db, 'users', uid, 'bookmarks'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        ownerId: String(d.ownerId ?? uid),
        paperId: String(d.paperId ?? docSnap.id),
        courseCode: String(d.courseCode ?? ''),
        courseTitle: String(d.courseTitle ?? ''),
        faculty: String(d.faculty ?? ''),
        academicYear: String(d.academicYear ?? ''),
        examType: String(d.examType ?? ''),
        personalNote: String(d.personalNote ?? ''),
        updatedAtIso: timestampToIso(d.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserBookmark(
  uid: string,
  paper: PastPaper,
  personalNote = ''
): Promise<void> {
  const safePaperId = VALID_ID_REGEX.test(paper.id) ? paper.id : sanitizePaperId(paper.id);
  const path = `users/${uid}/bookmarks/${safePaperId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'bookmarks', safePaperId), {
      ownerId: uid,
      paperId: safePaperId,
      courseCode: paper.courseCode.slice(0, 24),
      courseTitle: paper.courseTitle.slice(0, 160),
      faculty: paper.faculty.slice(0, 100),
      academicYear: paper.academicYear.slice(0, 16),
      examType: paper.examType.slice(0, 60),
      personalNote: personalNote.trim().slice(0, BLUEPRINT_LIMITS.personalNote.max),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserBookmarkNote(
  uid: string,
  paperId: string,
  personalNote: string
): Promise<void> {
  const path = `users/${uid}/bookmarks/${paperId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'bookmarks', paperId), {
      personalNote: personalNote.trim().slice(0, BLUEPRINT_LIMITS.personalNote.max),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeUserBookmark(uid: string, paperId: string): Promise<void> {
  const path = `users/${uid}/bookmarks/${paperId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bookmarks', paperId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
