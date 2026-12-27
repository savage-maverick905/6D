/* Studio log: newest first, repeats counted, filters, copy, and tap an error to jump to its line. */
const Log = (() => {
  const items = []; let filter = 'all';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  function jump(line) {
    const text = document.getElementById('text'), before = text.value.split('\n').slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0);
    document.querySelector('#tabs [data-tab=code]')?.click();
    text.focus(); text.setSelectionRange(before, before + (text.value.split('\n')[line - 1] ?? '').length);
    text.scrollTop = Math.max(0, (line - 4) * 20); text.dispatchEvent(new Event('scroll'));
    document.getElementById('log').classList.remove('open');
  }
  function draw() {
    const box = document.getElementById('log'); if (!box) return;
    const bar = el('div', 'log-bar');
    for (const name of ['all', 'error', 'warn', 'info']) {
      const b = el('button', filter === name ? 'on' : '', name); b.onclick = e => { e.stopPropagation(); filter = name; draw(); }; bar.append(b);
    }
    const copy = el('button', '', 'copy'); copy.onclick = () => navigator.clipboard?.writeText(items.map(i => `${i.time} ${i.level} ${i.message}`).join('\n'));
    const clear = el('button', '', 'clear'); clear.onclick = e => { e.stopPropagation(); items.length = 0; draw(); };
    bar.append(copy, clear);
    const rows = items.filter(i => filter === 'all' || i.level === filter).map(i => {
      const row = el('div', 'log-row ' + i.level);
      row.append(el('small', '', `${i.time} · ${i.level}${i.line ? ' · line ' + i.line : ''}${i.count > 1 ? ' · ×' + i.count : ''}`), el('span', '', i.message));
      if (i.line) row.onclick = () => jump(i.line);
      return row;
    });
    box.replaceChildren(bar, ...(rows.length ? rows : [el('div', 'log-row', 'Nothing to show.')]));
    const summary = document.getElementById('logSummary');
    if (summary) {
      const errors = items.filter(i => i.level === 'error').length, warns = items.filter(i => i.level === 'warn').length;
      summary.textContent = `✖ ${errors}  ⚠ ${warns}  ${items[0]?.message ?? 'Ready'}`;
      summary.classList.toggle('bad', errors > 0);
    }
  }
  function add(message, level = 'info', line) {
    message = String(message);
    const last = items[0];
    if (last && last.message === message && last.level === level) last.count++;
    else items.unshift({ message, level, line, count: 1, time: new Date().toTimeString().slice(0, 8) });
    items.length = Math.min(items.length, 200); draw();
  }
  addEventListener('error', e => add(e.message, 'error'));
  addEventListener('unhandledrejection', e => add(e.reason?.message ?? e.reason, 'error'));
  return { add, draw, items };
})();
