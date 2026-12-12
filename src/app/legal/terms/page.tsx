import { LegalDocumentPage } from '@/components/legal/legal-document-page';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Read the terms and conditions for using NLIT.',
  alternates: { canonical: '/legal/terms/' },
  robots: { index: true, follow: true },
};

export default function TermsOfServicePage() {
  return <LegalDocumentPage document="terms" title="Terms of Service" />;
}
