import { Mail } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { siteConfig } from '@/config/site';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact NLIT support for help with your account, billing, privacy, or long-term investment tracking.',
  alternates: { canonical: '/contact/' },
  robots: { index: true, follow: true },
};

const SUPPORT_EMAIL = 'support@example.com';

export default function ContactPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-60 [mask-image:radial-gradient(ellipse_80%_60%_at_50%_40%,#000_40%,transparent_100%)]" />

      <Card className="relative z-10 w-full max-w-lg border-2 shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Mail className="h-6 w-6 text-primary" aria-hidden="true" />
          </div>
          <CardTitle className="text-3xl">Contact {siteConfig.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
          <p className="text-muted-foreground">
            For account, billing, privacy, or product support, email our team.
          </p>
          <Button asChild size="lg" className="w-full">
            <a href={`mailto:${SUPPORT_EMAIL}`}>
              <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
              {SUPPORT_EMAIL}
            </a>
          </Button>
          <div className="flex justify-center gap-4 text-sm">
            <Link
              href="/"
              className="font-medium text-primary hover:underline"
            >
              Back to home
            </Link>
            <Link
              href="/legal/privacy/"
              className="font-medium text-primary hover:underline"
            >
              Privacy Policy
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
