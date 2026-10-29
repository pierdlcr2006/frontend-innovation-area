import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpProjectMessageRepository } from './HttpProjectMessageRepository';
import { path, stubFetch, stubFetchError } from '../../test/fetchMock';

vi.mock('./session', () => ({ getAccessToken: () => 'tok' }));
afterEach(() => { vi.unstubAllGlobals(); });
const repo = () => new HttpProjectMessageRepository();
const page = { content: [{ id: 'm1', projectId: 'p1', authorId: 'u1', authorName: 'Ana', text: 'Hola', createdAt: '2026-10-28T10:00:00Z', attachments: [] }], nextCursor: 'm1' };

describe('HttpProjectMessageRepository', () => {
  it('lista los últimos mensajes sin cursor', async () => {
    const calls = stubFetch(page);
    const result = await repo().list('p1', {});
    expect(path(calls[0])).toBe('/v1/projects/p1/messages');
    expect(calls[0].headers.Authorization).toBe('Bearer tok');
    expect(result.nextCursor).toBe('m1');
  });

  it('sondea con afterId y limit', async () => {
    const calls = stubFetch({ content: [], nextCursor: null });
    await repo().list('p1', { afterId: 'm1', limit: 20 });
    expect(path(calls[0])).toBe('/v1/projects/p1/messages?afterId=m1&limit=20');
  });

  it('envía texto como JSON', async () => {
    const calls = stubFetch(page.content[0], 201);
    await repo().send('p1', 'Hola');
    expect(path(calls[0])).toBe('/v1/projects/p1/messages');
    expect(calls[0].method).toBe('POST');
    expect(JSON.parse(String(calls[0].body))).toEqual({ text: 'Hola' });
  });

  it('con archivos envía multipart con text y files', async () => {
    const calls = stubFetch(page.content[0], 201);
    await repo().send('p1', 'Adjunto', [new File(['x'], 'a.pdf', { type: 'application/pdf' }), new File(['y'], 'b.png', { type: 'image/png' })]);
    const form = calls[0].body as FormData;
    expect(form).toBeInstanceOf(FormData);
    expect(form.get('text')).toBe('Adjunto');
    expect(form.getAll('files')).toHaveLength(2);
    expect(calls[0].headers['Content-Type']).toBeUndefined();
  });

  it('propaga el error de negocio del backend al enviar', async () => {
    stubFetchError(403, 'AUTH_FORBIDDEN', 'No tienes acceso a este chat');
    await expect(repo().send('p1', 'Hola')).rejects.toMatchObject({ status: 403 });
  });

  it('descarga un adjunto autenticado como blob', async () => {
    const calls = stubFetch('contenido');
    const blob = await repo().downloadAttachment('/api/v1/projects/p1/messages/m1/attachments/a1');
    expect(calls[0].url).toContain('/projects/p1/messages/m1/attachments/a1');
    expect(calls[0].headers.Authorization).toBe('Bearer tok');
    expect(blob).toBeInstanceOf(Blob);
  });
});
