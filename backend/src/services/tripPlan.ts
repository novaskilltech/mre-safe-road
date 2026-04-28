import { z } from 'zod';
import { TripPlanResponse } from '../types';
import { getModel } from './ai';

export const tripPlanSchema = z.object({
  originCountry: z.string().min(2),
  departureDate: z.string().min(4),
  passengers: z.string().regex(/^[0-9]+$/, 'passengers must be numeric'),
  vehicleType: z.string().min(2),
});

const SYSTEM_PROMPT = `Tu es l'IA Coach de sécurité pour MRE SafeRoad. 
Ton rôle est d'aider les Marocains résidant à l'étranger (MRE) à préparer leur voyage en voiture vers le Maroc.
Tu dois générer un plan de préparation personnalisé basé sur les détails fournis.
Réponds EXCLUSIVEMENT au format JSON avec la structure suivante :
{
  "summary": "Un court résumé du voyage (1-2 phrases)",
  "sections": [
    { "title": "Titre de la section", "items": ["élément 1", "élément 2"] }
  ],
  "tips": ["conseil 1", "conseil 2"]
}
Sois précis sur les aspects de sécurité, fatigue, et documents spécifiques au passage Espagne-Maroc.`;

export async function generateTripPlan(data: z.infer<typeof tripPlanSchema>): Promise<TripPlanResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return getMockPlan(data);
  }

  const model = getModel();
  const prompt = `Génère un plan de voyage pour : 
  - Pays de départ : ${data.originCountry}
  - Date : ${data.departureDate}
  - Passagers : ${data.passengers}
  - Véhicule : ${data.vehicleType}`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: SYSTEM_PROMPT }, { text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const responseText = result.response.text();
    const parsed = JSON.parse(responseText) as TripPlanResponse;
    return parsed;
  } catch (error) {
    console.error('Gemini API Error, falling back to mock:', error);
    return getMockPlan(data);
  }
}

function getMockPlan(data: z.infer<typeof tripPlanSchema>): TripPlanResponse {
  return {
    summary: `(MOCK) Trajet ${data.originCountry} → Maroc, départ ${data.departureDate}.`,
    sections: [
      {
        title: 'Documents (Mock)',
        items: ['Passeport', 'Carte Verte', 'Billets Bateau'],
      },
      {
        title: 'Sécurité (Mock)',
        items: ['Vérification pneus', 'Kit de secours'],
      },
    ],
    tips: ['Fais des pauses régulières.', 'Hydrate-toi bien.'],
  };
}
