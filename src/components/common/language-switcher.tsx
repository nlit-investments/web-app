'use client';

import { Check, Globe } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LOCALES, type Locale, resolveTranslation } from '@/i18n';
import { useTranslation } from '@/providers/i18n-provider';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth-store';

const localeLabels: Record<Locale, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  ko: '한국어',
  ja: '日本語',
  zh: '中文',
  vi: 'Tiếng Việt',
  hi: 'हिन्दी',
  pt: 'Português',
  it: 'Italiano',
  ru: 'Русский',
};

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useTranslation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const setUser = useAuthStore((state) => state.setUser);

  const handleLocaleChange = async (nextLocale: Locale) => {
    if (nextLocale === locale) {
      return;
    }

    const previousLocale = locale;
    setLocale(nextLocale);

    if (!isAuthenticated) {
      return;
    }

    try {
      const updatedUser = await authService.updateLanguage(nextLocale);
      setUser(updatedUser);
    } catch (error) {
      setLocale(previousLocale);
      toast.error(
        error instanceof Error ? error.message : 'Failed to update language'
      );
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t('common.language')}>
          <Globe className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>{t('common.language')}</DropdownMenuLabel>
        {LOCALES.map((option) => (
          <DropdownMenuItem
            key={option}
            onClick={() => void handleLocaleChange(option)}
            className="flex items-center justify-between gap-2"
          >
            <span>{localeLabels[option]}</span>
            {locale === option && <Check className="h-4 w-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
