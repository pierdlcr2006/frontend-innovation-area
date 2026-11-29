import type { UserProfile } from '@domain/entities/user';
import type { UpdateProfilePayload } from '@application/dtos';

export interface IProfileRepository {
  getProfile(): Promise<UserProfile>;
  updateProfile(payload: UpdateProfilePayload): Promise<UserProfile>;
}
