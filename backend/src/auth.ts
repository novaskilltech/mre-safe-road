import { randomBytes } from 'crypto';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export type Session = { userId: string; token: string };

const memorySessions = new Map<string, Session>();

export async function createAnonSession(): Promise<Session> {
  const token = randomBytes(24).toString('hex');
  
  // Création de l'utilisateur anonyme si non existant via db.ts
  // Ici on simplifie en créant directement
  const user = await prisma.user.create({
    data: { 
      anonToken: `anon_${randomBytes(4).toString('hex')}`
    }
  });

  await prisma.session.create({
    data: {
      token,
      userId: user.id
    }
  });

  const session = { userId: user.id, token };
  memorySessions.set(token, session);
  return session;
}

export async function getSession(token?: string): Promise<Session | null> {
  if (!token) return null;
  const mem = memorySessions.get(token);
  if (mem) return mem;

  const dbSession = await prisma.session.findUnique({
    where: { token },
    include: { user: true }
  });

  if (dbSession) {
    const session = { userId: dbSession.userId, token };
    memorySessions.set(token, session);
    return session;
  }
  
  return null;
}
