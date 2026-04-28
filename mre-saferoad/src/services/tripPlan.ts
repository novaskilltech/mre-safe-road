import { TripForm } from '../state/tripStore';
import { API_BASE } from '../config/api';
import { apiFetch } from './apiClient';

export type TripPlanSection = {
  title: string;
  items: string[];
};

export type TripPlanResponse = {
  summary: string;
  sections: TripPlanSection[];
  tips: string[];
};

// Mock backend call that would be replaced by a real API request
export async function generateTripPlan(form: TripForm): Promise<TripPlanResponse> {
  try {
    const res = await apiFetch(`${API_BASE}/trip-plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (!res.ok) throw new Error('backend_error');
    return (await res.json()) as TripPlanResponse;
  } catch (e) {
    console.warn('Falling back to local mock trip plan', e);
    return {
      summary: `Trajet ${form.originCountry} → Maroc, départ ${form.departureDate}, ${form.passengers} passagers, véhicule ${form.vehicleType}.`,
      sections: [
        {
          title: 'Documents à vérifier',
          items: [
            'Carte grise, assurance valide, contrôle technique',
            'Passeports/CI, permis, carte verte',
            'Billets bateau, attestations assistance/rapatriement',
          ],
        },
        {
          title: 'Points de contrôle véhicule',
          items: [
            'Pneus : pression + roue de secours/kit anti-crevaison',
            'Freins, feux/clignotants, essuie-glaces + lave-glace',
            'Niveaux : huile, liquide refroidissement, frein',
          ],
        },
        {
          title: 'Organisation & repos',
          items: [
            'Pause toutes les 2h/200 km, hydratation régulière',
            'Prévoir conducteur relais si possible',
            'Préparer eau/snacks, charger téléphones/powerbanks',
          ],
        },
      ],
      tips: [
        'Sécurité > rapidité : ajuste ton horaire pour éviter la fatigue.',
        'Anticipe le passage bateau : billets et horaires accessibles offline.',
        'Sauvegarde le plan et la check-list sur cet appareil.',
      ],
    };
  }
}
