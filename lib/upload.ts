import path from 'path';
import { mkdir, writeFile } from 'fs/promises';

export const MAX_EVIDENCE_FILE_SIZE = 10 * 1024 * 1024;
export const ALLOWED_EVIDENCE_MIME_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);

export function sanitizeFilename(filename: string): string {
  const base = path.basename(filename).replace(/[^a-zA-Z0-9._-]+/g, '-');
  return base || 'evidence-file';
}

export async function saveEvidenceFile(submissionId: string, file: File) {
  if (!ALLOWED_EVIDENCE_MIME_TYPES.has(file.type)) {
    throw new Error('File phải là PDF, JPG hoặc PNG.');
  }
  if (file.size > MAX_EVIDENCE_FILE_SIZE) {
    throw new Error('File vượt quá 10MB.');
  }
  const storageDir = path.join(process.cwd(), 'storage', 'evidence');
  await mkdir(storageDir, { recursive: true });
  const safeName = `${submissionId}-${Date.now()}-${sanitizeFilename(file.name)}`;
  const fullPath = path.join(storageDir, safeName);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(fullPath, buffer);
  return {
    fileUrl: `/api/evidence/file/${safeName}`,
    originalFileName: file.name,
    fileMimeType: file.type,
    fileSize: file.size
  };
}
