export type NotificationStatus = 'PENDING' | 'PROCESSING' | 'SENT' | 'FAILED';

export interface Notification {
  id: string;
  title: string;
  body: string;
  scheduledAt: string;
  status: NotificationStatus;
  sentAt: string | null;
  readAt: string | null;
  createdAt: string;
  planId: string;
  assetName: string;
  cycle: number;
  cycleUnit: string;
  cycleAmount: number;
  cycleCurrency: string;
}
