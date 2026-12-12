'use client';

import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Navbar } from '@/components/common/navbar';
import { StoreLinks } from '@/components/common/store-links';
import { DemoModal } from '@/components/modals/demo-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { siteConfig } from '@/config/site';
import { useTranslation } from '@/providers/i18n-provider';
import { useAuthStore } from '@/stores/auth-store';

export default function DownloadPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [demoOpen, setDemoOpen] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const primaryLabel = isAuthenticated ? t('home.viewPlans') : t('home.viewDemo');

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main>
        <section className="container mx-auto px-4 py-20 md:py-28">
          <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
            <div className="flex flex-col items-start">
              <Badge variant="outline" className="mb-4">
                {t('home.download')}
              </Badge>
              <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
                {t('home.downloadTitle')}
              </h1>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
                {t('home.downloadDescription')}
              </p>
              <div className="mt-8">
                <StoreLinks />
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-2xl">
              <div className="overflow-hidden rounded-2xl border bg-muted/20 p-2 shadow-lg">
                <Image
                  src="/images/finance-plans-app-device-mockup.png"
                  alt={t('home.downloadTitle')}
                  width={1600}
                  height={1000}
                  className="h-auto w-full rounded-xl object-cover"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 pb-20">
          <Card className="overflow-hidden border-none bg-gradient-to-br from-primary/10 via-background to-blue-500/10 shadow-lg">
            <CardContent className="flex flex-col items-center justify-between gap-6 p-8 text-center md:flex-row md:text-left">
              <div>
                <h2 className="text-2xl font-bold">{t('home.readyTitle')}</h2>
                <p className="mt-2 text-muted-foreground">{t('home.readyDescription')}</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  onClick={() => {
                    if (isAuthenticated) {
                      router.push('/plans');
                    } else {
                      setDemoOpen(true);
                    }
                  }}
                >
                  {primaryLabel}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                {!isAuthenticated && (
                  <Button asChild variant="outline" size="lg">
                    <Link href="/login">{t('home.goToLogin')}</Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      <footer className="border-t">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-8 md:flex-row">
          <div className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {siteConfig.name}. {t('home.footerRights')}
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <Link href={siteConfig.links.docs} className="hover:text-foreground">
              {t('home.docs')}
            </Link>
          </div>
        </div>
      </footer>

      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </div>
  );
}
