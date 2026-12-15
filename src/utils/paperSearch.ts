import type { ExamType, Faculty, PastPaper, Semester } from '../types/library';

export interface SearchFilters {
  query: string;
  faculty: Faculty | 'All';
  year: number | 'All';
  semester: Semester | 'All';
  examType: ExamType | 'All';
  solutionsOnly: boolean;
  sortBy: 'newest' | 'code' | 'relevance';
}

function normalizeCode(value: string): string {
  return value.toLowerCase().replace(/\s+/g, '');
}

export function scorePaperMatch(paper: PastPaper, rawQuery: string): number {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return 1;

  const compactQ = normalizeCode(q);
  const compactCode = normalizeCode(paper.courseCode);
  const codeLower = paper.courseCode.toLowerCase();
  const titleLower = paper.courseTitle.toLowerCase();
  const deptLower = paper.department.toLowerCase();
  const facultyLower = paper.faculty.toLowerCase();
  const questionsLower = paper.questionsText.toLowerCase();
  const instructionsLower = paper.instructions.toLowerCase();

  let score = 0;

  if (compactCode === compactQ || codeLower === q) score += 120;
  else if (compactCode.startsWith(compactQ) || codeLower.startsWith(q)) score += 90;
  else if (compactCode.includes(compactQ)) score += 60;

  if (titleLower.includes(q)) score += 75;

  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  let tokenHits = 0;
  for (const token of tokens) {
    const tokenCompact = normalizeCode(token);
    if (
      compactCode.includes(tokenCompact) ||
      titleLower.includes(token) ||
      deptLower.includes(token) ||
      facultyLower.includes(token) ||
      paper.academicYear.toLowerCase().includes(token) ||
      paper.examType.toLowerCase().includes(token) ||
      instructionsLower.includes(token) ||
      questionsLower.includes(token)
    ) {
      tokenHits += 1;
      if (titleLower.includes(token)) score += 18;
      if (compactCode.includes(tokenCompact)) score += 20;
      if (questionsLower.includes(token)) score += 10;
    }
  }

  if (tokens.length > 0 && tokenHits === tokens.length) {
    score += 35;
  } else if (tokens.length > 1 && tokenHits === 0) {
    return 0;
  } else if (tokens.length <= 1 && score === 0) {
    if (
      deptLower.includes(q) ||
      facultyLower.includes(q) ||
      paper.academicYear.toLowerCase().includes(q) ||
      questionsLower.includes(q)
    ) {
      score += 25;
    }
  }

  return score;
}

export function filterAndSortPapers(
  papers: PastPaper[],
  filters: SearchFilters
): PastPaper[] {
  const hasQuery = filters.query.trim().length > 0;

  const matched = papers
    .filter((paper) => {
      if (filters.faculty !== 'All' && paper.faculty !== filters.faculty) return false;
      if (filters.year !== 'All' && paper.year !== filters.year) return false;
      if (filters.semester !== 'All' && paper.semester !== filters.semester) return false;
      if (filters.examType !== 'All' && paper.examType !== filters.examType) return false;
      if (filters.solutionsOnly && !paper.hasSolutions) return false;
      if (!hasQuery) return true;
      return scorePaperMatch(paper, filters.query) > 0;
    })
    .map((paper) => ({
      paper,
      score: hasQuery ? scorePaperMatch(paper, filters.query) : 0,
    }));

  matched.sort((a, b) => {
    if (filters.sortBy === 'relevance' && hasQuery) {
      if (b.score !== a.score) return b.score - a.score;
    }
    if (filters.sortBy === 'code') {
      const codeCmp = a.paper.courseCode.localeCompare(b.paper.courseCode);
      if (codeCmp !== 0) return codeCmp;
      return b.paper.year - a.paper.year;
    }
    if (b.paper.year !== a.paper.year) return b.paper.year - a.paper.year;
    return a.paper.courseCode.localeCompare(b.paper.courseCode);
  });

  return matched.map((m) => m.paper);
}

export function extractQuestionSnippet(paper: PastPaper, query: string): string {
  const text = paper.questionsText.replace(/\s+/g, ' ').trim();
  const q = query.trim().toLowerCase();
  if (!q) {
    return text.slice(0, 175) + (text.length > 175 ? '…' : '');
  }
  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  const lower = text.toLowerCase();
  let matchIndex = lower.indexOf(q);
  if (matchIndex === -1) {
    for (const token of tokens) {
      const idx = lower.indexOf(token);
      if (idx !== -1) {
        matchIndex = idx;
        break;
      }
    }
  }
  if (matchIndex === -1) {
    return text.slice(0, 175) + (text.length > 175 ? '…' : '');
  }
  const start = Math.max(0, matchIndex - 55);
  const end = Math.min(text.length, matchIndex + 135);
  return `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`;
}

export function downloadPaperAsText(paper: PastPaper): void {
  const lines = [
    'UNIVERSITY OF ELDORET LIBRARY — PAST EXAMINATION ARCHIVE',
    '==============================================================',
    `Course:         ${paper.courseCode} — ${paper.courseTitle}`,
    `School:         ${paper.faculty}`,
    `Department:     ${paper.department}`,
    `Academic Year:  ${paper.academicYear} (${paper.semester})`,
    `Sitting:        ${paper.examType}`,
    `Duration:       ${paper.durationMinutes} minutes`,
    `Total Marks:    ${paper.totalMarks}`,
    '==============================================================',
    '',
    'CANDIDATE INSTRUCTIONS:',
    paper.instructions,
    '',
    'EXAMINATION QUESTIONS:',
    paper.questionsText,
    ...(paper.hasSolutions && paper.markingNotes
      ? ['', 'EXAMINER MARKING NOTES:', paper.markingNotes]
      : []),
    '',
    `Archived by University of Eldoret Library · Accession ID: ${paper.id}`,
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${paper.courseCode.replace(/\s+/g, '_')}_${paper.year}_${paper.semester.replace(/\s+/g, '_')}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function formatPaperCitation(paper: PastPaper): string {
  return `University of Eldoret Examinations Office. "${paper.courseCode}: ${paper.courseTitle}" (${paper.examType}, ${paper.academicYear}, ${paper.semester}). University of Eldoret Library Archive [${paper.id}].`;
}
