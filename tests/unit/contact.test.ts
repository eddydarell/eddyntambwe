import { describe, expect, it, vi } from 'vitest';
import { buildMailto, submitContact, validateContact, type ContactFields } from '../../src/modules/contact';

const valid: ContactFields = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  subject: 'Analytical engine',
  message: 'I would love to discuss distributed computation.'
};

describe('contact validation', () => {
  it('accepts a complete message', () => {
    expect(validateContact(valid)).toEqual({});
  });

  it('reports missing and malformed fields', () => {
    const errors = validateContact({ name: '', email: 'not-an-email', subject: '   ', message: 'hi' });
    expect(errors.name).toBeTruthy();
    expect(errors.email).toBeTruthy();
    expect(errors.subject).toBeTruthy();
    expect(errors.message).toContain('short');
  });

  it('rejects overlong fields', () => {
    const errors = validateContact({ ...valid, name: 'a'.repeat(101), subject: 'b'.repeat(151), message: 'c'.repeat(5001) });
    expect(errors.name).toContain('long');
    expect(errors.subject).toContain('long');
    expect(errors.message).toContain('long');
  });
});

describe('contact delivery', () => {
  it('builds an encoded mailto fallback', () => {
    const mailto = buildMailto({ ...valid, subject: 'Hello & goodbye?' });
    expect(mailto.startsWith('mailto:eddydarell@gmail.com?subject=')).toBe(true);
    expect(mailto).toContain(encodeURIComponent('Ada Lovelace'));
    expect(mailto).toContain(encodeURIComponent('Hello & goodbye?'));
  });

  it('uses mailto when no Web3Forms key is configured', async () => {
    const result = await submitContact(valid);
    expect(result.mode).toBe('mailto');
    expect(result.mailto).toBe(buildMailto(valid));
  });

  it('posts to Web3Forms when a key is configured', async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 }));
    const result = await submitContact(valid, { accessKey: 'test-key', fetchImpl: fetchImpl as unknown as typeof fetch });
    expect(result.mode).toBe('web3forms');
    expect(fetchImpl).toHaveBeenCalledOnce();
    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toMatchObject({ access_key: 'test-key', email: valid.email, subject: valid.subject });
  });

  it('falls back to mailto when Web3Forms rejects or throws', async () => {
    const rejected = vi.fn(async () => new Response(JSON.stringify({ success: false, message: 'bad key' }), { status: 200 }));
    const result = await submitContact(valid, { accessKey: 'bad', fetchImpl: rejected as unknown as typeof fetch });
    expect(result.mode).toBe('mailto');
    expect(result.error).toBe('bad key');
    expect(result.mailto).toBe(buildMailto(valid));

    const throwing = vi.fn(async () => { throw new Error('offline'); });
    const fallback = await submitContact(valid, { accessKey: 'key', fetchImpl: throwing as unknown as typeof fetch });
    expect(fallback.mode).toBe('mailto');
    expect(fallback.error).toBe('offline');
  });

  it('returns an error without delivering invalid input', async () => {
    const fetchImpl = vi.fn();
    const result = await submitContact({ ...valid, email: 'bad' }, { accessKey: 'key', fetchImpl: fetchImpl as unknown as typeof fetch });
    expect(result.error).toBeTruthy();
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
