function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// General structural diff: object-key order is ignored; array order is retained
// except for workflow.nodes, which compareWorkflows maps by unique node ID.
function semanticDiff(before, after, path = '$') {
  if (Object.is(before, after)) return [];
  if (typeof before !== typeof after || before === null || after === null) return [path];
  if (Array.isArray(before) || Array.isArray(after)) {
    if (!Array.isArray(before) || !Array.isArray(after)) return [path];
    const differences = before.length === after.length ? [] : [path + '.length'];
    const count = Math.min(before.length, after.length);
    for (let i = 0; i < count; i += 1) differences.push(...semanticDiff(before[i], after[i], `${path}[${i}]`));
    return differences;
  }
  if (isObject(before) || isObject(after)) {
    if (!isObject(before) || !isObject(after)) return [path];
    const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort();
    return keys.flatMap((key) => semanticDiff(before[key], after[key], path + '.' + key));
  }
  return [path];
}

function webhookInfo(workflow) {
  return workflow.nodes.filter((item) => item.webhookId || /webhook|telegram/i.test(item.type)).map((item) => ({
    node_id: item.id,
    node_name: item.name,
    type: item.type,
    webhookId: item.webhookId || null,
  })).sort((a, b) => a.node_id.localeCompare(b.node_id));
}

function nodeMap(nodes) {
  const map = new Map();
  const problems = [];
  if (!Array.isArray(nodes)) return { map, problems: ['nodes is not an array'] };
  nodes.forEach((node, index) => {
    const id = node && node.id;
    if (!id) {
      problems.push(`nodes[${index}] has no id`);
      return;
    }
    if (map.has(id)) problems.push(`duplicate node id: ${id}`);
    else map.set(id, node);
  });
  return { map, problems };
}

function compareWorkflows(before, after) {
  const differences = [];
  const add = (category, path, node) => differences.push({
    category,
    path,
    ...(node ? { node_id: node.id || null, node_name: node.name || null } : {}),
  });
  for (const [field, category] of [['id', 'workflow_id'], ['name', 'name'], ['active', 'active']]) {
    if (!Object.is(before[field] ?? null, after[field] ?? null)) add(category, field);
  }
  for (const [field, category] of [['connections', 'connections'], ['settings', 'settings']]) {
    const paths = semanticDiff(before[field] || {}, after[field] || {}, field);
    paths.forEach((path) => add(category, path));
  }

  const beforeNodes = nodeMap(before.nodes);
  const afterNodes = nodeMap(after.nodes);
  beforeNodes.problems.forEach((path) => add('node_identity', 'before.' + path));
  afterNodes.problems.forEach((path) => add('node_identity', 'after.' + path));
  const ids = [...new Set([...beforeNodes.map.keys(), ...afterNodes.map.keys()])].sort();
  for (const id of ids) {
    const beforeNode = beforeNodes.map.get(id);
    const afterNode = afterNodes.map.get(id);
    if (!beforeNode) { add('node_missing', 'after.nodes.' + id, afterNode); continue; }
    if (!afterNode) { add('node_missing', 'before.nodes.' + id, beforeNode); continue; }

    // Credentials are a dedicated acceptance category, not hidden inside a node blob.
    const credentialPaths = semanticDiff(beforeNode.credentials || null, afterNode.credentials || null, 'credentials');
    credentialPaths.forEach((path) => add('credentials', path, beforeNode));

    const { credentials: beforeCredentials, ...beforeRest } = beforeNode;
    const { credentials: afterCredentials, ...afterRest } = afterNode;
    const nodePaths = semanticDiff(beforeRest, afterRest, 'node');
    nodePaths.forEach((path) => add('node', path, beforeNode));
  }

  const webhookPaths = semanticDiff(webhookInfo(before), webhookInfo(after), 'webhooks');
  webhookPaths.forEach((path) => add('webhooks', path));
  const byCategory = {};
  for (const item of differences) byCategory[item.category] = (byCategory[item.category] || 0) + 1;
  return { equal: differences.length === 0, differences, byCategory };
}

module.exports = { semanticDiff, compareWorkflows, webhookInfo };
