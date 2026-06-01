import { apiRequest } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { UserProfile } from '@domain/entities/user';
import type { IProfileRepository } from '@application/ports/IProfileRepository';
import type { UpdateProfilePayload } from '@application/dtos';

export class HttpProfileRepository implements IProfileRepository {
  getProfile(): Promise<UserProfile> {
    return apiRequest<UserProfile>('/v1/users/me/profile', {
      method: 'GET',
      accessToken: getAccessToken(),
    });
  }

  updateProfile(payload: UpdateProfilePayload): Promise<UserProfile> {
    return apiRequest<UserProfile>('/v1/users/me/profile', {
      method: 'PUT',
      accessToken: getAccessToken(),
      body: payload,
    });
  }
}
