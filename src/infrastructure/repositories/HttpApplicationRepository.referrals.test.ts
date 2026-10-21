import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpApplicationRepository } from './HttpApplicationRepository';
import { path, stubFetch } from '../../test/fetchMock';

vi.mock('./session', () => ({ getAccessToken: () => 'tok-docente' }));
afterEach(() => { vi.unstubAllGlobals(); });

const repo = () => new HttpApplicationRepository();

describe('HttpApplicationRepository: referidos del docente', () => {
  it('lista mis referidos con estado y paginación', async () => {
    const calls = stubFetch({ content: [], page: 0, size: 9, totalElements: 0, totalPages: 0, first: true, last: true });
    await repo().listMyReferrals({ status: 'OBSERVED', page: 1, size: 9 });
    expect(path(calls[0])).toBe('/v1/applications/referrals/me?status=OBSERVED&page=1&size=9');
    expect(calls[0].headers.Authorization).toBe('Bearer tok-docente');
  });

  it('omite parámetros vacíos', async () => {
    const calls = stubFetch({ content: [] });
    await repo().listMyReferrals({});
    expect(path(calls[0])).toBe('/v1/applications/referrals/me');
  });

  it('pide el detalle de un referido', async () => {
    const calls = stubFetch({ id: 'r1', members: [], documents: [], reviews: [] });
    await repo().getMyReferralById('r1');
    expect(path(calls[0])).toBe('/v1/applications/referrals/r1');
  });

  it('crea un referido como multipart con la parte application (JSON) y file', async () => {
    const calls = stubFetch({ id: 'r1' });
    const file = new File(['pdf'], 'propuesta.pdf', { type: 'application/pdf' });
    await repo().submitTeacherReferral('ed1', { title: 'Riego', solution: 'IoT', campusCode: 'LIMA', problem: 'Agua', members: ['u1', 'u2'], file });
    expect(path(calls[0])).toBe('/v1/event-editions/ed1/applications/pitch-competition/teacher-referral');
    const form = calls[0].body as FormData;
    expect(form.get('file')).toBe(file);
    const part = form.get('application') as Blob;
    expect(JSON.parse(await part.text())).toEqual({ title: 'Riego', solution: 'IoT', campusCode: 'LIMA', problem: 'Agua', members: [{ userId: 'u1' }, { userId: 'u2' }] });
  });
});
