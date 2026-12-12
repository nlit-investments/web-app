'use client';

import { Globe } from 'lucide-react';
import Link from 'next/link';

import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/providers/i18n-provider';

type StoreLinksProps = {
  className?: string;
  compact?: boolean;
};

function AppleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M16.365 1.43c0 1.14-.417 2.205-1.252 3.093-.996 1.06-2.198 1.673-3.505 1.568-.155-1.094.326-2.255 1.154-3.137.392-.424.89-.777 1.495-1.058.607-.277 1.181-.43 1.722-.466.05.167.386.167.386 0zm4.08 16.11c-.347.807-.759 1.55-1.237 2.233-.65.923-1.183 1.562-1.594 1.918-.636.585-1.318.885-2.048.902-.524 0-1.156-.149-1.892-.452-.739-.301-1.418-.45-2.04-.45-.652 0-1.351.149-2.098.45-.749.303-1.352.461-1.814.477-.7.03-1.398-.279-2.094-.927-.446-.389-1.003-1.05-1.67-1.985-.716-.996-1.304-2.151-1.765-3.468-.493-1.422-.741-2.8-.741-4.134 0-1.528.33-2.846.991-3.95.52-.887 1.212-1.587 2.078-2.101.866-.514 1.802-.776 2.809-.793.551 0 1.274.17 2.172.505.896.336 1.471.506 1.724.506.189 0 .829-.199 1.916-.596 1.027-.368 1.894-.52 2.604-.46 1.924.155 3.37.914 4.33 2.282-1.72 1.042-2.571 2.502-2.554 4.375.016 1.459.545 2.674 1.585 3.64.472.448 1 .794 1.588 1.04-.127.369-.262.723-.405 1.063l.055-.125z" />
    </svg>
  );
}

function GooglePlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M3.61 2.28c-.37.39-.59.99-.59 1.77v15.9c0 .78.22 1.38.59 1.77l.09.09 8.91-8.91v-.21L3.7 2.19l-.09.09zm11.86 9.72-1.9-1.9v-.2l1.9-1.9.04.02 2.25 1.28c.64.36.64.96 0 1.32l-2.25 1.28-.04.1zM14.47 13l-1.36-1.36L4.03 20.72c.34.36.9.4 1.53.04L14.47 15.6V13zm0-2v-2.6L5.56 3.24c-.63-.36-1.19-.31-1.53.04L13.11 12.3 14.47 11z" />
    </svg>
  );
}

export function StoreLinks({ className, compact = false }: StoreLinksProps) {
  const { t } = useTranslation();

  const base =
    'group inline-flex min-w-0 items-center gap-2.5 rounded-xl border bg-background/80 px-3 py-2.5 text-left shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground sm:gap-3 sm:px-3.5 sm:py-3';
  const iconWrap =
    'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-foreground text-background sm:h-10 sm:w-10';
  const subtle = compact ? 'text-[10px]' : 'text-[11px] sm:text-xs';
  const label = compact ? 'text-sm font-semibold' : 'text-sm font-semibold sm:text-[15px]';

  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:flex-nowrap', className)}>
      <Link
        href={siteConfig.links.appStore}
        target="_blank"
        rel="noopener noreferrer"
        className={base}
        aria-label={t('home.appStore')}
      >
        <span className={iconWrap}>
          <AppleIcon className="h-5 w-5" />
        </span>
        <span className="flex min-w-0 flex-col leading-tight">
          <span
            className={cn(
              subtle,
              'whitespace-nowrap uppercase tracking-wide text-muted-foreground group-hover:text-accent-foreground/80'
            )}
          >
            {t('home.download')}
          </span>
          <span className={cn(label, 'whitespace-nowrap')}>{t('home.appStore')}</span>
        </span>
      </Link>

      <Link
        href={siteConfig.links.playStore}
        target="_blank"
        rel="noopener noreferrer"
        className={base}
        aria-label={t('home.googlePlay')}
      >
        <span className={iconWrap}>
          <GooglePlayIcon className="h-5 w-5" />
        </span>
        <span className="flex min-w-0 flex-col leading-tight">
          <span
            className={cn(
              subtle,
              'whitespace-nowrap uppercase tracking-wide text-muted-foreground group-hover:text-accent-foreground/80'
            )}
          >
            {t('home.download')}
          </span>
          <span className={cn(label, 'whitespace-nowrap')}>{t('home.googlePlay')}</span>
        </span>
      </Link>

      <Link href="/login" className={base} aria-label="Web app">
        <span className={iconWrap}>
          <Globe className="h-5 w-5" />
        </span>
        <span className="flex min-w-0 flex-col leading-tight">
          <span
            className={cn(
              subtle,
              'whitespace-nowrap uppercase tracking-wide text-muted-foreground group-hover:text-accent-foreground/80'
            )}
          >
            {t('common.getStarted')}
          </span>
          <span className={cn(label, 'whitespace-nowrap')}>Web app</span>
        </span>
      </Link>
    </div>
  );
}
