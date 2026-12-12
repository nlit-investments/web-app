import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Download',
  description:
    'Download the NLIT long-term investment tracker for iOS and Android.',
  alternates: { canonical: '/download/' },
};

export default function DownloadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
