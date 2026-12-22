const fs = require('node:fs');
const d = require('../evidence/e1a-discovery.json');
const { workflow } = require('../.rest-build/src/replay');
const cat = {
  issueTypeId: '12',
  fields: d.fields.map((f) => ({
    ...f,
    label: f.name,
    kind: f.schema?.type,
    custom: f.schema?.custom,
    options: f.options ?? [],
    hasDefault: f.hasDefaultValue,
  })),
  statuses: d.statuses.map((x) => ({ id: x.id, label: x.name })),
};
const raw = fs.readFileSync(__dirname + '/../evidence/guarded-on.json', 'utf8');
const scope = { cloudId: 'test', projectId: '10', projectKey: 'LAB' };
function setup() {
  const rows = new Map(),
    issues = [],
    writes = [];
  const db = {
    get: async (k) => rows.get(k),
    list: async (prefix) => [...rows].filter(([k]) => k.startsWith(prefix)).map(([, v]) => v),
    claim: async (k, v) => {
      if (rows.has(k)) return false;
      rows.set(k, structuredClone(v));
      return true;
    },
    put: async (k, v) => rows.set(k, structuredClone(v)),
  };
  const request = async (path, method, body) => {
    let issue = issues.find((x) => x.id === path.split('/')[5]?.split('?')[0]);
    const response = (data) => ({ ok: true, status: 200, json: async () => structuredClone(data) });
    if (method) writes.push(method);
    if (method === 'POST') {
      const id = String(issues.length + 1);
      issue = {
        id,
        key: 'LAB-' + id,
        fields: {
          status: { id: '10009' },
          customfield_10058: null,
          priority: { id: '3' },
          duedate: null,
          ...body.fields,
        },
        history: [],
      };
      issues.push(issue);
      return response(issue);
    }
    if (!issue) return { ok: false, status: 404 };
    if (path.endsWith('/editmeta'))
      return response({
        fields: Object.fromEntries(
          cat.fields.map((f) => [f.key, { operations: ['set'], allowedValues: f.options }]),
        ),
      });
    if (path.includes('/changelog'))
      return response({ startAt: 0, total: issue.history.length, values: issue.history });
    if (method === 'PUT') {
      Object.assign(issue.fields, body.fields);
      const [fieldId, value] = Object.entries(body.fields)[0];
      issue.history.push({
        created: new Date().toISOString(),
        author: { accountId: 'test' },
        items: [{ fieldId, to: value.id, toString: value }],
      });
    }
    return response(issue);
  };
  const call = (p) => workflow(db, scope, request, async () => cat, p);
  return { rows, db, call, request, issues, writes };
}
module.exports = { setup, cat, raw, scope };
