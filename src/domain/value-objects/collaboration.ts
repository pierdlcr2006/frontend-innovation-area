// Value objects de equipos/colaboración.
export type TeamStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'DELETED' | string;
export type TeamInvitationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'EXPIRED' | string;
export type TeamInvitationRole = 'OWNER' | 'CO_OWNER' | 'MEMBER' | 'MENTOR' | 'REVIEWER' | 'OBSERVER' | string;
