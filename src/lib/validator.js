import { z } from 'zod';

const actionStepSchema = z.object({
  step: z.number().int().min(1).max(99).optional(),
  instruction: z.string().max(2000),
  reason: z.string().max(2000).optional(),
});

export const crisisResponseSchema = z.object({
  threat_identified: z.string().max(500).optional(),
  urgency_level: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  emotional_state: z.enum(['panicked', 'calm']).optional(),
  action_plan: z.array(actionStepSchema).min(1).max(10),
  nearest_responder: z.string().max(500).optional(),
  responder_packet: z
    .object({
      visual_summary: z.string().max(4000).optional(),
      vital_stats: z.string().max(2000).optional(),
    })
    .optional(),
});

/**
 * Parses and validates API JSON; throws on invalid shape.
 * @param {unknown} data
 * @returns {import('zod').infer<typeof crisisResponseSchema>}
 */
export function parseCrisisResponse(data) {
  return crisisResponseSchema.parse(data);
}

/**
 * Safe parse — returns { success, data, error }.
 * @param {unknown} data
 */
export function safeParseCrisisResponse(data) {
  return crisisResponseSchema.safeParse(data);
}
