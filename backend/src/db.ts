import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function createAnonUser(): Promise<{ id: string; anonToken: string }> {
  const token = `anon_${Math.random().toString(36).slice(2, 10)}`;
  const user = await prisma.user.create({ 
    data: { 
      anonToken: token,
      // On initialise une check-list vide par défaut pour éviter les erreurs de lecture
      checklists: {
        create: {
          label: 'default',
          items: [],
        }
      }
    } 
  });
  return { id: user.id, anonToken: token };
}

export async function listVehicles(userId: string) {
  return prisma.vehicle.findMany({ 
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });
}

export async function addVehicle(userId: string, data: { label: string; type: string; fuel: string; plate?: string | null }) {
  return prisma.vehicle.create({ 
    data: { 
      ...data, 
      plate: data.plate ?? null, 
      userId 
    } 
  });
}

export async function saveChecklist(userId: string, vehicleId: string | undefined, payload: unknown) {
  // On utilise un ID stable pour la check-list par défaut ou par véhicule
  const checklistId = vehicleId ? `list_${userId}_${vehicleId}` : `list_${userId}_default`;
  
  return prisma.checklist.upsert({
    where: { id: checklistId },
    create: {
      id: checklistId,
      userId,
      vehicleId: vehicleId ?? null,
      items: payload as any,
      label: vehicleId ? `Vehicle ${vehicleId}` : 'Main Checklist',
    },
    update: { 
      items: payload as any,
      updatedAt: new Date() // Force l'update pour la Watchlist Race Condition
    },
  });
}

export async function getChecklist(userId: string, vehicleId?: string) {
  const checklistId = vehicleId ? `list_${userId}_${vehicleId}` : `list_${userId}_default`;
  
  return prisma.checklist.findUnique({ 
    where: { id: checklistId } 
  });
}
