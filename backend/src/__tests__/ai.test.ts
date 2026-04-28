import { describe, it, expect, vi } from 'vitest';
import { generateTripPlan } from '../services/tripPlan';
import { generateChatReply } from '../services/chat';

describe('AI Services Integration', () => {
  it('generateTripPlan returns a valid structure (even if mock)', async () => {
    const plan = await generateTripPlan({
      originCountry: 'France',
      departureDate: '2026-07-01',
      passengers: '4',
      vehicleType: 'Car'
    });

    expect(plan).toHaveProperty('summary');
    expect(plan).toHaveProperty('sections');
    expect(plan.sections.length).toBeGreaterThan(0);
  });

  it('generateChatReply returns an assistant response', async () => {
    const reply = await generateChatReply([], 'Comment rouler de nuit ?');
    
    expect(reply.role).toBe('assistant');
    expect(reply.content.length).toBeGreaterThan(10);
  });
});
