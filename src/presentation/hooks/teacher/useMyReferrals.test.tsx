import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const fns = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock('@infrastructure/di/container', () => ({
  container: { applications: { listReferrals: { execute: fns.list } } },
}));

import { ApiClientError } from '@shared/errors';
import { useMyReferrals } from './useMyReferrals';

beforeEach(() => vi.clearAllMocks());

describe('useMyReferrals', () => {
  it('carga los referidos del docente', async () => {
    fns.list.mockResolvedValue({ content: [{ id: 'r1', title: 'EcoLab', status: 'SUBMITTED', originType: 'TEACHER_REFERRAL' }], page: 0, size: 20, totalElements: 1, totalPages: 1, first: true, last: true });
    const { result } = renderHook(() => useMyReferrals());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.referrals.map((r) => r.id)).toEqual(['r1']);
    expect(result.current.error).toBeNull();
  });

  it('muestra el mensaje del backend si falla', async () => {
    fns.list.mockRejectedValue(new ApiClientError('Sin permiso para ver referidos', 403));
    const { result } = renderHook(() => useMyReferrals());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.referrals).toEqual([]);
    expect(result.current.error).toBe('Sin permiso para ver referidos');
  });
});
