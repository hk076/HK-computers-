import type { WeddingDatabase } from './wedding.ts';

export type Language = 'en' | 'hi';

export interface StandaloneAdminAccount {
  username: string;
  passwordHash: string;
  salt: string;
  setupComplete: boolean;
  updatedAt: string;
}

export interface ActivityLogEntry {
  id: string;
  actor: string;
  action: string;
  module: string;
  details: string;
  ip?: string;
  createdAt: string;
}

export interface NotificationEntry {
  id: string;
  type: 'enquiry' | 'quote' | 'security' | 'system' | 'testimonial';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

/**
 * Minimal database container expected by src/server/weddingRoutes.ts
 * for the standalone Wedding Invitation Studio application.
 */
export interface CmsDatabase {
  admin: StandaloneAdminAccount;
  activityLogs: ActivityLogEntry[];
  notifications: NotificationEntry[];
  wedding?: WeddingDatabase;
}
