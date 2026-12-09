import knowledge from '../../knowledge-default.js';
import { resolvePan, type Inputs } from '../../pan/create/people-input.js';
import { displayPan, displayRules } from '../../pan/create/presentation.js';

const headers = { 'Cache-Control': 'private, no-store' };
const invalid = () => Response.json({ error: '请检查起课资料后重试。' }, { status: 400, headers });

function validInputs(value: unknown): value is Inputs {
  if (!value || typeof value !== 'object') return false;
  const input = value as Partial<Inputs>;
  return typeof input.datetime === 'string' && typeof input.birthDatetime === 'string' &&
    typeof input.gender === 'string' && Array.isArray(input.people) && input.people.length <= 10 &&
    input.people.every(person => person && typeof person.role === 'string' &&
      typeof person.gender === 'string' && typeof person.birth_datetime === 'string');
}

export async function POST(request: Request) {
  if (!knowledge.integrated) return new Response(null, { status: 404, headers });
  const origin = request.headers.get('origin');
  if ((origin && origin !== new URL(request.url).origin) ||
      request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return invalid();
  const body = request.body?.getReader();
  if (!body) return invalid();
  let input: unknown;
  try {
    const bytes = new Uint8Array(4096);
    let size = 0;
    for (;;) {
      const { done, value } = await body.read();
      if (done) break;
      if (size + value.length > bytes.length) {
        await body.cancel();
        return invalid();
      }
      bytes.set(value, size);
      size += value.length;
    }
    input = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
  } catch {
    return invalid();
  }
  if (!validInputs(input)) return invalid();
  const { pan, error } = resolvePan(input);
  return Response.json(pan ? { pan: displayPan(pan), rules: displayRules(knowledge.evaluate(pan), knowledge) } : { error },
    { status: pan ? 200 : 400, headers });
}
