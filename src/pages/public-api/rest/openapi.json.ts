import spec from '../../../data/rest-openapi.json';

export function GET() {
  return new Response(JSON.stringify(spec, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
