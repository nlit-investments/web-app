'use client';

import { Bell, X, Settings } from 'lucide-react';
import { useEffect, useState } from 'react';

import { env } from '@/config/env';
import { useAuthStore } from '@/stores/auth-store';

interface NotificationPromptProps {
  onPermissionGranted?: () => void;
  onPermissionDenied?: () => void;
}

export function NotificationPrompt({
  onPermissionGranted,
  onPermissionDenied,
}: NotificationPromptProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [status, setStatus] = useState<'default' | 'granted' | 'denied'>('default');
  const {isAuthenticated, tokens} = useAuthStore((state) => state);

  useEffect(() => {
    if (isAuthenticated && "PushManager" in window && Notification.permission === "granted") {
      (async () => await subscribeToPush())();
    }
  }, [isAuthenticated]);

  const subscribeToPush = async () => {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service worker not supported');
      return;
    }

    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service worker registered');

      // Get VAPID public key from backend
      const response = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/web-push/vapidPublicKey`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokens?.accessToken}`,
          },
        });
      const data = await response.json();

      if (data.success && data.data) {
        const vapidPublicKey = data.data.key;
        const convertedVapidKey = urlBase64ToUint8Array(vapidPublicKey);

        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: convertedVapidKey as unknown as BufferSource,
        });

        // Send subscription to backend (requires authentication)
        await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/web-push/subscribe`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokens?.accessToken}`,
          },
          body: JSON.stringify({
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.toJSON().keys?.p256dh,
              auth: subscription.toJSON().keys?.auth,
            },
          }),
        });

        console.log('Push subscription saved', subscription);
      }
    } catch (err) {
      console.error('Push subscription failed:', err);
    }
  };

  const urlBase64ToUint8Array = (base64String: string): Uint8Array => {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const handleAllow = async () => {
    setIsVisible(false);

    if ('Notification' in window) {
      try {
        console.log('Requesting notification permission...');
        const permission = await Notification.requestPermission();
        setStatus(permission);
        console.log('Notification permission status:', permission);

        if (permission === 'granted') {
          await subscribeToPush();
          onPermissionGranted?.();
        } else if (permission === 'denied') {
          setShowSettings(true);
          onPermissionDenied?.();
        }
      } catch (err) {
        console.error('Permission request failed:', err);
        onPermissionDenied?.();
      }
    }
  };

  const handleDeny = () => {
    setIsVisible(false);
    onPermissionDenied?.();
  };

  const closeSettings = () => {
    setShowSettings(false);
  };

  useEffect(() => {
    // Only proceed if user is authenticated
    if (!isAuthenticated) return;

    // Check current permission status
    if ('Notification' in window) {
      setStatus(Notification.permission);

      // Show prompt if permission is default (not yet asked)
      if (Notification.permission === 'default') {
        const timer = setTimeout(() => {
          setIsVisible(true);
        }, 1000);
        return () => clearTimeout(timer);
      }

      // If already has permission, subscribe to push
      if (Notification.permission === 'granted') {
        subscribeToPush();
      }
    }
  }, [isAuthenticated]);

  if (!isVisible) return null;

  return (
    <>
      {/* Main notification prompt */}
      <div className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-3 rounded-lg border bg-background p-4 shadow-lg sm:bottom-8 sm:right-8">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Bell className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">Stay informed</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Get notified about your investment reminders and important updates.
            </p>
          </div>
          <button
            onClick={handleDeny}
            className="shrink-0 rounded-sm p-1 hover:bg-muted"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleDeny}
            className="flex-1 rounded-md px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            No thanks
          </button>
          <button
            onClick={handleAllow}
            className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Continue
          </button>
        </div>
      </div>

      {/* Settings modal for denied permissions */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 max-w-sm rounded-lg border bg-background p-6 shadow-lg">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
                <Settings className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <h3 className="font-semibold">Notifications blocked</h3>
                <p className="text-sm text-muted-foreground">
                  Enable notifications in your browser settings to receive updates.
                </p>
              </div>
            </div>
            <button
              onClick={closeSettings}
              className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
