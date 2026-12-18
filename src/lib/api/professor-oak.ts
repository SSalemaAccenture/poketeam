import { apiRequest } from '@/lib/api/client';
import {
  type OakRequest,
  type OakResponse,
  OakResponseSchema,
} from '@/schemas/professor-oak';

export function sendToProfessorOak(request: OakRequest): Promise<OakResponse> {
  return apiRequest('/api/professor-oak', OakResponseSchema, {
    method: 'POST',
    body: request,
  });
}
