// Value objects de identidad de usuario (primitivas de dominio inmutables).
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'DISABLED' | 'PENDING';
export type UserType = 'STUDENT' | 'TEACHER' | 'ADMIN' | 'STAFF' | 'COORDINATOR';
export type UserProvider = 'LOCAL' | 'GOOGLE';
