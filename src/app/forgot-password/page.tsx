'use client';

import { Loader2, Shield } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import * as React from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/providers/i18n-provider';
import { authService } from '@/services/auth.service';

const emailSchema = z.string().email('Please enter a valid email address');
const strongPassword =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{}|;:,.<>?\\/]).+$/;
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(100, 'Password must not exceed 100 characters')
  .regex(strongPassword, 'Password must include uppercase, lowercase, number, and symbol');

const passwordCriteria = [
  { label: 'At least 8 characters', test: (value: string) => value.length >= 8 },
  { label: 'One uppercase letter', test: (value: string) => /[A-Z]/.test(value) },
  { label: 'One lowercase letter', test: (value: string) => /[a-z]/.test(value) },
  { label: 'One number', test: (value: string) => /\d/.test(value) },
  {
    label: 'One special character',
    test: (value: string) => /[!@#$%^&*()_+\-=[\]{}|;:,.<>?\\/]/.test(value),
  },
];

function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const token = searchParams.get('reset');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const passwordError = password
    ? passwordSchema.safeParse(password).success
      ? null
      : password.length < 8
        ? 'Password must be at least 8 characters'
        : password.length > 100
          ? 'Password must not exceed 100 characters'
          : 'Password must include uppercase, lowercase, number, and symbol'
    : null;
  const confirmPasswordError = confirmPassword && password !== confirmPassword
    ? 'Passwords do not match'
    : null;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    setError(null);

    if (token) {
      const passwordResult = passwordSchema.safeParse(password);
      if (!passwordResult.success) {
        setError(passwordResult.error.issues[0]?.message || 'Enter a valid password');
        return;
      }
      if (confirmPasswordError) {
        setError('Passwords do not match');
        return;
      }
    } else {
      const emailResult = emailSchema.safeParse(email.trim());
      if (!emailResult.success) {
        setError(emailResult.error.issues[0]?.message || 'Please enter a valid email address');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const result = token
        ? await authService.resetPassword(token, password)
        : await authService.forgotPassword(email.trim());
      setMessage(result);
      if (token) {
        setPassword('');
        setConfirmPassword('');
      }
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Request failed');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md border-2 shadow-xl">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Shield className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-2xl">{token ? 'Reset password' : t('common.forgotPassword')}</CardTitle>
            <CardDescription>
              {token ? 'Choose a new password for your account.' : 'Enter your email and we will send you a password reset link.'}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-5">
            {token ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="new-password">{t('common.password')}</Label>
                  <Input id="new-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
                  <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2" aria-live="polite">
                    {passwordCriteria.map((criterion) => {
                      const passes = criterion.test(password);
                      return (
                        <li
                          key={criterion.label}
                          className={cn(
                            'text-xs transition-colors',
                            passes ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'
                          )}
                        >
                          {passes ? '✓' : '○'} {criterion.label}
                        </li>
                      );
                    })}
                  </ul>
                  {passwordError && (
                    <p className="text-xs font-medium text-destructive">{passwordError}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">{t('auth.confirmPassword')}</Label>
                  <Input id="confirm-password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" />
                  {confirmPasswordError && (
                    <p className="text-xs font-medium text-destructive">{confirmPasswordError}</p>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="email">{t('common.emailAddress')}</Label>
                <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="name@company.com" />
              </div>
            )}

            {error && <p className="text-sm font-medium text-destructive">{error}</p>}
            {message && <p className="text-sm font-medium text-emerald-600">{message}</p>}

            <Button type="submit" className="w-full" disabled={isSubmitting} size="lg">
              {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Processing...</> : token ? 'Reset password' : 'Send reset link'}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">Back to sign in</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <React.Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-background" />}>
      <ForgotPasswordForm />
    </React.Suspense>
  );
}