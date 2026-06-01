import type { UserProfile } from '../entities/user';
import type { UpdateProfilePayload } from './inputs';

export interface IProfileRepository {
  getProfile(): Promise<UserProfile>;
  updateProfile(payload: UpdateProfilePayload): Promise<UserProfile>;
}
