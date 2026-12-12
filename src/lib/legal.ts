import { env } from '@/config/env';

export type LegalDocumentType = 'terms' | 'privacy';

export function getLegalUrl(document: LegalDocumentType): string {
  const apiBase = env.NEXT_PUBLIC_API_BASE_URL.replace(/\/+$/, '');
  return `${apiBase}/legal/${document}`;
}
