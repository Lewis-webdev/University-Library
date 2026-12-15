export type Faculty =
  | 'School of Science'
  | 'School of Engineering'
  | 'School of Agriculture & Biotechnology'
  | 'School of Business & Management Sciences'
  | 'School of Education'
  | 'School of Environmental Studies'
  | 'School of Human Resource Development';

export type Semester = 'Semester 1' | 'Semester 2' | 'Trimester 3' | 'Supplementary';

export type ExamType =
  | 'Main Examination'
  | 'Midterm Assessment'
  | 'Supplementary Exam'
  | 'Special Sitting';

export type PaperVisibility = 'public' | 'archived';

export const CURRENT_ARCHIVE_YEAR = 2026;
export const START_ARCHIVE_YEAR = 2020;

export const ARCHIVE_YEARS: number[] = Array.from(
  { length: CURRENT_ARCHIVE_YEAR - START_ARCHIVE_YEAR + 1 },
  (_, idx) => CURRENT_ARCHIVE_YEAR - idx
);

export const FACULTIES: Faculty[] = [
  'School of Science',
  'School of Engineering',
  'School of Agriculture & Biotechnology',
  'School of Business & Management Sciences',
  'School of Education',
  'School of Environmental Studies',
  'School of Human Resource Development',
];

export const SEMESTERS: Semester[] = [
  'Semester 1',
  'Semester 2',
  'Trimester 3',
  'Supplementary',
];

export const EXAM_TYPES: ExamType[] = [
  'Main Examination',
  'Midterm Assessment',
  'Supplementary Exam',
  'Special Sitting',
];

// Blueprint-synchronized validation constants
export const VALID_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
export const COURSE_CODE_REGEX = /^[A-Z0-9\s\-]+$/;
export const ACADEMIC_YEAR_REGEX = /^[0-9]{4}(\/[0-9]{4})?$/;

export const BLUEPRINT_LIMITS = {
  courseCode: { min: 2, max: 24 },
  courseTitle: { min: 3, max: 160 },
  department: { min: 2, max: 120 },
  academicYear: { min: 4, max: 16 },
  year: { min: 2020, max: 2030 },
  lecturer: { min: 2, max: 120 },
  durationMinutes: { min: 30, max: 300 },
  totalMarks: { min: 10, max: 500 },
  instructions: { min: 5, max: 1500 },
  questionsText: { min: 20, max: 25000 },
  markingNotes: { max: 6000 },
  personalNote: { max: 1000 },
  maxPageImages: 10,
} as const;

export interface PastPaper {
  id: string;
  courseCode: string;
  courseTitle: string;
  faculty: Faculty;
  department: string;
  academicYear: string;
  year: number;
  semester: Semester;
  examType: ExamType;
  lecturer: string;
  durationMinutes: number;
  totalMarks: number;
  instructions: string;
  questionsText: string;
  markingNotes: string;
  hasSolutions: boolean;
  visibility: PaperVisibility;
  pageImages: string[];
  uploadedByUid: string;
  uploadedByName: string;
  source: 'archive' | 'firestore';
  createdAtIso?: string;
}

export interface PastPaperInput {
  courseCode: string;
  courseTitle: string;
  faculty: Faculty;
  department: string;
  academicYear: string;
  year: number;
  semester: Semester;
  examType: ExamType;
  lecturer: string;
  durationMinutes: number;
  totalMarks: number;
  instructions: string;
  questionsText: string;
  markingNotes: string;
  hasSolutions: boolean;
  visibility: PaperVisibility;
  pageImages: string[];
}

export interface BookmarkRecord {
  ownerId: string;
  paperId: string;
  courseCode: string;
  courseTitle: string;
  faculty: string;
  academicYear: string;
  examType: string;
  personalNote: string;
  updatedAtIso?: string;
}
