export type DemoAuthRole = 'customer' | 'artisan' | 'admin';

export interface DemoUserRecord {
  id: string;
  name: string;
  email: string;
  mobile: string;
  city: string;
  role: DemoAuthRole;
  artisanStatus: 'none' | 'pending' | 'approved' | 'rejected';
  artisanId?: string;
  craft?: string;
  yearsOfExperience?: number;
  story?: string;
  photo?: string;
  verificationDocName?: string;
  verificationDocPreview?: string;
  password: string;
}

export const DEMO_USERS: DemoUserRecord[];
