/* Source edits for 6D Studio. Nodes come from SixD.parse and carry at/end offsets. */
(function (root) {
const tagEnd = (src, at) => { const re = /<[\w-]+(?:\s+[\w-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*\s*\/?>/y; re.lastIndex = at; return at + re.exec(src)[0].length; };
const uniqueId = (src, base) => { const stem = base.replace(/\d+$/, ''); let n = 1; while (src.includes(`id="${stem}${n}"`) || src.includes(`id='${stem}${n}'`)) n++; return stem + n; };
const Edit = {
  setAttr(src, node, key, value) {
    const end = tagEnd(src, node.at), re = new RegExp(`\\s${key}(\\s*=\\s*("[^"]*"|'[^']*'))?(?=[\\s/>])`, 'i');
    let tag = src.slice(node.at, end);
    const next = value === '' ? '' : ` ${key}="${value.replace(/"/g, '')}"`;
    tag = re.test(tag) ? tag.replace(re, () => next) : tag.replace(/\s*\/?>$/, close => next + close);
    return src.slice(0, node.at) + tag + src.slice(end);
  },
  remove: (src, node) => src.slice(0, node.at).replace(/[ \t]*$/, '') + src.slice(node.end).replace(/^\r?\n/, ''),
  duplicate(src, node) {
    let all = src;
    const copy = src.slice(node.at, node.end).replace(/\bid="([^"]*)"/g, (_, id) => { const fresh = uniqueId(all, id); all += `id="${fresh}"`; return `id="${fresh}"`; });
    return src.slice(0, node.end) + '\n  ' + copy + src.slice(node.end);
  },
  add(src, tag) {
    const close = Math.max(src.lastIndexOf('</scene>'), src.lastIndexOf('</model>'));
    if (close < 0) throw new Error('The root element needs a closing tag');
    return src.slice(0, close) + `  <${tag} id="${uniqueId(src, tag)}"/>\n` + src.slice(close);
  }
};
if (typeof module !== 'undefined') module.exports = Edit; else root.Edit = Edit;
})(globalThis);
