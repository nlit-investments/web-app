'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { FormField } from '@/components/forms/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/providers/i18n-provider';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth-store';

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

interface LoginFormProps {
  onSuccess?: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const { control, handleSubmit, formState } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setIsSubmitting(true);
    try {
      const result = await authService.login({
        email: values.email,
        password: values.password,
      });
      login(result.user, result.tokens);
      const displayName = result.user.name ?? result.user.email.split('@')[0];
      toast.success(t('auth.loginSuccessful'), {
        description: `${t('auth.welcomeBackMessage')}, ${displayName}!`,
      });
      if (onSuccess) {
        onSuccess();
      } else {
        router.push(result.user.isAdmin ? '/dashboard' : '/plans');
      }
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t('auth.invalidCredentials');
      toast.error(t('auth.loginFailed'), { description: message, duration: Infinity });
    } finally {
      setIsSubmitting(false);
    }
  }

  const passwordError = formState.errors.password?.message;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1">
        <FormField
          control={control}
          name="email"
          label={t('common.emailAddress')}
          placeholder="name@company.com"
          type="email"
        />
      </div>

      <div className="space-y-1">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">{t('common.password')}</Label>
          </div>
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
                    placeholder="Enter your password"
                    error={!!error}
                    value={field.value ?? ''}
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
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </>
              )}
            />
          </div>
          {passwordError && (
            <p className="text-xs font-medium text-destructive">{passwordError}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end">
        {/* <label className="flex items-center gap-2 text-sm">
          <Controller
            control={control}
            name="rememberMe"
            render={({ field }) => (
              <input
                type="checkbox"
                checked={field.value}
                onChange={field.onChange}
                className="h-4 w-4 rounded border-input bg-background text-primary focus:ring-ring"
              />
            )}
          />
          <span className="text-muted-foreground">{t('common.rememberMe')}</span>
        </label> */}
        <a href="/forgot-password" className="text-sm font-medium text-primary hover:underline">
          {t('common.forgotPassword')}
        </a>
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting} size="lg">
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t('common.signingIn')}
          </>
        ) : (
          <>{t('common.signIn')}</>
        )}
      </Button>
    </form>
  );
}
