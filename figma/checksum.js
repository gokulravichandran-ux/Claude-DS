// Figma Plugin API script: checksum of every variable value, alias and code syntax.
// Must equal `npm run tokens:checksum` after saving a new snapshot, proving the copy is exact.
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const byId = Object.fromEntries(vars.map((v) => [v.id, v]));
const hex = (c) => {
  const h = (x) => Math.round(x * 255).toString(16).padStart(2, '0');
  return '#' + h(c.r) + h(c.g) + h(c.b) + (c.a !== undefined && c.a < 1 ? h(c.a) : '');
};
const lines = [];
for (const c of cols)
  for (const id of c.variableIds) {
    const v = byId[id];
    for (const m of c.modes) {
      const raw = v.valuesByMode[m.modeId];
      const s = raw && raw.type === 'VARIABLE_ALIAS' ? '@' + byId[raw.id].name : v.resolvedType === 'COLOR' ? hex(raw) : String(raw);
      lines.push(`${c.name}|${v.name}|${m.name}|${s}|${v.codeSyntax.WEB || ''}`);
    }
  }
lines.sort();
let h = 0;
const str = lines.join('\n');
for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
return { n: lines.length, h };
