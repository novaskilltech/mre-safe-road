import { describe, it, expect, beforeAll } from 'vitest';
import { createAnonSession, getSession } from '../auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Auth Service', () => {
  it('should create an anonymous session', async () => {
    const session = await createAnonSession();
    expect(session.token).toBeDefined();
    expect(session.userId).toBeDefined();
  });

  it('should retrieve an existing session', async () => {
    const session = await createAnonSession();
    const retrieved = await getSession(session.token);
    expect(retrieved).not.toBeNull();
    expect(retrieved?.userId).toBe(session.userId);
  });

  it('should return null for invalid token', async () => {
    const retrieved = await getSession('invalid-token');
    expect(retrieved).toBeNull();
  });
});
