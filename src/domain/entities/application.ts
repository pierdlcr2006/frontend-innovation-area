// Entidades del agregado Postulaciones (project applications / proposal review).

export type ApplicationStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'PRE_SELECTED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'CONVERTED_TO_PROJECT';

export type ApplicationOriginType = 'OPEN_CALL' | 'TEACHER_REFERRAL' | 'CHALLENGE';

export type ApplicationSummary = {
  id: string;
  title: string;
  originType: string;
  status: string;
  eventEditionId?: string | null;
  callId?: string | null;
  challengeId?: string | null;
  innovationLineCode?: string | null;
  campusCode?: string | null;
  careerCode?: string | null;
  applicantUserId?: string | null;
  teacherReferrerUserId?: string | null;
  memberCount: number;
  documentCount: number;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string | null;
};

export type ApplicationMember = {
  id: string;
  userId: string;
  createdAt: string;
};

export type ApplicationDocument = {
  id: string;
  fileName: string;
  fileUrl: string;
  contentType: string;
  fileSize: number;
  documentType?: string | null;
  uploadedBy: string;
  uploadedAt: string;
};

export type ApplicationReview = {
  id: string;
  reviewerId: string;
  decision: string;
  score?: number | null;
  comments?: string | null;
  reviewedAt: string;
};

export type ApplicationDetail = ApplicationSummary & {
  problem?: string | null;
  solution?: string | null;
  expectedImpact?: string | null;
  createdBy?: string | null;
  updatedBy?: string | null;
  members: ApplicationMember[];
  documents: ApplicationDocument[];
  reviews: ApplicationReview[];
};
