import { API_BASE } from '../config/api';
import { apiFetch } from './apiClient';
import { ChecklistRecord } from '../state/checklistStore';

export async function saveChecklistRemote(vehicleId: string | undefined, items: ChecklistRecord) {
  const res = await apiFetch(`${API_BASE}/checklist`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ vehicleId, items }),
  });
  if (!res.ok) throw new Error('checklist_save_failed');
  return res.json();
}

export async function fetchChecklistRemote(vehicleId?: string): Promise<ChecklistRecord | null> {
  const url = new URL(`${API_BASE}/checklist`);
  if (vehicleId) url.searchParams.set('vehicleId', vehicleId);
  const res = await apiFetch(url.toString());
  if (!res.ok) throw new Error('checklist_fetch_failed');
  const data = await res.json();
  return (data.checklist?.items as ChecklistRecord) ?? null;
}
