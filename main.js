import {categories, capacities, normalize, keyFor, sortNames, formatMl, calculate, missing, purchases} from './model.js';
import {loadState, saveState} from './store.js';

const $ = selector => document.querySelector(selector);
const dialog = $('#dialog');
let state;
try { state = loadState(); }
catch { state = null; }
const fallback = {favorites:[], inventory:[], custom:[], plans:{}};
const data = () => state ?? fallback;
let catalog = [];
let category = '';
let installPrompt;
let toastTimer;
let inventoryQuery = '';
let currentRecipe = null;
const flavors = ['Amargo','Café','Cítrico','Cremoso','Dulce','Especiado','Frutal','Herbal','Picante','Refrescante','Seco','Tropical'];
const levels = ['Fácil','Media','Difícil'];
const options = (items, selected = '') => items.map(item =>
  `<option ${item === selected ? 'selected' : ''}>${escapeHtml(item)}</option>`).join('');
const all = () => [...catalog, ...data().custom];
const find = id => all().find(recipe => recipe.id === id);
const page = () => location.hash.slice(1) || 'catalogo';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character]);
}
function toast(message) {
  $('#toast').textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('#toast').textContent = ''; },2600);
}
function update(next) {
  if (!state) { toast('No se pudo abrir el almacenamiento de este navegador.'); return false; }
  try { saveState(next); }
  catch { toast('No se pudo guardar. Revisá el espacio disponible del navegador.'); return false; }
  state = next;
  return true;
}
function showDialog(markup) {
  $('#dialog-body').innerHTML = '<button type="button" class="close" data-action="close" aria-label="Cerrar">✕</button>'+ markup;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('.close').focus();
}
function picture(recipe, extra = '') {
  return recipe.image
    ? `<img class="photo ${extra}" src="${escapeHtml(recipe.image)}" alt="" loading="${extra ? 'eager' : 'lazy'}">`
    : `<div class="photo placeholder ${extra}" aria-hidden="true">✦</div>`;
}
function card(recipe, matching) {
  const favorite = data().favorites.includes(recipe.id);
  const count = missing(recipe,data().inventory).length;
  return `<article class="card"><button class="open" data-action="open" data-id="${recipe.id}">
    ${picture(recipe)}<div class="info"><span class="tag">${escapeHtml(recipe.category)}</span>
    <h3>${escapeHtml(recipe.name)}</h3><p class="meta">${escapeHtml(recipe.flavor)} · ${recipe.time} min · ${recipe.level}</p>
    ${matching ? `<p class="match">${count ? `Te faltan ${count}` : 'Lo podés preparar'}</p>` : ''}</div></button>
    <button class="fav" data-action="favorite" data-id="${recipe.id}" aria-label="Favorito: ${escapeHtml(recipe.name)}" aria-pressed="${favorite}">${favorite ? '♥' : '♡'}</button></article>`;
}
function filtered() {
  const needle = normalize($('#query').value);
  return all().filter(recipe =>
    (page() !== 'favoritos' || data().favorites.includes(recipe.id)) &&
    (!category || recipe.category === category) &&
    (!$('#flavor').value || recipe.flavor === $('#flavor').value) &&
    (!$('#level').value || recipe.level === $('#level').value) &&
    (!needle || normalize([recipe.name,recipe.category,...recipe.ingredients.map(([name]) => name)].join(' ')).includes(needle)));
}
function renderCards() {
  const shown = filtered();
  $('#count').textContent = `${shown.length} ${shown.length === 1 ? 'receta' : 'recetas'}`;
  $('#cards').innerHTML = shown.map(recipe => card(recipe,false)).join('') ||
    '<div class="panel">No hay recetas para esta búsqueda.</div>';
  $('#categories').querySelectorAll('button').forEach(button =>
    button.setAttribute('aria-pressed',String(button.dataset.value === category)));
}
function stockRows() {
  const names = new Map(all().flatMap(recipe => recipe.ingredients.map(([name]) => [keyFor(name),name])));
  return [...names].sort((a,b) => sortNames(a[1],b[1])).filter(([key]) => key.includes(normalize(inventoryQuery))).map(([key,name]) =>
    `<label><input type="checkbox" data-inventory="${escapeHtml(key)}" ${data().inventory.includes(key) ? 'checked' : ''}>${escapeHtml(name)}</label>`).join('') || '<p>No encontramos ingredientes.</p>';
}
function recommendations() {
  return all().map(recipe => {
    const absent = missing(recipe,data().inventory).length;
    return {recipe,absent,coverage:1-absent/recipe.ingredients.length};
  }).filter(item => item.coverage > 0)
    .sort((a,b) => b.coverage-a.coverage || a.absent-b.absent || sortNames(a.recipe.name,b.recipe.name))
    .map(({recipe}) => card(recipe,true)).join('') || '<p>Marcá ingredientes para ver qué podés preparar.</p>';
}
function renderBar() {
  $('#bar').innerHTML = `<div class="section-title"><h2>Mi bar</h2></div>
    <div class="panel"><h3>Ingredientes que tenés</h3><p>Marcá lo que ya tenés en casa.</p>
    <input id="inventory-query" type="search" aria-label="Buscar ingredientes" placeholder="Buscar ingredientes" value="${escapeHtml(inventoryQuery)}">
    <div id="inventory-rows" class="inventory">${stockRows()}</div></div>
    <div class="section-title"><h2>Qué podés preparar</h2></div><div id="matches" class="grid">${recommendations()}</div>`;
}
function renderShopping() {
  const planned = Object.entries(data().plans).filter(([id]) => find(id));
  const items = purchases(data().plans,all(),data().inventory);
  $('#shopping').innerHTML = `<div class="section-title"><h2>Lista de compras</h2></div>
    <div class="panel"><h3>Lo que te falta</h3>
    ${items.map(({key,name,ml}) => `<label class="shopping-row"><input type="checkbox" data-buy="${escapeHtml(key)}" aria-label="Ya tengo ${escapeHtml(name)}"><span>${escapeHtml(name)}</span><small>${formatMl(ml)} ml</small></label>`).join('') ||
    (planned.length ? '<p>Ya tenés todos los ingredientes de tu lista.</p>' : '<p>Abrí un trago y guardalo en tu lista de compras.</p>')}</div>
    ${planned.length ? `<div class="panel"><h3>Tragos planeados</h3>${planned.map(([id,plan]) =>
    `<div class="shopping-row"><button data-action="open" data-id="${id}">${escapeHtml(find(id).name)}</button><span>${plan.portions} × ${plan.capacity ? plan.capacity+' ml' : 'porción original'}</span>
      <button data-action="unplan" data-id="${id}" aria-label="Quitar ${escapeHtml(find(id).name)} de compras">✕</button></div>`).join('')}</div>` : ''}`;
}
function render() {
  const view = page();
  const browse = !['bar','compras'].includes(view);
  $('#hero').hidden = !browse || view === 'favoritos';
  $('#browse').hidden = !browse;
  $('#bar').hidden = view !== 'bar';
  $('#shopping').hidden = view !== 'compras';
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === '#'+view) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  if (browse) {
    $('#heading').textContent = view === 'favoritos' ? 'Tus favoritos' : 'Explorá los tragos';
    renderCards();
  } else if (view === 'bar') renderBar();
  else renderShopping();
}
function currentPlan() {
  const number = $('#portions').valueAsNumber;
  if (!Number.isInteger(number) || number < 1 || number > 100) return null;
  return {portions:number,capacity:Number($('#capacity').value)};
}
function renderMeasures() {
  const plan = currentPlan();
  const output = $('#measures');
  $('#plan').disabled = !plan;
  if (!plan) { output.textContent = 'Ingresá entre 1 y 100 porciones enteras.'; return; }
  const {room, rows} = calculate(currentRecipe,plan.portions,plan.capacity);
  output.innerHTML = `<p class="meta">${room === null ? 'Medidas de la receta original.' :
    `${room} ml de ingredientes por vaso · ${formatMl(currentRecipe.ice*100)}% reservado para hielo · 5% de margen.`}
    ${plan.portions > 1 ? 'Las cantidades de abajo son para toda la tanda.' : ''}</p>
    <ul class="ingredients">${rows.map(([name,ml]) => `<li><span>${escapeHtml(name)}</span><strong>${formatMl(ml)} ml</strong></li>`).join('')}</ul>`;
}
function openRecipe(recipe) {
  if (!recipe) return;
  currentRecipe = recipe;
  const plan = data().plans[recipe.id] ?? {portions:1,capacity:0};
  const own = data().custom.some(item => item.id === recipe.id);
  showDialog(`${picture(recipe,'dialog-photo')}<div class="dialog-content"><span class="tag">${escapeHtml(recipe.category)}</span>
    <h2>${escapeHtml(recipe.name)}</h2>
    <p class="meta">${escapeHtml(recipe.flavor)} · ${recipe.level} · ${recipe.time} min · ${escapeHtml(recipe.glass)}</p>
    <h3>Ingredientes y porciones</h3><div class="fields">
    <label>Porciones<input id="portions" type="number" min="1" max="100" step="1" value="${plan.portions}"></label>
    <label>Tamaño de vaso<select id="capacity"><option value="0">Receta original</option>${capacities.map(n =>
    `<option value="${n}" ${n === plan.capacity ? 'selected' : ''}>${n} ml</option>`).join('')}</select></label></div>
    <div id="measures" aria-live="polite"></div>
    <h3>Preparación</h3><ol>${recipe.steps.map(step => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
    <div class="actions"><button class="primary" id="plan" data-action="plan">${data().plans[recipe.id] ? 'Actualizar compras' : '+ Agregar a compras'}</button>
    ${own ? `<button data-action="edit" data-id="${recipe.id}">Editar receta</button>` : ''}</div>
    <p class="meta badge" id="plan-status" role="status"></p></div>`);
  renderMeasures();
}
function editor(recipe) {
  showDialog(`<div class="dialog-content"><h2>${recipe ? 'Editar receta' : 'Crear receta'}</h2>
    <form id="editor" class="editor"><label>Nombre<input name="name" maxlength="90" required value="${escapeHtml(recipe?.name ?? '')}"></label>
    <div class="fields"><label>Bebida<select name="category">${options(categories,recipe?.category)}</select></label>
    <label>Sabor<select name="flavor">${options(flavors,recipe?.flavor)}</select></label>
    <label>Dificultad<select name="level">${options(levels,recipe?.level)}</select></label></div>
    <div class="fields"><label>Tiempo (min)<input name="time" type="number" min="1" max="240" required value="${recipe?.time ?? 5}"></label>
    <label>Vaso<input name="glass" maxlength="70" required value="${escapeHtml(recipe?.glass ?? 'Vaso alto')}"></label>
    <label>Espacio para hielo (%)<input name="ice" type="number" min="0" max="70" required value="${recipe ? Math.round(recipe.ice*100) : 30}"></label></div>
    <label>Ingredientes, uno por línea en formato ingrediente = ml
    <textarea name="ingredients" maxlength="2200" placeholder="Jugo de limón = 25" required>${escapeHtml(recipe?.ingredients.map(([name,ml]) => name+' = '+ml).join('\n') ?? '')}</textarea></label>
    <label>Preparación, un paso por línea<textarea name="steps" maxlength="2500" required>${escapeHtml(recipe?.steps.join('\n') ?? '')}</textarea></label>
    <label>Foto de tu trago (opcional)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif"></label>
    <div class="actions"><button class="primary" type="submit">Guardar receta</button>
    ${recipe ? `<button class="danger" type="button" data-action="delete" data-id="${recipe.id}">Eliminar</button>` : ''}</div>
    <p id="edit-error" role="alert"></p></form></div>`);
  $('#editor').addEventListener('submit',event => saveRecipe(event,recipe));
}
async function localPhoto(file) {
  if (!file.size) return '';
  if (file.size > 12*1024*1024) throw new Error('Elegí una foto de hasta 12 MB.');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const ratio = Math.min(1,640/Math.max(bitmap.width,bitmap.height));
    canvas.width = Math.max(1,Math.round(bitmap.width*ratio));
    canvas.height = Math.max(1,Math.round(bitmap.height*ratio));
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/webp',.75);
  } finally { bitmap.close(); }
}
async function saveRecipe(event, previous) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('[type=submit]');
  const values = new FormData(form);
  const clean = key => values.get(key).trim();
  const lines = key => clean(key).split('\n').map(line => line.trim()).filter(Boolean);
  const error = form.querySelector('#edit-error');
  submit.disabled = true;
  try {
    const ingredients = lines('ingredients').map(line => {
      const match = /^([^=]+)=\s*(\d+(?:[.,]\d{1,2})?)\s*(?:ml)?$/i.exec(line);
      const ml = match && Number(match[2].replace(',','.'));
      if (!ml || ml > 10000 || !match[1].trim()) throw new Error('Usá el formato ingrediente = ml, con una cantidad mayor que cero.');
      return [match[1].trim(),ml];
    });
    const steps = lines('steps');
    const name = clean('name');
    if (!name || !clean('glass') || !steps.length || !ingredients.length) throw new Error('Completá los datos de la receta.');
    if (new Set(ingredients.map(([item]) => keyFor(item))).size !== ingredients.length) throw new Error('Ingresá cada ingrediente una sola vez.');
    if (all().some(recipe => recipe.id !== previous?.id && normalize(recipe.name) === normalize(name))) throw new Error('Ya hay una receta con ese nombre.');
    const image = await localPhoto(values.get('photo')) || previous?.image || '';
    if (!form.isConnected) return;
    const recipe = {id:previous?.id ?? crypto.randomUUID(),name,category:clean('category'),flavor:clean('flavor'),
      level:clean('level'),time:Number(clean('time')),glass:clean('glass'),ice:Number(clean('ice'))/100,ingredients,steps,image};
    const custom = previous ? data().custom.map(item => item.id === recipe.id ? recipe : item) : [...data().custom,recipe];
    if (update({...data(),custom})) { render(); openRecipe(recipe); }
  } catch (problem) { error.textContent = problem.message || 'No se pudo leer la foto.'; }
  finally { submit.disabled = false; }
}
function clearFilters() {
  category = '';
  for (const id of ['query','flavor','level']) $('#'+id).value = '';
}
$('#categories').innerHTML = ['', ...categories].map(value =>
    `<button data-action="category" data-value="${escapeHtml(value)}" aria-pressed="${value === category}">${escapeHtml(value || 'Todas')}</button>`).join('');
$('#flavor').innerHTML = '<option value="">Sabor</option>'+options(flavors);
$('#level').innerHTML = '<option value="">Dificultad</option>'+options(levels);
$('#query').addEventListener('input',renderCards);
$('#flavor').addEventListener('change',renderCards);
$('#level').addEventListener('change',renderCards);
$('#clear').addEventListener('click',() => { clearFilters(); renderCards(); });
$('#new').addEventListener('click',() => editor());
$('#random').addEventListener('click',() => {
  const selection = filtered();
  if (selection.length) openRecipe(selection[Math.floor(Math.random()*selection.length)]);
  else toast('No hay tragos con estos filtros.');
});
window.addEventListener('hashchange',() => { clearFilters(); render(); window.scrollTo(0,0); });
document.addEventListener('input',event => {
  if (event.target.id === 'portions') renderMeasures();
  if (event.target.id === 'inventory-query') {
    inventoryQuery = event.target.value;
    $('#inventory-rows').innerHTML = stockRows();
  }
});
document.addEventListener('change',event => {
  const {inventory,buy} = event.target.dataset;
  if (event.target.id === 'capacity') renderMeasures();
  if (inventory === undefined && buy === undefined) return;
  const key = inventory ?? buy;
  const next = event.target.checked ? [...new Set([...data().inventory,key])] : data().inventory.filter(item => item !== key);
  if (!update({...data(),inventory:next})) { event.target.checked = !event.target.checked; return; }
  if (buy !== undefined) { renderShopping(); toast('Ingrediente agregado a Mi bar.'); }
  else $('#matches').innerHTML = recommendations();
});
document.addEventListener('click',event => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const {action,id,value} = target.dataset;
  if (action === 'category') { category = value; renderCards(); }
  if (action === 'open') openRecipe(find(id));
  if (action === 'close') dialog.close();
  if (action === 'favorite') {
    const exists = data().favorites.includes(id);
    const favorites = exists ? data().favorites.filter(item => item !== id) : [...data().favorites,id];
    if (update({...data(),favorites})) {
      if (page() === 'favoritos') renderCards();
      else {
        target.textContent = exists ? '♡' : '♥';
        target.setAttribute('aria-pressed',String(!exists));
      }
    }
  }
  if (action === 'plan') {
    const plan = currentPlan();
    if (plan && update({...data(),plans:{...data().plans,[currentRecipe.id]:plan}})) {
      $('#plan-status').textContent = 'Lista de compras actualizada.';
      target.textContent = 'Actualizar compras';
      if (page() === 'compras') renderShopping();
    } else if (plan) $('#plan-status').textContent = 'No se pudo guardar la lista.';
  }
  if (action === 'unplan') {
    const plans = {...data().plans};
    delete plans[id];
    if (update({...data(),plans})) renderShopping();
  }
  if (action === 'edit') editor(find(id));
  if (action === 'delete' && confirm('¿Eliminar esta receta propia?')) {
    const plans = {...data().plans};
    delete plans[id];
    if (update({...data(),plans,custom:data().custom.filter(item => item.id !== id),favorites:data().favorites.filter(item => item !== id)})) {
      dialog.close();
      render();
    }
  }
});
window.addEventListener('beforeinstallprompt',event => { event.preventDefault(); installPrompt=event; });
window.addEventListener('appinstalled',() => { $('#install').hidden=true; installPrompt=null; });
if (matchMedia('(display-mode: standalone)').matches) $('#install').hidden=true;
$('#install').addEventListener('click',async () => {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = null;
    try { await prompt.prompt(); return; } catch { /* Show menu instructions below. */ }
  }
  showDialog('<div class="dialog-content"><h2>Instalar Cocktail Lab</h2><p>En Chrome para Android, abrí el menú ⋮ y elegí <strong>Instalar y crear acceso directo</strong>, <strong>Agregar a pantalla principal</strong> o <strong>Instalar app</strong>.</p><p>Entrá primero con internet y esperá a que aparezca «Listo para usar sin internet» al pie de la app.</p></div>');
});
try {
  const response = await fetch('./recipes.json');
  if (!response.ok) throw new Error('Catálogo no disponible');
  catalog = await response.json();
  render();
} catch {
  $('#cards').textContent = 'No se pudo cargar el catálogo. Volvé a abrir la app con internet.';
}
if ('serviceWorker' in navigator) {
  $('#offline').textContent = 'Preparando el modo sin conexión…';
  navigator.serviceWorker.register('./sw.js').then(registration => {
    const done = () => { $('#offline').textContent = 'Listo para usar sin internet'; };
    const watch = worker => {
      if (!worker) return;
      worker.addEventListener('statechange',() => {
        if (worker.state === 'redundant' && !registration.active) $('#offline').textContent = 'No se pudo guardar sin conexión. Probá recargando con internet.';
      });
    };
    watch(registration.installing);
    registration.addEventListener('updatefound',() => watch(registration.installing));
    navigator.serviceWorker.ready.then(done);
  }).catch(() => { $('#offline').textContent = 'Modo sin conexión no disponible en esta dirección.'; });
}
