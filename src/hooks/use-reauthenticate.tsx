import { createContext, useContext, useState } from 'react';

import { ReauthenticateModal } from '@/components/modals/reauthenticate-modal';

type ReauthenticateContextValue = {
  showReauthenticate: (pendingAction: () => void | Promise<void>, errorMessage?: string) => void;
  clearReauthenticate: () => void;
};

const ReauthenticateContext = createContext<ReauthenticateContextValue | null>(null);

export function ReauthenticateProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void | Promise<void>) | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const showReauthenticate = (action: () => void | Promise<void>, message?: string) => {
    setPendingAction(() => action);
    setErrorMessage(message ?? null);
    setIsOpen(true);
  };

  const clearReauthenticate = () => {
    setPendingAction(null);
    setErrorMessage(null);
    setIsOpen(false);
  };

  return (
    <ReauthenticateContext.Provider value={{ showReauthenticate, clearReauthenticate }}>
      {children}
      {isOpen && pendingAction && (
        <ReauthenticateModal
          open={isOpen}
          onOpenChange={(open) => {
            if (!open) clearReauthenticate();
          }}
          onSuccess={async () => {
            if (pendingAction) {
              await pendingAction();
            }
            clearReauthenticate();
          }}
          errorMessage={errorMessage}
        />
      )}
    </ReauthenticateContext.Provider>
  );
}

export function useReauthenticate() {
  const context = useContext(ReauthenticateContext);
  if (!context) {
    throw new Error('useReauthenticate must be used inside ReauthenticateProvider');
  }
  return context;
}
