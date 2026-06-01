import type { UserProfile } from '@domain/entities/user';
import type { IProfileRepository } from '@application/ports/IProfileRepository';
import type { UpdateProfilePayload } from '@application/dtos';

export class GetProfile {
  private readonly profileRepository: IProfileRepository;
  constructor(profileRepository: IProfileRepository) {
    this.profileRepository = profileRepository;
  }
  execute(): Promise<UserProfile> {
    return this.profileRepository.getProfile();
  }
}

export class UpdateProfile {
  private readonly profileRepository: IProfileRepository;
  constructor(profileRepository: IProfileRepository) {
    this.profileRepository = profileRepository;
  }
  execute(payload: UpdateProfilePayload): Promise<UserProfile> {
    return this.profileRepository.updateProfile(payload);
  }
}
