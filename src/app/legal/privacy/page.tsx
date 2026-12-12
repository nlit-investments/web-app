import { LegalDocumentPage } from '@/components/legal/legal-document-page';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Learn how NLIT handles personal information and protects privacy.',
  alternates: { canonical: '/legal/privacy/' },
  robots: { index: true, follow: true },
};

export default function PrivacyPolicyPage() {
  return <LegalDocumentPage document="privacy" title="Privacy Policy" />;
}
