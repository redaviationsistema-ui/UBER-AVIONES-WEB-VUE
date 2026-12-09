const view = document.querySelector('#vista');
const groups = [
  { id: 'A', name: 'Cliente', icon: '✦', summary: 'Del registro a la consulta del vuelo finalizado.' },
  { id: 'B', name: 'Sobrecargo', icon: '✓', summary: 'De la licencia a la asignación, el servicio y el reporte.' },
  { id: 'C', name: 'Proveedor / Operador', icon: '✈', summary: 'De la flota a la liberación y la liquidación.' },
];

function escapeHtml(value) {
  const node = document.createElement('span');
  node.textContent = value;
  return node.innerHTML;
}

function screenshot() {
  return '<figure><img src="flight-brief-simulador.png" alt="Flight Brief con punto y hora de presentación y estado de preparación"><figcaption>Captura del simulador</figcaption></figure>';
}

function renderIndex() {
  const cards = groups.map(group => {
    const count = manual.steps.filter(step => step.id.startsWith(group.id)).length;
    return `<a class="card" href="#${group.id}.01"><span class="icon" aria-hidden="true">${group.icon}</span><strong>${group.name}</strong><p>${group.summary}</p><small>${count} pasos</small></a>`;
  }).join('');
  return `<section class="hero"><div class="shell hero-grid"><div>
    <p class="eyebrow">Presentación ejecutiva</p><h1>Uber de Aviones</h1>
    <p class="lede">Recorre la experiencia de cada perfil, desde el primer acceso hasta el cierre de un vuelo privado.</p>
    </div>${screenshot()}</div></section>
    <section class="shell index"><h2>Elige un recorrido</h2><div class="cards">${cards}
    <a class="card" href="#operacion"><span class="icon" aria-hidden="true">◎</span><strong>Operación conjunta</strong><p>Toluca a Los Cabos para cuatro pasajeros.</p><small>10 momentos</small></a>
    </div></section>`;
}

function field(label, value) {
  return `<span class="label">${label}</span><p>${escapeHtml(value)}</p>`;
}

function renderStep(step) {
  const group = groups.find(item => step.id.startsWith(item.id));
  const steps = manual.steps.filter(item => item.id.startsWith(group.id));
  const position = steps.indexOf(step);
  const status = step['Estado actual'];
  const statusClass = /bloquead/i.test(status) ? 'blocked'
    : /^no verificado/i.test(status) ? 'unknown'
    : /^(parcialmente|pendiente)/i.test(status) ? 'partial' : '';
  const menu = steps.map(item =>
    `<li><a href="#${item.id}" ${item === step ? 'aria-current="step"' : ''}>${item.id} · ${escapeHtml(item.title)}</a></li>`
  ).join('');
  const previous = steps[position - 1];
  const next = steps[position + 1];
  return `<div class="shell reader">
    <aside class="panel"><nav aria-label="Pasos del recorrido"><strong>${group.name}</strong><ul>${menu}</ul></nav></aside>
    <article><div class="heading"><div class="eyebrow">${group.name} · Paso ${position + 1} de ${steps.length}</div>
      <h1>${escapeHtml(step.title)}</h1><p>${escapeHtml(step.Pantalla)}</p></div>
      <div class="panel content"><span class="status ${statusClass}"><span aria-hidden="true">${statusClass ? '◉' : '✓'}</span>${escapeHtml(status)}</span>
      ${field('Objetivo', step.Objetivo)}
      ${field('Botones disponibles', step['Botones disponibles'])}
      ${field('Qué sucede después', step['Qué sucede después'])}
      ${field('Siguiente pantalla', step['Siguiente pantalla'])}
      ${step.Pantalla.startsWith('Información de tu vuelo') ? screenshot() : ''}
      <details><summary>Ver detalle</summary>
        ${field('Qué observa', step['Qué observa'])}
        <span class="label">Qué debe hacer</span><ol>${step.actions.map(action => `<li>${escapeHtml(action)}</li>`).join('')}</ol>
        ${field('Datos requeridos', step['Datos requeridos'])}
        ${field('Situaciones alternativas', step['Situaciones alternativas'])}
      </details>
      <div class="controls">${previous ? `<a class="button" href="#${previous.id}">Anterior</a>` : '<a class="button" href="#">Volver al índice</a>'}
      ${next ? `<a class="button primary" href="#${next.id}">Siguiente</a>` : '<a class="button primary" href="#operacion">Operación conjunta</a>'}</div>
     </div></article></div>`;
}

function renderTimeline() {
  return `<section class="shell timeline"><div class="heading"><div class="eyebrow">Operación conjunta</div>
    <h1>Toluca a Los Cabos</h1><p>Ejemplo ilustrativo · Cuatro pasajeros · Viaje sencillo</p></div>
    ${manual.timeline.map(([stage, action, result]) => `<article class="panel event">
    <h2>${escapeHtml(stage)}</h2>${field('Quién actúa', action)}${field('Resultado', result)}</article>`).join('')}
    <a class="button" href="#">Volver al índice</a></section>`;
}

function render() {
  const id = location.hash.slice(1);
  const step = manual.steps.find(item => item.id === id);
  view.innerHTML = step ? renderStep(step) : id === 'operacion' ? renderTimeline() : renderIndex();
  const activeItem = view.querySelector('[aria-current]');
  if (activeItem) {
    activeItem.parentElement.parentElement.scrollTop = activeItem.offsetTop - activeItem.parentElement.parentElement.offsetTop;
  }
  window.scrollTo(0, 0);
  const title = view.querySelector('h1');
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
}

window.addEventListener('hashchange', render);
render();
