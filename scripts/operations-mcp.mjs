import { createInterface } from 'node:readline';
import { isScenario, scenarios } from '../src/lib/operations/scenarios.ts';

const tool = {
  name: 'get_farm_scenario',
  description: 'Read one simulated AgriNexus farm incident and its suggested review. This does not access live equipment.',
  inputSchema: {
    type: 'object',
    properties: { scenario: { type: 'string', enum: Object.keys(scenarios) } },
    required: ['scenario'],
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
};
const supportedVersions = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

function respond(id, payload) {
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, ...payload }) + '\n');
}

for await (const line of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
  let request;
  try {
    request = JSON.parse(line);
  } catch {
    respond(null, { error: { code: -32700, message: 'Parse error' } });
    continue;
  }

  if (request?.jsonrpc !== '2.0' || typeof request.method !== 'string') {
    respond(null, { error: { code: -32600, message: 'Invalid request' } });
    continue;
  }
  const { id, method, params } = request;
  if (id === undefined) continue;

  switch (method) {
    case 'initialize':
      respond(id, { result: {
        protocolVersion: supportedVersions.includes(params?.protocolVersion)
          ? params.protocolVersion : supportedVersions[0],
        capabilities: { tools: {} },
        serverInfo: { name: 'agrinexus-operations', version: '0.1.0' },
      } });
      break;
    case 'ping':
      respond(id, { result: {} });
      break;
    case 'tools/list':
      respond(id, { result: { tools: [tool] } });
      break;
    case 'tools/call': {
      const scenario = params?.arguments?.scenario;
      if (params?.name !== tool.name || !isScenario(scenario)) {
        respond(id, { error: { code: -32602, message: 'Choose a listed tool and scenario.' } });
        break;
      }
      const data = { source: 'simulation', scenario, ...scenarios[scenario] };
      respond(id, { result: { content: [{ type: 'text', text: JSON.stringify(data) }] } });
      break;
    }
    default:
      respond(id, { error: { code: -32601, message: 'Method not found' } });
  }
}
