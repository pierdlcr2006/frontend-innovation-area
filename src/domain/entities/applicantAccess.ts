export type ApplicantAccessRequest = {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  requestedAt: string;
  approvedAt: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
};
