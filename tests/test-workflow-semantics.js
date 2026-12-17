const assert = require('assert');
const { compareWorkflows } = require('../lib/workflow-semantics.js');

let passed = 0;
function check(name, condition) {
  assert(condition, name);
  passed += 1;
}
function clone(value) { return JSON.parse(JSON.stringify(value)); }
function reverseObjectKeys(value) {
  if (Array.isArray(value)) return value.map(reverseObjectKeys);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().reverse().map((key) => [key, reverseObjectKeys(value[key])]));
  }
  return value;
}
function fixture() {
  return {
    id: 'workflow-fixture',
    name: 'Semantic fixture',
    active: true,
    nodes: [
      {
        id: 'node-a', name: 'Webhook', type: 'n8n-nodes-base.webhook', webhookId: 'hook-a',
        parameters: { path: 'demo', jsCode: 'return [];' },
        credentials: { telegramApi: { id: 'credential-a', name: 'Credential A' } },
      },
      {
        id: 'node-b', name: 'Evidence', type: 'n8n-nodes-base.code',
        parameters: { jsCode: 'return [{ json: {} }];', options: { deterministic: true } },
      },
    ],
    connections: { 'node-a': { main: [[{ node: 'node-b', type: 'main', index: 0 }]] } },
    settings: { executionOrder: 'v1', timezone: 'UTC' },
  };
}

const before = fixture();
const normalized = reverseObjectKeys(before);
normalized.nodes.reverse();
check('reordered nodes and object keys are semantically equal', compareWorkflows(before, normalized).equal);

const mutations = [
  ['jsCode change', 'node', (w) => { w.nodes.find((n) => n.id === 'node-b').parameters.jsCode += '\n// real change'; }],
  ['connection change', 'connections', (w) => { w.connections['node-a'].main[0][0].node = 'other-node'; }],
  ['credential change', 'credentials', (w) => { w.nodes.find((n) => n.id === 'node-a').credentials.telegramApi.id = 'other-credential'; }],
  ['webhook ID change', 'webhooks', (w) => { w.nodes.find((n) => n.id === 'node-a').webhookId = 'other-hook'; }],
  ['active state change', 'active', (w) => { w.active = false; }],
  ['settings change', 'settings', (w) => { w.settings.timezone = 'Europe/Moscow'; }],
  ['extra node', 'node_missing', (w) => { w.nodes.push({ id: 'node-c', name: 'Unexpected', parameters: {} }); }],
  ['duplicate node ID', 'node_identity', (w) => { w.nodes.push(clone(w.nodes[0])); }],
  ['missing node', 'node_missing', (w) => { w.nodes.splice(1, 1); }],
];
for (const [name, category, mutate] of mutations) {
  const after = clone(normalized);
  mutate(after);
  const result = compareWorkflows(before, after);
  check(name + ' is rejected', !result.equal && result.differences.some((item) => item.category === category));
}

const arrayOrder = clone(before);
arrayOrder.settings.retrySequence = [1, 2, 3];
const arrayReordered = clone(arrayOrder);
arrayReordered.settings.retrySequence.reverse();
check('array order outside workflow.nodes remains significant', !compareWorkflows(arrayOrder, arrayReordered).equal);

console.log(JSON.stringify({ status: 'PUBLIC OFFLINE COMPARATOR TEST PASS', tests: passed, network_write_performed: false }));
