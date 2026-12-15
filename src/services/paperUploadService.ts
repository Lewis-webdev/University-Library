import type { User } from 'firebase/auth';
import type { ExamType, Faculty, Semester } from '../types/library';

export interface ExtractedPaperData {
  courseCode?: string;
  courseTitle?: string;
  faculty?: Faculty;
  department?: string;
  academicYear?: string;
  year?: number;
  semester?: Semester;
  examType?: ExamType;
  durationMinutes?: number;
  totalMarks?: number;
  instructions?: string;
  questionsText?: string;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadPastPaperPicture(user: User, file: File): Promise<string> {
  const token = await user.getIdToken();
  const base64Data = await readFileAsBase64(file);

  const res = await fetch('/api/paper-images', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      mimeType: file.type || 'image/jpeg',
      base64Data,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as { imageUrl?: string; error?: string };
  if (!res.ok || !data.imageUrl) {
    throw new Error(data.error || 'Failed to upload past paper picture.');
  }
  return data.imageUrl;
}

export async function extractPaperFromPicture(
  user: User,
  imageUrl: string
): Promise<ExtractedPaperData> {
  const token = await user.getIdToken();

  const res = await fetch('/api/ocr-paper', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ imageUrl }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    extracted?: ExtractedPaperData;
    error?: string;
  };
  if (!res.ok || !data.extracted) {
    throw new Error(data.error || 'Could not extract text from the uploaded past paper picture.');
  }
  return data.extracted;
}
