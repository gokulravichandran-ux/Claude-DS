// Figma Plugin API script that produces figma/tokens.json.
// Run it in the Claude DS Figma file (Claude runs it through the Figma MCP use_figma tool during a sync),
// then save the returned JSON, pretty-printed, as figma/tokens.json and run `npm run tokens`.
// Verify the copy with figma/checksum.js (run in Figma) against `npm run tokens:checksum` (run here).
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const byId = Object.fromEntries(vars.map((v) => [v.id, v]));
const hex = (c) => {
  const h = (x) => Math.round(x * 255).toString(16).padStart(2, '0');
  return '#' + h(c.r) + h(c.g) + h(c.b) + (c.a !== undefined && c.a < 1 ? h(c.a) : '');
};
const val = (v, raw) => {
  if (raw && typeof raw === 'object' && raw.type === 'VARIABLE_ALIAS') return { alias: byId[raw.id]?.name };
  if (v.resolvedType === 'COLOR') return hex(raw);
  return raw;
};
const out = { file: figma.fileKey, exportedAt: new Date().toISOString(), collections: [], textStyles: [], effectStyles: [] };
for (const c of cols) {
  out.collections.push({
    name: c.name,
    modes: c.modes.map((m) => m.name),
    hidden: c.hiddenFromPublishing,
    variables: c.variableIds
      .map((id) => byId[id])
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((v) => ({
        name: v.name,
        type: v.resolvedType,
        values: Object.fromEntries(c.modes.map((m) => [m.name, val(v, v.valuesByMode[m.modeId])])),
        web: v.codeSyntax.WEB || null,
        scopes: v.scopes,
        description: v.description || '',
      })),
  });
}
for (const s of await figma.getLocalTextStylesAsync())
  out.textStyles.push({
    name: s.name,
    fontFamily: s.fontName.family,
    fontStyle: s.fontName.style,
    fontSize: s.fontSize,
    lineHeight: s.lineHeight.unit === 'PIXELS' ? s.lineHeight.value : s.lineHeight.unit === 'PERCENT' ? s.lineHeight.value + '%' : 'auto',
    letterSpacing: s.letterSpacing.value,
    description: s.description || '',
    bound: Object.fromEntries(Object.entries(s.boundVariables || {}).map(([k, v]) => [k, byId[v.id]?.name])),
  });
for (const s of await figma.getLocalEffectStylesAsync())
  out.effectStyles.push({
    name: s.name,
    description: s.description || '',
    effects: s.effects.map((e) => ({
      type: e.type,
      color: e.color ? hex(e.color) : null,
      colorVar: e.boundVariables?.color ? byId[e.boundVariables.color.id]?.name : null,
      x: e.offset?.x ?? 0,
      y: e.offset?.y ?? 0,
      blur: e.radius,
      spread: e.spread ?? 0,
      visible: e.visible,
    })),
  });
return JSON.stringify(out);
