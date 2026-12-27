/* Rearranges Studio's existing controls into an IDE layout. Their handlers move with them. */
{
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  const icons = {
    duplicate:'M8 8h11v11H8zM5 15V5h10', delete:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', undo:'M9 7 4 12l5 5M4 12h10a5 5 0 0 1 5 5',
    redo:'M15 7l5 5-5 5M20 12H10a5 5 0 0 0-5 5', focus:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M10 12h4M12 10v4', measure:'M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2',
    play:'M7 5l12 7-12 7z', pause:'M8 5v14M16 5v14', reset:'M4 12a8 8 0 1 0 3-6M4 4v5h5', run:'M7 5l12 7-12 7z',
    view:'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9', tree:'M5 6h14M9 12h10M9 18h10', code:'M9 7l-5 5 5 5M15 7l5 5-5 5', props:'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4'
  };
  const icon = k => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', icons[k]); s.append(p); return s; };
  const tool = id => { const b = $(id); b.title = b.textContent.trim(); b.setAttribute('aria-label', b.title); b.replaceChildren(icon(id)); return b; };
  const label = id => $(id).closest('label');
  const menu = (name, ...items) => { const d = el('details', 'menu', el('summary', '', name), el('div', '', ...items)); d.name = 'menu'; return d; };
  const files = $('files'), header = document.querySelector('header'), bar = document.querySelector('.bar'), main = document.querySelector('main');
  $('run').replaceChildren(icon('run'), 'Run');
  $('add').options[0].textContent = '+ Add';
  header.replaceChildren(header.querySelector('strong'),
    menu('File', $('newScene'), $('newModel'), header.querySelector('.open'), $('export'), $('backup')),
    menu('View', label('grid'), $('cutAxis'), $('cutAt'), label('explode')),
    el('span', 'spacer'), label('live'), $('run'));
  const stage = el('div'); stage.id = 'stage';
  stage.append($('view'), el('div', 'shelf top', $('add'), $('viewPick')), el('div', 'shelf tools', ...['undo', 'redo', 'duplicate', 'delete', 'focus', 'measure'].map(tool)), el('div', 'shelf play', ...['play', 'pause', 'reset'].map(tool)));
  const editor = el('div', '', el('div', 'tab', files), $('code')); editor.id = 'editor';
  const summary = el('button', '', 'Ready'); summary.id = 'logSummary'; summary.onclick = () => $('log').classList.toggle('open');
  const status = el('div', 'status', summary, el('span', '', '6DL'), $('log'));
  main.replaceChildren(stage, $('tree'), editor, $('props'));
  bar.remove(); main.after(status);
  const tabs = el('nav'); tabs.id = 'tabs'; tabs.setAttribute('aria-label', 'Panels');
  const open = tab => { document.body.dataset.tab = tab; for (const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.tab === tab); };
  for (const [tab, name] of [['view', 'Viewport'], ['tree', 'Outliner'], ['code', 'Code'], ['props', 'Properties']]) {
    const b = el('button', '', icon(tab), name); b.dataset.tab = tab; b.onclick = () => open(tab); tabs.append(b);
  }
  status.after(tabs); open('view');
  $('run').addEventListener('click', () => open('view'));
  document.addEventListener('click', e => { for (const d of document.querySelectorAll('.menu[open]')) if (!d.contains(e.target) || e.target.closest('button')) d.open = false; });
  /* Outliner icons and Blender-style property groups, reapplied whenever Studio redraws them. */
  const groups = { Transform:['position', 'rotation', 'scale'], Material:['color', 'material', 'opacity', 'wireframe'], Object:['id', 'label', 'description', 'visible', 'explode', 'draggable'] };
  const watch = new MutationObserver(() => {
    for (const b of $('tree').querySelectorAll('button')) b.dataset.k = b.textContent.trim().split(' ')[0];
    const rows = [...$('props').querySelectorAll(':scope > label')];
    for (const name of ['Transform', 'Geometry', 'Material', 'Object']) {
      const mine = rows.filter(r => (Object.keys(groups).find(g => groups[g].includes(r.textContent.trim())) ?? 'Geometry') === name);
      if (mine.length) { const d = el('details', '', el('summary', '', name), ...mine); d.open = name !== 'Object'; $('props').append(d); }
    }
  });
  for (const id of ['tree', 'props']) watch.observe($(id), { childList:true });
  $('grid').checked = true;
  Log.draw();
}
