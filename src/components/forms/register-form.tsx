'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { FormField } from '@/components/forms/form-field';
import { LegalModal } from '@/components/modals/legal-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/providers/i18n-provider';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth-store';

import type { LegalDocumentType } from '@/lib/legal';

const strongPassword =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{}|;:,.<>?\\/]).+$/;

export const registerSchema = z
  .object({
    email: z
      .string({ required_error: 'Email is required' })
      .min(1, 'Email is required')
      .email('Please enter a valid email address'),
    password: z
      .string({ required_error: 'Password is required' })
      .min(1, 'Password is required')
      .min(8, 'Password must be at least 8 characters')
      .max(100, 'Password must not exceed 100 characters')
      .regex(
        strongPassword,
        'Password must include uppercase, lowercase, number, and symbol'
      ),
    confirmPassword: z
      .string({ required_error: 'Please confirm your password' })
      .min(1, 'Please confirm your password'),
    acceptTerms: z.boolean().refine((v) => v === true, {
      message: 'You must accept the terms to create an account',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

interface PasswordCriteria {
  label: string;
  test: (password: string) => boolean;
}

const passwordCriteria: PasswordCriteria[] = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'One lowercase letter', test: (p) => /[a-z]/.test(p) },
  { label: 'One number', test: (p) => /\d/.test(p) },
  { label: 'One special character', test: (p) => /[!@#$%^&*()_+\-=[\]{}|;:,.<>?\\/]/.test(p) },
];

interface RegisterFormProps {
  onSuccess?: () => void;
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const { t, locale } = useTranslation();
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [legalDocument, setLegalDocument] = React.useState<LegalDocumentType | null>(null);

  const { control, handleSubmit, watch, formState } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
    mode: 'onTouched',
  });

  const passwordValue = watch('password') ?? '';
  const confirmError = formState.errors.confirmPassword?.message;
  const acceptTermsError = formState.errors.acceptTerms?.message;

  async function onSubmit(values: RegisterFormValues) {
    setIsSubmitting(true);
    try {
      const result = await authService.register({
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
        language: locale,
      });
      login(result.user, result.tokens);
      const displayName = result.user.name ?? result.user.email.split('@')[0];
      toast.success(t('auth.accountCreated'), {
        description: `${t('auth.welcomePlatform')}, ${displayName.split(' ')[0]}!`,
      });
      if (onSuccess) {
        onSuccess();
      } else {
        router.push('/plans');
      }
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t('auth.accountCreatedTitle');
      toast.error(t('auth.signUpFailed'), { description: message, duration: Infinity });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <FormField
        control={control}
        name="email"
        label={t('common.emailAddress')}
        placeholder="name@company.com"
        type="email"
        description={t('auth.emailPrivacy')}
      />

      <div className="space-y-2">
        <Label htmlFor="password">{t('common.password')}</Label>
        <div className="relative">
          <Controller
            control={control}
            name="password"
            render={({ field, fieldState: { error } }) => (
              <>
                <Input
                  {...field}
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  error={!!error}
                  value={field.value ?? ''}
                  aria-describedby="password-criteria"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-10 w-10 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  aria-label={showPassword ? t('common.hidePassword') : t('common.showPassword')}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </>
            )}
          />
        </div>
        <ul id="password-criteria" className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
          {passwordCriteria.map((c) => {
            const passes = c.test(passwordValue);
            return (
              <li
                key={c.label}
                className={cn(
                  'flex items-center gap-2 text-xs transition-colors',
                  passes ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'
                )}
              >
                <Check
                  className={cn(
                    'h-3.5 w-3.5 flex-shrink-0 transition-opacity',
                    passes ? 'opacity-100' : 'opacity-25'
                  )}
                />
                {c.label}
              </li>
            );
          })}
        </ul>
        {formState.errors.password?.message && (
          <p className="text-xs font-medium text-destructive">
            {formState.errors.password.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">{t('auth.confirmPassword')}</Label>
        <div className="relative">
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field, fieldState: { error } }) => (
              <>
                <Input
                  {...field}
                  id="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Re-enter your password"
                  error={!!error}
                  value={field.value ?? ''}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-10 w-10 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowConfirm(!showConfirm)}
                  tabIndex={-1}
                  aria-label={showConfirm ? t('auth.hideConfirmPassword') : t('auth.showConfirmPassword')}
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </>
            )}
          />
        </div>
        {confirmError && (
          <p className="text-xs font-medium text-destructive">{confirmError}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="flex items-start gap-3 text-sm">
          <Controller
            control={control}
            name="acceptTerms"
            render={({ field }) => (
              <input
                type="checkbox"
                checked={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                className="mt-0.5 h-4 w-4 flex-shrink-0 rounded border-input bg-background text-primary focus:ring-ring"
              />
            )}
          />
          <span className="text-muted-foreground">
            {t('auth.termsIntro')}{' '}
            <button
              type="button"
              className="text-primary hover:underline"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setLegalDocument('terms');
              }}
            >
              {t('auth.termsOfService')}
            </button>{' '}
            {t('auth.and')}{' '}
            <button
              type="button"
              className="text-primary hover:underline"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setLegalDocument('privacy');
              }}
            >
              {t('auth.privacyPolicy')}
            </button>
            .
          </span>
        </label>
        {acceptTermsError && (
          <p className="pl-7 text-xs font-medium text-destructive">{acceptTermsError}</p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting} size="lg">
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t('auth.creatingAccount')}
          </>
        ) : (
          <>
            <ShieldCheck className="mr-2 h-4 w-4" />
            {t('common.createAccount')}
            <ArrowRight className="ml-2 h-4 w-4" />
          </>
        )}
      </Button>

      <LegalModal
        document={legalDocument}
        onClose={() => setLegalDocument(null)}
      />
    </form>
  );
}
