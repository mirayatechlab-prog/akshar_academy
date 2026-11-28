/** Discrete particle counts for the balanced reaction 2 H₂ + O₂ → 2 H₂O. */
export function waterReaction(hydrogen: number, oxygen: number) {
  const reactions = Math.min(Math.floor(hydrogen / 2), oxygen);
  return {water: reactions * 2, hydrogenLeft: hydrogen - reactions * 2, oxygenLeft: oxygen - reactions};
}

/** Ideal projectile: level launch/landing, constant gravity, no air resistance. */
export function projectileModel(speed: number, angleDegrees: number, progress: number) {
  const gravity = 9.81;
  const angle = angleDegrees * Math.PI / 180;
  const vx = speed * Math.cos(angle);
  const vy = speed * Math.sin(angle);
  const flightTime = 2 * vy / gravity;
  const range = vx * flightTime;
  const height = vy ** 2 / (2 * gravity);
  const at = (fraction: number) => {
    const time = Math.max(0, Math.min(1, fraction)) * flightTime;
    return {time, x: vx * time, y: Math.max(0, vy * time - gravity * time ** 2 / 2)};
  };
  return {range, height, flightTime, position: at(progress), trajectory: Array.from({length: 61}, (_, i) => at(i / 60))};
}

export function quadraticModel(a: number, b: number, c: number) {
  const valueAt = (x: number) => a * x ** 2 + b * x + c;
  if (a === 0) return {roots: b === 0 ? [] : [-c / b], kind: b !== 0 ? 'linear' as const : c === 0 ? 'all' as const : 'none' as const, discriminant: null, vertex: null, valueAt};
  const discriminant = b ** 2 - 4 * a * c;
  const vertexX = -b / (2 * a);
  const roots = discriminant < 0 ? [] : discriminant === 0 ? [vertexX] : [(-b - Math.sqrt(discriminant)) / (2 * a), (-b + Math.sqrt(discriminant)) / (2 * a)].sort((x, y) => x - y);
  return {roots, kind: roots.length === 2 ? 'two' as const : roots.length === 1 ? 'double' as const : 'none' as const, discriminant, vertex: {x: vertexX, y: valueAt(vertexX)}, valueAt};
}

export function polynomialLabel(a: number, b: number, c: number) {
  const terms = [{coefficient:a,variable:'x²'}, {coefficient:b,variable:'x'}, {coefficient:c,variable:''}].filter(term => term.coefficient !== 0);
  return terms.map((term, index) => {
    const sign = term.coefficient < 0 ? '−' : index ? '+' : '';
    const magnitude = Math.abs(term.coefficient);
    const value = magnitude === 1 && term.variable ? '' : String(magnitude);
    return `${index ? ' ' : ''}${sign}${index ? ' ' : ''}${value}${term.variable}`;
  }).join('') || '0';
}
