import { apiRequest } from '@/lib/api/client';
import { type CoachResponse, CoachResponseSchema } from '@/schemas/coach';

export function askCoach(pokemonIds: number[]): Promise<CoachResponse> {
  return apiRequest('/api/team-coach', CoachResponseSchema, {
    method: 'POST',
    body: { pokemonIds },
  });
}
