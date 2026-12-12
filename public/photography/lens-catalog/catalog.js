(() => {
  const systems = ['sony', 'fuji'];
  const panels = [...systems, 'phones', 'portraits', 'baseline'];
  const grades = ['A+', 'A', 'A−', 'B+', 'B'];
  const norm = s => s.toLowerCase().replace(/[–−—]/g, '-').replace(/[^a-z0-9.+]/g, '');
  const views = {};
  for (const system of systems) {
    const panel = document.getElementById(system);
    const body = panel.querySelector('tbody');
    const rows = Array.from(body.rows);
    const form = panel.querySelector('form');
    const f = form.elements;
    const count = panel.querySelector('.resultcount');
    function render() {
      const rating = f.grade.value ? grades.indexOf(f.grade.value) : grades.length;
      const sort = f.order.value;
      const shown = rows.filter(row => {
        const d = row.dataset;
        const match = f.search.value.trim().split(/\s+/).every(word => norm(d.name).includes(norm(word)))
          && (!f.brand.value || f.brand.value === d.brand)
          && (!f.type.value || (f.type.value === 'Kit lenses' ? d.kit === '1' : f.type.value === d.type))
          && (!f.format || !f.format.value || f.format.value === d.format)
          && (!f.weather.value || f.weather.value === d.weather)
          && (!f.cost.value || (d.price !== '' && Number(d.price) <= Number(f.cost.value)))
          && (!f.weight.value || Number(d.w) <= Number(f.weight.value))
          && grades.indexOf(d.grade) <= rating;
        row.hidden = !match;
        return match;
      });
      function value(row) {
        const d = row.dataset;
        if (sort.startsWith('price')) return d.price === '' ? Infinity : Number(d.price);
        if (sort.startsWith('weight')) return Number(d.w);
        if (sort === 'grade') return grades.indexOf(d.grade);
        return d.name;
      }
      if (sort) shown.sort((a,b) => {
        const x = value(a), y = value(b);
        if (typeof x === 'string') return x.localeCompare(y);
        if (x === y) return 0;
        if (x === Infinity || y === Infinity) return x === Infinity ? 1 : -1;
        return sort.endsWith('desc') ? y - x : x - y;
      });
      for (const row of shown) body.appendChild(row);
      count.textContent = shown.length + ' of ' + rows.length + ' lenses';
      panel.querySelector('.noresult').hidden = shown.length > 0;
      panel.classList.toggle('cards', f.layout.value === 'cards');
    }
    function clear() { form.reset(); render(); }
    form.addEventListener('submit',e=>e.preventDefault());
    form.addEventListener('input',render);
    form.addEventListener('change',render);
    form.querySelector('.resetbtn').onclick = clear;
    panel.querySelector('.noresult button').onclick = clear;
    views[system] = {clear, render, f};
    render();
  }
  function navigate() {
    const id = location.hash.slice(1) || 'sony';
    const name = panels.includes(id.split('-')[0]) ? id.split('-')[0] : 'sony';
    for (const tab of panels) {
      document.getElementById(tab).hidden = tab !== name;
      const link = document.querySelector('.tabs a[href="#' + tab + '"]');
      if (tab === name) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
    }
    const row = document.getElementById(id);
    if (row?.tagName === 'TR') {
      if (row.hidden) { views[name].clear(); if (views[name].f.format) views[name].f.format.value = ''; views[name].render(); }
      row.querySelector('details').open = true;
      requestAnimationFrame(()=>row.scrollIntoView({block:'start'}));
    } else if (row && id !== name) {
      requestAnimationFrame(() => row.scrollIntoView({block:'start'}));
    } else if(location.hash) window.scrollTo(0,0);
  }
  document.addEventListener('error', event => {
    const img=event.target;
    if(img.tagName !== 'IMG') return;
    const next=img.dataset.fallback;
    if(next){delete img.dataset.fallback;img.src=next;}
    else img.style.visibility='hidden';
  },true);
  window.addEventListener('hashchange',navigate);
  navigate();
})();
