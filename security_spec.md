# Security Specification — Meridian University Library Past Papers Archive

## 1. Data Invariants
1. **Past Paper Catalog Integrity (`/pastPapers/{paperId}`)**:
   - Only verified Librarians/Admins (`isAdmin()`) may create, update, or delete past papers.
   - Students and public visitors may `get` or `list` ONLY documents where `resource.data.visibility == 'public'`. Archived papers (`visibility == 'archived'`) are strictly invisible to non-admins.
   - `courseCode`, `courseTitle`, `faculty`, `academicYear`, `year`, `semester`, `examType`, `durationMinutes`, `totalMarks`, `questionsText`, and `visibility` must conform to strict types, enums, regex patterns, and bounded string lengths.
   - `uploadedByUid` and `createdAt` are immutable after creation; `createdAt == request.time` on create and `updatedAt == request.time` on create/update.
2. **Student Study Bookmarks (`/users/{userId}/bookmarks/{paperId}`)**:
   - Isolated strictly per student UID (`request.auth.uid == userId` and `email_verified == true`).
   - `ownerId` must match `request.auth.uid` and `userId`, and is immutable after creation.
   - Contains zero PII (no email, phone, or physical address).
   - `list` queries enforce `resource.data.ownerId == request.auth.uid`.
3. **Librarian Access Control (`/admins/{adminId}`)**:
   - Root admin is bootstrapped strictly via verified email (`request.auth.token.email_verified == true && request.auth.token.email == 'muriithilewismaina@gmail.com'`).
   - Users cannot self-assign admin roles; only the root admin may manage `/admins/{adminId}`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Paper Creation**: Anonymous/unauthenticated user attempts `create` on `/pastPapers/csc301_2025` -> `PERMISSION_DENIED`.
2. **Student Privilege Escalation (Paper Upload)**: Signed-in non-admin student attempts `create` on `/pastPapers/csc301_2025` -> `PERMISSION_DENIED`.
3. **Email Spoofing Admin Bypass**: User with `email == 'muriithilewismaina@gmail.com'` and `email_verified == false` attempts `create` on `/pastPapers/csc301_2025` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on PastPaper**: Admin sends valid `PastPaper` payload plus ghost field `isOfficialVerified: true` -> `PERMISSION_DENIED`.
5. **ID Poisoning on PastPaper**: Admin attempts `create` on `/pastPapers/bad$id!with*invalid` or >128 char ID -> `PERMISSION_DENIED`.
6. **Client-Forged Timestamp on PastPaper**: Admin sends `createdAt: Timestamp(2020-01-01)` instead of `request.time` -> `PERMISSION_DENIED`.
7. **Archived Paper Leakage via List**: Non-admin student queries `/pastPapers` without `where('visibility', '==', 'public')` or queries `where('visibility', '==', 'archived')` -> `PERMISSION_DENIED`.
8. **Cross-Student Bookmark Snooping**: Student A attempts `get` or `list` on `/users/studentB/bookmarks` -> `PERMISSION_DENIED`.
9. **Bookmark OwnerId Spoofing**: Student A attempts `create` on `/users/studentA/bookmarks/p1` with `ownerId: 'studentB'` -> `PERMISSION_DENIED`.
10. **Bookmark Shadow Field Injection**: Student A attempts `update` on `/users/studentA/bookmarks/p1` changing `paperId` or adding `grade: 'A+'` -> `PERMISSION_DENIED`.
11. **Oversized Note Resource Exhaustion**: Student A attempts `create` on `/users/studentA/bookmarks/p1` with `personalNote` of 5,000 chars (> 1,000 limit) -> `PERMISSION_DENIED`.
12. **Self-Assigned Admin Escalation**: Student A attempts `create` on `/admins/studentA` with `{ uid: 'studentA', role: 'librarian' }` -> `PERMISSION_DENIED`.
