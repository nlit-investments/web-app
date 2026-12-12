export type UserRole = 'ADMIN' | 'MANAGER' | 'MEMBER' | 'VIEWER';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING' | 'SUSPENDED';

export interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  role?: UserRole;
  status?: UserStatus;
  department?: string;
  currency?: string;
  language?: string;
  emailVerified?: boolean;
  createdAt: string;
  updatedAt: string;
  isAdmin?: boolean;
}

export interface UserProfile extends User {
  phone?: string;
  bio?: string;
  preferences: {
    theme: 'light' | 'dark' | 'system';
    emailNotifications: boolean;
    slackNotifications: boolean;
  };
}
