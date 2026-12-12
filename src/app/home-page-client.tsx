'use client';

import {
  ArrowRight,
  BellRing,
  BriefcaseBusiness,
  CheckCircle2,
  ChartNoAxesCombined,
  Download,
  ShieldCheck,
  Target,
  TrendingUp,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Navbar } from '@/components/common/navbar';
import { PhilosophyQuote } from '@/components/common/philosophy-quote';
import { StoreLinks } from '@/components/common/store-links';
import { DemoModal } from '@/components/modals/demo-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { GoogleSignInPrompt } from '@/components/ui/google-signin-prompt';
import { NotificationPrompt } from '@/components/ui/notification-prompt';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { APP_CONSTANTS } from '@/config/constants';
import { siteConfig } from '@/config/site';
import { logger } from '@/lib/logger';
import { useTranslation } from '@/providers/i18n-provider';
import { useAuthStore } from '@/stores/auth-store';

const FEATURES = [
  {
    icon: BriefcaseBusiness,
    titleKey: 'home.feature1Title',
    descriptionKey: 'home.feature1Description',
  },
  {
    icon: ShieldCheck,
    titleKey: 'home.feature2Title',
    descriptionKey: 'home.feature2Description',
  },
  {
    icon: TrendingUp,
    titleKey: 'home.feature3Title',
    descriptionKey: 'home.feature3Description',
  },
  {
    icon: ChartNoAxesCombined,
    titleKey: 'home.feature4Title',
    descriptionKey: 'home.feature4Description',
  },
  {
    icon: Target,
    titleKey: 'home.feature5Title',
    descriptionKey: 'home.feature5Description',
  },
  {
    icon: CheckCircle2,
    titleKey: 'home.feature6Title',
    descriptionKey: 'home.feature6Description',
  },
] as const;

const HIGHLIGHT_KEYS = [
  'home.highlight1',
  'home.highlight2',
  'home.highlight3',
  'home.highlight4',
  'home.highlight5',
  'home.highlight6',
] as const;

export default function HomePage() {
  const { t } = useTranslation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [demoOpen, setDemoOpen] = useState(false);
  const [persistedIsAuthenticated, setPersistedIsAuthenticated] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    const readPersistedAuth = () => {
      try {
        const storedAuth = localStorage.getItem(APP_CONSTANTS.AUTH_STORAGE_KEY);
        const persistedState: unknown = storedAuth ? JSON.parse(storedAuth) : null;
        const storedIsAuthenticated =
          typeof persistedState === 'object' &&
          persistedState !== null &&
          'state' in persistedState &&
          typeof persistedState.state === 'object' &&
          persistedState.state !== null &&
          'isAuthenticated' in persistedState.state &&
          typeof persistedState.state.isAuthenticated === 'boolean'
            ? persistedState.state.isAuthenticated
            : isAuthenticated;

        setPersistedIsAuthenticated(storedIsAuthenticated);
      } catch (error) {
        logger.warn('Failed to read persisted authentication state', { error });
        setPersistedIsAuthenticated(isAuthenticated);
      }
    };

    readPersistedAuth();
    window.addEventListener('storage', readPersistedAuth);
    return () => window.removeEventListener('storage', readPersistedAuth);
  }, [isAuthenticated]);

  const primaryLabel = isAuthenticated ? t('home.viewPlans') : t('home.viewDemo');

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      {/* Auto-prompt Google sign-in for unprotected screens */}
      {persistedIsAuthenticated === false && <GoogleSignInPrompt autoPrompt={true} />}

      {/* Notification permission prompt */}
      <NotificationPrompt />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_60%,transparent_100%)]" />
          <div className="container relative mx-auto px-4 py-24 md:py-32">
            <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
              <Badge variant="secondary" className="mb-6 px-4 py-1">
                {t('home.badge')}
              </Badge>
              <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-6xl">
                {t('home.title')}
              </h1>
              <PhilosophyQuote
                text={t('common.philosophy')}
                className="mt-6 max-w-2xl text-left"
              />
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
                {t('home.description')}
              </p>
              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 px-8"
                  onClick={() => {
                    document.getElementById('download')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                >
                  <Download className="mr-2 h-4 w-4" />
                  {t('home.download')}
                </Button>
                <Button
                  size="lg"
                  className="h-12 px-8"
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
                  <Button asChild variant="outline" size="lg" className="h-12 px-8">
                    <Link href="/login">{t('home.signIn')}</Link>
                  </Button>
                )}
              </div>
              <div className="mt-10 flex items-center gap-2 text-sm text-muted-foreground">
                <BellRing className="h-4 w-4" />
                <span>{t('home.tryTheme')}</span>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </section>

        <section id="download" className="scroll-mt-24 border-b bg-muted/30">
          <div className="container mx-auto px-4 py-20 md:py-28">
            <div className="grid items-center gap-12 md:grid-cols-2">
              <div className="flex flex-col items-start">
                <Badge variant="outline" className="mb-4">
                  {t('home.download')}
                </Badge>
                <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                  {t('home.downloadTitle')}
                </h2>
                <p className="mt-4 max-w-xl text-lg text-muted-foreground">
                  {t('home.downloadDescription')}
                </p>
                <div className="mt-8">
                  <StoreLinks />
                </div>
              </div>
              <div className="relative mx-auto w-full max-w-2xl">
                <div className="overflow-hidden rounded-2xl border bg-background/60 p-2 shadow-lg">
                  <Image
                    src="/images/finance-plans-app-device-mockup.png"
                    alt={t('home.downloadTitle')}
                    width={1600}
                    height={1000}
                    className="h-auto w-full rounded-xl object-cover"
                    priority={false}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-20 md:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="outline" className="mb-4">
              {t('home.whatsIncluded')}
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              {t('home.sectionTitle')}
            </h2>
            <p className="mt-4 text-muted-foreground">
              {t('home.sectionDescription')}
            </p>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <Card
                key={feature.titleKey}
                className="transition-all hover:shadow-md hover:border-primary/40"
              >
                <CardHeader className="pb-4">
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">{t(feature.titleKey)}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    {t(feature.descriptionKey)}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="border-t bg-muted/40">
          <div className="container mx-auto px-4 py-20 md:py-28">
            <div className="grid gap-10 md:grid-cols-2 md:items-center">
              <div>
                <Badge variant="outline" className="mb-4">
                  {t('home.stackHighlights')}
                </Badge>
                <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                  {t('home.stackTitle')}
                </h2>
                <p className="mt-4 text-muted-foreground">
                  {t('home.stackDescription')}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {HIGHLIGHT_KEYS.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 rounded-lg border bg-background p-4"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
                    <span className="text-sm font-medium">{t(item)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-20">
          <Card className="overflow-hidden border-none bg-gradient-to-br from-primary/10 via-background to-blue-500/10 shadow-lg">
            <CardContent className="flex flex-col items-center justify-between gap-6 p-10 text-center md:flex-row md:text-left">
              <div>
                <h3 className="text-2xl font-bold md:text-3xl">
                  {t('home.readyTitle')}
                </h3>
                <p className="mt-2 text-muted-foreground">
                  {t('home.readyDescription')}
                </p>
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
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
              N
            </span>
            <span>
              © {new Date().getFullYear()} {siteConfig.name}. {t('home.footerRights')}
            </span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/download" className="hover:text-foreground">
              {t('home.download')}
            </Link>
            <Link href="/contact" className="hover:text-foreground">
              Contact
            </Link>
            <Link href={siteConfig.links.docs} className="hover:text-foreground">
              {t('home.docs')}
            </Link>
            <Link href={siteConfig.links.github} className="hover:text-foreground">
              {t('home.github')}
            </Link>
            <Link href="/api/health" className="hover:text-foreground">
              {t('home.apiHealth')}
            </Link>
          </div>
        </div>
      </footer>
      
      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </div>
  );
}
