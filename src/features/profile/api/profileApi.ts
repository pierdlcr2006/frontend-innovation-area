/* src/features/profile/api/profileApi.ts */
import { apiRequest } from '../../../lib/api';
import type { UserProfile, UpdateProfilePayload } from '../types';

export async function fetchProfile(accessToken: string): Promise<UserProfile> {
  return apiRequest<UserProfile>('/v1/users/me/profile', {
    method: 'GET',
    accessToken,
  });
}

export async function updateProfile(accessToken: string, payload: UpdateProfilePayload): Promise<UserProfile> {
  return apiRequest<UserProfile>('/v1/users/me/profile', {
    method: 'PUT',
    accessToken,
    body: payload,
  });
}
