/* src/features/profile/types.ts */

export type UserType = 'STUDENT' | 'TEACHER' | 'ADMIN' | 'STAFF' | 'COORDINATOR';

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  institutionalEmail: string;
  personalEmail: string | null;
  phone: string | null;
  photoUrl: string | null;
  campusCode: string | null;
  careerCode: string | null;
  areaCode: string | null;
  userType: UserType;
  status: 'ACTIVE' | 'DISABLED';
}

export interface UpdateProfilePayload {
  firstName: string;
  lastName: string;
  personalEmail: string | null;
  phone: string | null;
  photoUrl: string | null;
  campusCode: string | null;
  careerCode: string | null;
  areaCode: string | null;
  userType: UserType;
}
