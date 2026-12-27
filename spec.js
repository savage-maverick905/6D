/* Writes 6DL-SPEC.md from the engine's own schema: node spec.js */
const S = require('./6d-engine.js'), fs = require('fs');
const rows = Object.entries(S.schema).sort().map(([tag, a]) => `## <${tag}>\n\n${Object.keys(a?.attrs ?? a ?? {}).join(', ') || 'No attributes.'}\n`);
fs.writeFileSync('6DL-SPEC.md', '# 6DL element reference\n\nElements and their attributes. 6DL is parsed, never evaluated as JavaScript.\n\n' + rows.join('\n'));
