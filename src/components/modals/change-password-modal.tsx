'use client';

import { Check, Eye, EyeOff, Loader2 } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/providers/i18n-provider';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores';

interface ChangePasswordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const strongPassword =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{}|;:,.<>?\\/]).+$/;

const criteria = [
  { label: 'At least 8 characters', test: (value: string) => value.length >= 8 },
  { label: 'One uppercase letter', test: (value: string) => /[A-Z]/.test(value) },
  { label: 'One lowercase letter', test: (value: string) => /[a-z]/.test(value) },
  { label: 'One number', test: (value: string) => /\d/.test(value) },
  { label: 'One special character', test: (value: string) => strongPassword.test(value) || /[!@#$%^&*()_+\-=[\]{}|;:,.<>?\\/]/.test(value) },
];

export function ChangePasswordModal({ open, onOpenChange }: ChangePasswordModalProps) {
  const { t } = useTranslation();
  const [oldPassword, setOldPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showOld, setShowOld] = React.useState(false);
  const [showNew, setShowNew] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);
  const { logout } = useAuthStore();

  const passwordValid = newPassword.length >= 8 && newPassword.length <= 100 && strongPassword.test(newPassword);
  const isSamePassword = Boolean(oldPassword && newPassword && oldPassword === newPassword);
  const passwordsMatch = newPassword === confirmPassword;
  const canSubmit = Boolean(oldPassword && passwordValid && !isSamePassword && passwordsMatch && !isSubmitting);

  function reset() {
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    setMessage(null);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    setIsSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const result = await authService.changePassword(oldPassword, newPassword);
      setMessage(result);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
      // Logout after successful password change
      logout();
      onOpenChange(false);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Password change failed');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!nextOpen) reset(); onOpenChange(nextOpen); }}>
      <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{t('auth.changePassword')}</DialogTitle>
        <DialogDescription>Update the password used to sign in to your account.</DialogDescription>
      </DialogHeader>
        <form onSubmit={submit} className="space-y-5">
          <PasswordField id="old-password" label="Current password" value={oldPassword} onChange={setOldPassword} visible={showOld} onToggle={() => setShowOld(!showOld)} />
          <div className="space-y-2">
            <PasswordField id="new-password" label="New password" value={newPassword} onChange={setNewPassword} visible={showNew} onToggle={() => setShowNew(!showNew)} />
            <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2" aria-live="polite">
              {criteria.map((criterion) => {
                const passes = criterion.test(newPassword);
                return <li key={criterion.label} className={cn('flex items-center gap-2 text-xs', passes ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground')}><Check className={cn('h-3.5 w-3.5', passes ? 'opacity-100' : 'opacity-25')} />{criterion.label}</li>;
              })}
            </ul>
          </div>
          <div className="space-y-2">
            <PasswordField id="confirm-password" label="Confirm new password" value={confirmPassword} onChange={setConfirmPassword} visible={showConfirm} onToggle={() => setShowConfirm(!showConfirm)} />
            {confirmPassword && !passwordsMatch && <p className="text-xs font-medium text-destructive">Passwords do not match</p>}
          </div>
          {isSamePassword && <p className="text-sm font-medium text-destructive">New password must be different from current password</p>}
          {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          {message && <p className="text-sm font-medium text-emerald-600">{message}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={!canSubmit}>{isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : 'Save password'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PasswordField({ id, label, value, onChange, visible, onToggle }: { id: string; label: string; value: string; onChange: (value: string) => void; visible: boolean; onToggle: () => void }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input id={id} type={visible ? 'text' : 'password'} value={value} onChange={(event) => onChange(event.target.value)} autoComplete="new-password" className="pr-10" />
        <Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 h-10 w-10" onClick={onToggle} aria-label={visible ? 'Hide password' : 'Show password'}>
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}
