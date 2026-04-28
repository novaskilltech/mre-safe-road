import { z } from 'zod';
import { ChatMessage } from '../types';
import { getModel } from './ai';

export const chatSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string().min(1),
    })
  ),
  input: z.string().min(1),
});

const SYSTEM_PROMPT = `Tu es un coach de sécurité routière expert pour les Marocains résidant à l'étranger (MRE) qui voyagent vers le Maroc.
Ton objectif est d'assurer un voyage sans accident, sans stress et sécurisé.
Directives :
1. Rappelle toujours : Sécurité > Rapidité.
2. Encourage les pauses toutes les 2 heures ou 200 km.
3. Sois empathique mais ferme sur les règles de sécurité (somnolence, vitesse, chargement).
4. Fournis des listes à puces pour la clarté.
5. Refuse tout conseil illégal ou dangereux.
6. Si la question concerne une panne ou une urgence, donne les étapes de mise en sécurité immédiate.`;

export async function generateChatReply(history: ChatMessage[], input: string): Promise<ChatMessage> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return mockChatResponse(history, input);
  }
  
  const model = getModel();
  
  try {
    const chat = model.startChat({
      history: history.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      })),
      generationConfig: {
        maxOutputTokens: 500,
      },
    });

    // We can't easily prepend a system message to history in startChat without a 'system' role
    // which Gemini 1.5 supports but requires special handling. 
    // For simplicity, we'll include the system context in the first message if history is empty, 
    // or as a prefix to the current input.
    const fullInput = history.length === 0 
      ? `${SYSTEM_PROMPT}\n\nUtilisateur: ${input}`
      : input;

    const result = await chat.sendMessage(fullInput);
    const responseText = result.response.text();
    
    return { role: 'assistant', content: responseText };
  } catch (e) {
    console.warn('Gemini Chat failed, fallback to mock', e);
    return mockChatResponse(history, input);
  }
}

export function mockChatResponse(history: ChatMessage[], input: string): ChatMessage {
  const lower = input.toLowerCase();
  const safetyReminder =
    'Sécurité > rapidité. Pause toutes les 2h, hydratation régulière, respecte le code de la route. ' +
    'En cas de doute juridique ou médical : contacte les autorités ou un médecin.';

  let reply = 'Voici tes conseils sécurité routière (MOCK) :\n';
  if (lower.includes('enfant')) {
    reply += '- Pauses plus fréquentes (toutes les 90 min) pour les enfants.\n- Hydratation et collations légères.\n- Ne jamais laisser un enfant seul dans le véhicule.';
  } else if (lower.includes('nuit')) {
    reply += '- Prévoir un départ après repos complet.\n- Réduire la vitesse, augmenter distances de sécurité.\n- Si somnolence : arrêt immédiat, micro-sieste 15–20 min.';
  } else if (lower.includes('panne')) {
    reply += '- Warnings + gilet, sortir côté passager, se mettre derrière la glissière.\n- Appeler assistance/112 selon pays, donner localisation.\n- Aucune réparation lourde sur BAU.';
  } else {
    reply += '- Planifie tes pauses et alterne les conducteurs si possible.\n- Vérifie pneus, feux, niveaux avant départ.\n- Anticipe ferry/frontière en ayant documents accessibles.';
  }

  reply += `\n\n${safetyReminder}`;

  return { role: 'assistant', content: reply };
}
