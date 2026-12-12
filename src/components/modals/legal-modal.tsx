'use client';

import { ExternalLink, Loader2 } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { getLegalUrl, type LegalDocumentType } from '@/lib/legal';
import { useTranslation } from '@/providers/i18n-provider';

interface LegalModalProps {
  document: LegalDocumentType | null;
  onClose: () => void;
}

export function LegalModal({ document, onClose }: LegalModalProps) {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    if (document) {
      setIsLoading(true);
    }
  }, [document]);

  const title =
    document === 'terms'
      ? t('auth.termsOfService')
      : t('auth.privacyPolicy');

  return (
    <Dialog
      open={document !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="flex h-[85dvh] w-[calc(100%-1rem)] max-w-4xl flex-col gap-0 overflow-hidden p-0 sm:w-[calc(100%-2rem)]">
        <DialogHeader className="shrink-0 border-b px-5 py-4 pr-12 text-left sm:flex-row sm:items-center sm:justify-between">
          <DialogTitle>{title}</DialogTitle>
          {document && (
            <Link
              href={`/legal/${document}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Open full page
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </DialogHeader>

        <div className="relative min-h-0 flex-1 bg-background">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          )}

          {document && (
            <iframe
              key={document}
              src={getLegalUrl(document)}
              title={title}
              className="h-full w-full border-0 bg-background"
              referrerPolicy="no-referrer"
              onLoad={() => setIsLoading(false)}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
