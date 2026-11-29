const key = 'cocktail-lab-1';
const fresh = () => ({version:1, favorites:[], inventory:[], custom:[], plans:{}});
export function loadState(storage = localStorage) {
  const raw = storage.getItem(key);
  if (!raw) return fresh();
  const data = JSON.parse(raw);
  if (data.version !== 1) throw new Error('Versión local desconocida');
  return {...fresh(),...data};
}
export function saveState(state, storage = localStorage) {
  storage.setItem(key,JSON.stringify(state));
}
