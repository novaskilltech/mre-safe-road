import { API_BASE } from '../config/api';
import { apiFetch } from './apiClient';
import { Vehicle } from '../state/profileStore';

export async function fetchVehicles(): Promise<Vehicle[]> {
  const res = await apiFetch(`${API_BASE}/vehicles`);
  if (!res.ok) throw new Error('vehicles_fetch_failed');
  const data = await res.json();
  return data.vehicles as Vehicle[];
}

export async function createVehicle(payload: Omit<Vehicle, 'id'>): Promise<Vehicle> {
  const res = await apiFetch(`${API_BASE}/vehicles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('vehicles_create_failed');
  const data = await res.json();
  return data.vehicle as Vehicle;
}
