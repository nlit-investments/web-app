import Link from 'next/link';

import { getLegalUrl, type LegalDocumentType } from '@/lib/legal';

type LegalDocumentPageProps = {
  document: LegalDocumentType;
  title: string;
};

export function LegalDocumentPage({ document, title }: LegalDocumentPageProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <Link
          href="/register"
          className="text-sm font-medium text-primary hover:underline"
        >
          Back to registration
        </Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">{title}</h1>
      </header>
      <iframe
        src={getLegalUrl(document)}
        title={title}
        className="min-h-[75vh] flex-1 rounded-xl border bg-background"
        referrerPolicy="no-referrer"
      />
    </main>
  );
}
