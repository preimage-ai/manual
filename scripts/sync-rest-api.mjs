import { readFile, writeFile } from 'node:fs/promises';

// Explicit selection: new upstream routes require review before publication.
const operations = {
  '/workspace': ['get'],
  '/workspace/projects/{workspaceId}': ['get'],
  '/workspace/{workspaceId}/timeline': ['get'],
  '/workspace/stats/{workspaceId}': ['get'],
  '/workspace/users/{workspaceId}': ['get'],
  '/project': ['post'],
  '/project/{projectId}': ['get', 'patch', 'delete'],
  '/project/{projectId}/upload-url': ['post'],
  '/project/scans/{projectId}': ['get'],
  '/projects/{projectId}/floors': ['get'],
  '/scan': ['post', 'delete'],
  '/scan/{scanId}': ['get', 'put', 'delete'],
  '/scan/{scanId}/files': ['get'],
  '/scan/{scanId}/triggerProcessing': ['post'],
  '/scan/add-outputs': ['post'],
  '/scan/{scanId}/density-image': ['get'],
  '/scan/{scanId}/mark-as-uploaded': ['patch'],
  '/scan/{scanId}/move-to-project/{targetProjectId}': ['put'],
  '/scan/{scanId}/reports': ['get', 'post'],
  '/floor/{floorId}': ['patch', 'delete'],
  '/floor/{floorId}/update-metadata': ['patch'],
  '/workspaces/{workspaceId}/projects/{projectId}/transfers': ['post'],
  '/workspaces/{workspaceId}/projects/{projectId}/transfers/{transferId}': ['patch'],
  '/virtual-tour/{tourId}/reference-measurements': ['get', 'delete'],
};

const sourceUrl = 'https://api.preimage.ai/v2/api-docs/swagger-ui-init.js';
const output = new URL('../src/data/rest-openapi.json', import.meta.url);
const sourceFile = process.argv.indexOf('--source');
const response = sourceFile === -1 ? await fetch(sourceUrl) : null;
if (response && !response.ok) throw new Error(`Swagger source returned ${response.status}`);
const script = response ? await response.text() : await readFile(process.argv[sourceFile + 1], 'utf8');

// Extract JSON only; never execute the JavaScript served by the upstream page.
const match = /"swaggerDoc"\s*:\s*/.exec(script);
if (!match) throw new Error('Swagger configuration no longer contains swaggerDoc');
const start = match.index + match[0].length;
let depth = 0, quoted = false, escaped = false, end;
for (let i = start; i < script.length; i++) {
  const char = script[i];
  if (quoted) {
    if (escaped) escaped = false;
    else if (char === '\\') escaped = true;
    else if (char === '"') quoted = false;
  } else if (char === '"') quoted = true;
  else if (char === '{' || char === '[') depth++;
  else if ((char === '}' || char === ']') && --depth === 0) { end = i + 1; break; }
}
if (!end) throw new Error('Incomplete Swagger JSON');
const upstream = JSON.parse(script.slice(start, end));
if (upstream.openapi !== '3.0.0') throw new Error('Review the new OpenAPI version before syncing');
const auth = upstream.components?.securitySchemes?.bearerAuthToken;
if (auth?.type !== 'http' || auth?.scheme !== 'bearer') {
  throw new Error('Review changed REST authentication before syncing');
}

// Upstream examples can contain real record IDs. Use schema-generated examples.
function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (!value || typeof value !== 'object') return value;
  const result = Object.fromEntries(Object.entries(value)
    .filter(([key]) => !['example', 'examples', 'externalDocs'].includes(key) && !key.startsWith('x-'))
    .map(([key, item]) => [key, clean(item)]));
  if (result.type === 'boolean' && ['true', 'false'].includes(result.default)) {
    result.default = result.default === 'true';
  }
  return result;
}

const paths = {};
for (const [path, methods] of Object.entries(operations)) {
  paths[path] = {};
  const source = upstream.paths[path];
  if (!source) throw new Error(`Missing upstream path: ${path}`);
  if (source.parameters) paths[path].parameters = clean(source.parameters);
  for (const method of methods) {
    if (!source[method]) throw new Error(`Missing upstream operation: ${method} ${path}`);
    const operation = clean(source[method]);
    if (operation.tags?.some(tag => /staff|experimental/i.test(tag))) {
      throw new Error(`Restricted operation: ${method} ${path}`);
    }
    operation.operationId = `${method}_${path.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '')}`;
    paths[path][method] = operation;
  }
}
paths['/scan/{scanId}/mark-as-uploaded'].patch.summary = 'Mark scan files as uploaded';
paths['/workspaces/{workspaceId}/projects/{projectId}/transfers'].post.summary = 'Create a project transfer';
paths['/workspaces/{workspaceId}/projects/{projectId}/transfers/{transferId}'].patch.summary = 'Update a project transfer';

// Only copy components reachable from the selected operations and security scheme.
const components = { securitySchemes: { bearerAuthToken: clean(upstream.components.securitySchemes.bearerAuthToken) } };
const visited = new Set();
function collectRefs(value) {
  if (!value || typeof value !== 'object') return;
  if (value.$ref) {
    const ref = value.$ref;
    if (!ref.startsWith('#/components/')) throw new Error(`Unexpected external reference: ${ref}`);
    if (!visited.has(ref)) {
      visited.add(ref);
      const [, , kind, name] = ref.split('/');
      const component = upstream.components?.[kind]?.[name];
      if (!component) throw new Error(`Unresolved reference: ${ref}`);
      components[kind] ??= {};
      components[kind][name] = clean(component);
      collectRefs(components[kind][name]);
    }
  }
  Object.values(value).forEach(collectRefs);
}
collectRefs(paths);
const tags = [...new Set(Object.values(paths).flatMap(path =>
  Object.values(path).flatMap(operation => operation.tags ?? [])))];
const spec = {
  openapi: upstream.openapi,
  info: { title: 'Preimage REST API', version: upstream.info.version,
    description: 'Selected workspace, project, scan, report, and virtual tour operations. Authenticate with a REST bearer token.' },
  servers: [{ url: 'https://api.preimage.ai/v2' }],
  security: [{ bearerAuthToken: [] }],
  tags: tags.map(name => ({ name })),
  paths,
  components,
};
const serialized = JSON.stringify(spec, null, 2) + '\n';
if (/\/staff\/|\/experimental\/|FullCircle|@preimage\.ai|swagger\.io\/terms|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(serialized)) {
  throw new Error('Review unexpected internal metadata or record IDs before publishing');
}
await writeFile(output, serialized);
console.log(`Synced ${Object.values(operations).flat().length} operations from ${sourceUrl}`);
