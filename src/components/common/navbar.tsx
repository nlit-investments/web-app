'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { Bell, Loader2, Menu, User } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';

import { LanguageSwitcher } from '@/components/common/language-switcher';
import { ChangeCurrencyModal } from '@/components/modals/change-currency-modal';
import { ChangePasswordModal } from '@/components/modals/change-password-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/providers/i18n-provider';
import { authService } from '@/services/auth.service';
import { notificationService } from '@/services/notification.service';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore } from '@/stores/ui-store';

interface NavbarProps {
  className?: string;
}

function formatNotificationDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : formatDistanceToNow(date, { addSuffix: true });
}

export function Navbar({ className }: NavbarProps) {
  const { toggleSidebar } = useUIStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [changePasswordOpen, setChangePasswordOpen] = React.useState(false);
  const [changeCurrencyOpen, setChangeCurrencyOpen] = React.useState(false);
  const [deleteAccountOpen, setDeleteAccountOpen] = React.useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = React.useState('');
  const [contactOpen, setContactOpen] = React.useState(false);
  const [contactMessage, setContactMessage] = React.useState('');
  const [showContactConfirm, setShowContactConfirm] = React.useState(false);

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationService.listNotifications,
    enabled: isAuthenticated,
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: notificationService.getUnreadCount,
    enabled: isAuthenticated,
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: notificationService.markAllAsRead,
    onSuccess: () => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
        queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] }),
      ]);
    },
    onError: (error) => {
      toast.error('Failed to mark notifications as read', {
        description: error instanceof Error ? error.message : undefined,
      });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: authService.deleteAccount,
    onSuccess: () => {
      logout();
      queryClient.clear();
      setDeleteAccountOpen(false);
      setDeleteConfirmation('');
      toast.success('Your account has been deleted.');
      router.push('/login');
    },
    onError: (error) => {
      toast.error('Unable to delete your account', {
        description: error instanceof Error ? error.message : undefined,
      });
    },
  });

  const markAllAsRead = () => {
    if (unreadCount > 0) {
      markAllAsReadMutation.mutate();
    }
  };

  // only for dynamic pages in standalone mode
  // useEffect(() => {
  //   // after jwt expires, document.cookie is set to '' automatically somewhere
  //   if (
  //     isAuthenticated &&
  //     (!document.cookie || !document.cookie.includes('nlit_access_token'))
  //   ) {
  //     logout();
  //   }
  // }, [isAuthenticated, logout]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60',
        className
      )}
    >
      <div className="flex h-16 items-center px-4 md:px-6">
        <Button
          variant="ghost"
          size="icon"
          className="mr-2 md:hidden"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Image
            src="/icons/icon-192.png"
            alt={siteConfig.name}
            width={32}
            height={32}
            className="h-8 w-8 rounded-lg object-contain"
          />
          <span className="hidden sm:inline-block">{siteConfig.name}</span>
        </Link>

        <nav className="ml-6 hidden items-center gap-6 md:flex">
          {siteConfig.navigation.main.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'text-sm font-medium transition-colors hover:text-primary',
                item.disabled && 'pointer-events-none opacity-50'
              )}
            >
              {item.title}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {isAuthenticated && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <Badge
                      variant="default"
                      className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center px-1 text-xs"
                    >
                      {unreadCount}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-[min(24rem,calc(100vw-2rem))] p-0"
              >
                <div className="flex items-center justify-between border-b px-4 py-3">
                  <span className="font-semibold">Notifications</span>
                  {unreadCount > 0 && (
                    <Badge variant="secondary" className="h-6 px-2">
                      {unreadCount} unread
                    </Badge>
                  )}
                </div>

                <div className="max-h-[28rem] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <DropdownMenuItem
                        key={notification.id}
                        onSelect={() => router.push(`/plans/detail?id=${encodeURIComponent(notification.planId)}`)}
                        className={cn(
                          'flex flex-col items-stretch gap-1 px-4 py-3',
                          !notification.readAt && 'bg-accent/50'
                        )}
                      >
                        <div className="flex min-w-0 items-start justify-between gap-3">
                          <span className="min-w-0 flex-1 truncate font-medium">
                            {notification.title}
                          </span>
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {formatNotificationDate(notification.scheduledAt)}
                          </span>
                        </div>
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                          {notification.body}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          {notification.assetName && (
                            <span className="truncate">{notification.assetName}</span>
                          )}
                          {notification.cycle > 0 && (
                            <span>
                              {notification.cycle} {notification.cycleUnit}
                            </span>
                          )}
                          {notification.cycleAmount > 0 && (
                            <span>
                              {notification.cycleAmount} {notification.cycleCurrency}
                            </span>
                          )}
                          <span>{notification.status}</span>
                        </div>
                      </DropdownMenuItem>
                    ))
                  )}
                </div>

                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={markAllAsRead}
                  disabled={unreadCount === 0 || markAllAsReadMutation.isPending}
                  className="justify-between"
                >
                  <span>
                    {markAllAsReadMutation.isPending
                      ? 'Marking all as read...'
                      : 'Mark all as read'}
                  </span>
                  {markAllAsReadMutation.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <ThemeToggle />
          <LanguageSwitcher />

          {!isAuthenticated && (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link href="/login">{t('common.signIn')}</Link>
              </Button>
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link href="/register">{t('common.getStarted')}</Link>
              </Button>
            </>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={t('common.userMenu')}>
                <User className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {isAuthenticated && user ? (
                <>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user.name ?? user.email.split('@')[0]}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    {/* <DropdownMenuItem>
                      <span>{t('common.profile')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <span>{t('common.settings')}</span>
                    </DropdownMenuItem> */}
                    <DropdownMenuItem onSelect={() => setChangeCurrencyOpen(true)}>
                      <span>{t('auth.changeCurrency')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setChangePasswordOpen(true)}>
                      <span>{t('auth.changePassword')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => setDeleteAccountOpen(true)}
                      className="text-destructive focus:text-destructive"
                    >
                      <span>{t('common.deleteAccount')}</span>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setContactOpen(true)}
                  >
                    <span>{t('common.contact')}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={async () => {
                      await authService.logout();
                      logout();
                      router.push('/login');
                    }}
                  >
                    <span>{t('common.logOut')}</span>
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem asChild>
                    <Link href="/login">{t('common.signIn')}</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/register">{t('common.createAccount')}</Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <ChangeCurrencyModal
        open={changeCurrencyOpen}
        onOpenChange={setChangeCurrencyOpen}
      />
      <ChangePasswordModal
        open={changePasswordOpen}
        onOpenChange={setChangePasswordOpen}
      />
      <Dialog
        open={deleteAccountOpen}
        onOpenChange={(open) => {
          if (deleteAccountMutation.isPending) return;
          setDeleteAccountOpen(open);
          if (!open) setDeleteConfirmation('');
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('common.deleteAccountTitle')}</DialogTitle>
            <DialogDescription>
              {t('common.deleteAccountDescription')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label htmlFor="delete-account-confirmation" className="text-sm font-medium">
              {t('common.confirmDeleteAccount')}
            </label>
            <input
              id="delete-account-confirmation"
              type="email"
              autoComplete="off"
              value={deleteConfirmation}
              onChange={(event) => setDeleteConfirmation(event.target.value)}
              placeholder={user?.email}
              className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={deleteAccountMutation.isPending}
              onClick={() => setDeleteAccountOpen(false)}
            >
              {t('common.cancel')}
            </Button>
            <Button
              variant="destructive"
              disabled={
                !user?.email ||
                deleteConfirmation.trim().toLowerCase() !== user.email.trim().toLowerCase() ||
                deleteAccountMutation.isPending
              }
              onClick={() => deleteAccountMutation.mutate(deleteConfirmation.trim())}
            >
              {deleteAccountMutation.isPending
                ? t('common.deletingAccount')
                : t('common.permanentlyDeleteAccount')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={contactOpen}
        onOpenChange={(open) => {
          if (contactMessage.trim() && !open) {
            setShowContactConfirm(true);
          } else {
            setContactOpen(open);
            if (!open) setContactMessage('');
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('common.contact')}</DialogTitle>
            <DialogDescription>
              {t('common.contactDescription')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label htmlFor="contact-message" className="text-sm font-medium">
              {t('common.message')}
            </label>
            <textarea
              id="contact-message"
              value={contactMessage}
              onChange={(event) => setContactMessage(event.target.value)}
              placeholder={t('common.messagePlaceholder')}
              className="min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                if (contactMessage.trim()) {
                  setShowContactConfirm(true);
                } else {
                  setContactOpen(false);
                  setContactMessage('');
                }
              }}
            >
              {t('common.cancel')}
            </Button>
            <Button
              onClick={() => {
                const mailtoLink = `mailto:support@example.com?subject=Support Request&body=${encodeURIComponent(contactMessage)}`;
                window.location.href = mailtoLink;
                setContactOpen(false);
                setContactMessage('');
              }}
            >
              {t('common.send')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={showContactConfirm}
        onOpenChange={setShowContactConfirm}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('common.discardMessage')}</DialogTitle>
            <DialogDescription>
              {t('common.discardMessageDescription')}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowContactConfirm(false);
                setContactOpen(false);
                setContactMessage('');
              }}
            >
              {t('common.discard')}
            </Button>
            <Button
              onClick={() => {
                setShowContactConfirm(false);
              }}
            >
              {t('common.keepEditing')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
