export const categories = ['Vodka','Gin','Ron','Whisky','Tequila','Fernet · Gancia · Aperitivos','Licores','Sin alcohol'];
export const capacities = [350,500,750,1000];
export const normalize = value => value.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/\s+/g,' ');
export const keyFor = value => normalize(value).replace(/^(coca[ -]?cola|cola)$/,'gaseosa cola');
export const sortNames = (a,b) => a.localeCompare(b,'es-AR');
export const formatMl = amount => new Intl.NumberFormat('es-AR',{maximumFractionDigits:2}).format(amount);
export function calculate(recipe, portions, capacity) {
  const total = recipe.ingredients.reduce((sum,[,ml]) => sum + ml,0);
  const room = capacity ? Math.floor(capacity * (0.95 - recipe.ice) + 1e-8) : null;
  const ratio = room === null ? 1 : room / total;
  return {room, rows:recipe.ingredients.map(([name,ml]) => [name,ml*ratio*portions])};
}
export function missing(recipe, inventory) {
  return recipe.ingredients.filter(([name]) => !inventory.includes(keyFor(name)));
}
export function purchases(plans, recipes, inventory) {
  const result = new Map();
  for (const [id,{portions,capacity}] of Object.entries(plans)) {
    const recipe = recipes.find(item => item.id === id);
    if (!recipe) continue;
    for (const [name,ml] of calculate(recipe,portions,capacity).rows) {
      const key = keyFor(name);
      if (inventory.includes(key)) continue;
      const previous = result.get(key);
      result.set(key, {key,name:previous?.name ?? name,ml:ml+(previous?.ml ?? 0)});
    }
  }
  return [...result.values()].sort((a,b) => sortNames(a.name,b.name));
}
