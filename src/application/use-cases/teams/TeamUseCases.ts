import type { PageResponse } from '@shared/pagination';
import type {
  AdminTeamDetail,
  AdminTeamProjectLink,
  AdminTeamSummary,
  TeamActivity,
  TeamInvitation,
  TeamInvitationCandidate,
  TeamMember,
} from '@domain/entities/team';
import type { ITeamRepository } from '@domain/repositories/ITeamRepository';
import type {
  AdminTeamSearchParams,
  BulkInviteTeamMembersPayload,
  CreateTeamPayload,
  SearchUsersParams,
  UpdateTeamPayload,
} from '@domain/repositories/inputs';

export class SearchTeams {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(params: AdminTeamSearchParams, signal?: AbortSignal): Promise<PageResponse<AdminTeamSummary>> {
    return this.repo.searchTeams(params, signal);
  }
}

export class GetTeam {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string, signal?: AbortSignal): Promise<AdminTeamDetail> {
    return this.repo.getTeamById(teamId, signal);
  }
}

export class CreateTeam {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(payload: CreateTeamPayload): Promise<AdminTeamDetail> {
    return this.repo.createTeam(payload);
  }
}

export class UpdateTeam {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string, payload: UpdateTeamPayload): Promise<AdminTeamDetail> {
    return this.repo.updateTeam(teamId, payload);
  }
}

export class DeleteTeam {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string): Promise<void> {
    return this.repo.deleteTeam(teamId);
  }
}

export class ListTeamProjects {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string, signal?: AbortSignal): Promise<AdminTeamProjectLink[]> {
    return this.repo.listTeamProjects(teamId, signal);
  }
}

export class LinkTeamProject {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string, projectId: string): Promise<AdminTeamDetail> {
    return this.repo.linkTeamProject(teamId, projectId);
  }
}

export class UnlinkTeamProject {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string, projectId: string): Promise<AdminTeamDetail> {
    return this.repo.unlinkTeamProject(teamId, projectId);
  }
}

export class ListTeamInvitations {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string, signal?: AbortSignal): Promise<TeamInvitation[]> {
    return this.repo.listTeamInvitations(teamId, signal);
  }
}

export class SearchInvitationCandidates {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string, params: SearchUsersParams, signal?: AbortSignal): Promise<PageResponse<TeamInvitationCandidate>> {
    return this.repo.searchInvitationCandidates(teamId, params, signal);
  }
}

export class ListTeamMembers {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string, signal?: AbortSignal): Promise<TeamMember[]> {
    return this.repo.listTeamMembers(teamId, signal);
  }
}

export class UpdateTeamMemberRole {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string, userId: string, role: string): Promise<TeamMember> {
    return this.repo.updateTeamMemberRole(teamId, userId, role);
  }
}

export class RemoveTeamMember {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string, userId: string): Promise<void> {
    return this.repo.removeTeamMember(teamId, userId);
  }
}

export class InviteTeamMembersBulk {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string, payload: BulkInviteTeamMembersPayload): Promise<AdminTeamDetail> {
    return this.repo.inviteTeamMembersBulk(teamId, payload);
  }
}

export class CancelTeamInvitation {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string, invitationId: string): Promise<AdminTeamDetail> {
    return this.repo.cancelTeamInvitation(teamId, invitationId);
  }
}

export class GetTeamActivity {
  private readonly repo: ITeamRepository;
  constructor(repo: ITeamRepository) { this.repo = repo; }
  execute(teamId: string, signal?: AbortSignal): Promise<TeamActivity[]> {
    return this.repo.getTeamActivity(teamId, signal);
  }
}
