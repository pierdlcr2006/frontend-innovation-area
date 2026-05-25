export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
};

export type ProjectSearchParams = {
  search?: string;
  status?: string;
  innovationLineCode?: string;
  campusCode?: string;
  careerCode?: string;
  ownerId?: string;
  memberId?: string;
  mentorId?: string;
  tag?: string;
  createdFrom?: string;
  createdTo?: string;
  page?: number;
  size?: number;
  sort?: string;
};

export type ProjectSummaryResponse = {
  id: string;
  name: string;
  executiveSummary?: string | null;
  innovationLineId?: string | null;
  status?: string | null;
  visibility?: string | null;
  campusCode?: string | null;
  careerCode?: string | null;
  version?: number | null;
  tags?: string[] | null;
  createdBy?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type ProjectMemberResponse = {
  id: string;
  userId: string;
  role?: string | null;
  active?: boolean | null;
  joinedAt?: string | null;
  removedAt?: string | null;
};

export type ProjectStageResponse = {
  id: string;
  name: string;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  completed?: boolean | null;
  orderIndex?: number | null;
  createdBy?: string | null;
  createdAt?: string | null;
  completedAt?: string | null;
};

export type ProjectResponse = ProjectSummaryResponse & {
  description?: string | null;
  deleted?: boolean | null;
  updatedBy?: string | null;
  members?: ProjectMemberResponse[] | null;
  stages?: ProjectStageResponse[] | null;
};
