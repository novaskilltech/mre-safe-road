import { API_BASE } from '../config/api';
import { apiFetch } from './apiClient';

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

let counter = 0;

export async function sendChatMessage(history: ChatMessage[], content: string): Promise<ChatMessage> {
  try {
    const res = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history.map(({ role, content: c }) => ({ role, content: c })), input: content }),
    });
    if (!res.ok) throw new Error('backend_error');
    const data = await res.json();
    counter += 1;
    return { id: `assistant-${counter}`, ...(data.message as { role: 'assistant'; content: string }) };
  } catch (e) {
    const lower = content.toLowerCase();
    const safetyReminder =
      'Sécurité > rapidité. Pause toutes les 2h, hydratation régulière, respecte le code de la route. ' +
      'En cas de doute juridique ou médical : contacte les autorités ou un médecin.';

    let reply = 'Voici tes conseils sécurité routière :\n';
    if (lower.includes('enfant')) {
      reply +=
        '- Pauses plus fréquentes (toutes les 90 min) pour les enfants.\n- Hydratation et collations légères.\n- Ne jamais laisser un enfant seul dans le véhicule.';
    } else if (lower.includes('nuit')) {
      reply +=
        '- Prévoir un départ après repos complet.\n- Réduire la vitesse, augmenter distances de sécurité.\n- Si somnolence : arrêt immédiat, micro-sieste 15–20 min.';
    } else if (lower.includes('panne')) {
      reply +=
        '- Warnings + gilet, sortir côté passager, se mettre derrière la glissière.\n- Appeler assistance/112 selon pays, donner localisation.\n- Aucune réparation lourde sur BAU.';
    } else {
      reply +=
        '- Planifie tes pauses et alterne les conducteurs si possible.\n- Vérifie pneus, feux, niveaux avant départ.\n- Anticipe ferry/frontière en ayant documents accessibles.';
    }

    reply += `\n\n${safetyReminder}`;

    return {
      id: `mock-assistant-${++counter}`,
      role: 'assistant',
      content: reply,
    };
  }
}
