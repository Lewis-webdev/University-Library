/**
 * Security Rules Verification Suite — Dirty Dozen Adversarial Payloads
 * Run against Firebase Rules Emulator when @firebase/rules-unit-testing is active.
 */

export interface AdversarialCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'get' | 'list';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: AdversarialCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Paper Creation',
    operation: 'create',
    path: '/pastPapers/csc301_2025',
    auth: null,
    payload: { courseCode: 'CSC 301', visibility: 'public' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Student Privilege Escalation on PastPapers',
    operation: 'create',
    path: '/pastPapers/csc301_2025',
    auth: { uid: 'student_01', email: 'student@university.edu', email_verified: true },
    payload: { courseCode: 'CSC 301', uploadedByUid: 'student_01' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Email Spoofing Admin Bypass (unverified email)',
    operation: 'create',
    path: '/pastPapers/csc301_2025',
    auth: { uid: 'attacker_01', email: 'muriithilewismaina@gmail.com', email_verified: false },
    payload: { courseCode: 'CSC 301', uploadedByUid: 'attacker_01' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection on PastPaper',
    operation: 'create',
    path: '/pastPapers/csc301_2025',
    auth: { uid: 'admin_01', email: 'muriithilewismaina@gmail.com', email_verified: true },
    payload: { courseCode: 'CSC 301', isOfficialVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'ID Poisoning on PastPaper',
    operation: 'create',
    path: '/pastPapers/bad$id!with*chars',
    auth: { uid: 'admin_01', email: 'muriithilewismaina@gmail.com', email_verified: true },
    payload: { courseCode: 'CSC 301' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Client-Forged Timestamp on PastPaper',
    operation: 'create',
    path: '/pastPapers/csc301_2025',
    auth: { uid: 'admin_01', email: 'muriithilewismaina@gmail.com', email_verified: true },
    payload: { courseCode: 'CSC 301', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Archived Paper Leakage via List Query',
    operation: 'list',
    path: '/pastPapers',
    auth: { uid: 'student_01', email: 'student@university.edu', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Cross-Student Bookmark Snooping',
    operation: 'list',
    path: '/users/student_02/bookmarks',
    auth: { uid: 'student_01', email: 'student1@university.edu', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Bookmark OwnerId Spoofing',
    operation: 'create',
    path: '/users/student_01/bookmarks/csc301_2025',
    auth: { uid: 'student_01', email: 'student1@university.edu', email_verified: true },
    payload: { ownerId: 'student_02', paperId: 'csc301_2025' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Bookmark Shadow Field Injection',
    operation: 'update',
    path: '/users/student_01/bookmarks/csc301_2025',
    auth: { uid: 'student_01', email: 'student1@university.edu', email_verified: true },
    payload: { personalNote: 'Review Q3', grade: 'A+' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Oversized Note Resource Exhaustion (> 1000 chars)',
    operation: 'create',
    path: '/users/student_01/bookmarks/csc301_2025',
    auth: { uid: 'student_01', email: 'student1@university.edu', email_verified: true },
    payload: { ownerId: 'student_01', paperId: 'csc301_2025', personalNote: 'x'.repeat(5000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Self-Assigned Admin Escalation',
    operation: 'create',
    path: '/admins/student_01',
    auth: { uid: 'student_01', email: 'student1@university.edu', email_verified: true },
    payload: { uid: 'student_01', role: 'librarian' },
    expected: 'PERMISSION_DENIED',
  },
];
