export function iso(d: Date) { return d.toISOString().slice(0,10); }
export function addDays(d: Date, n: number) { const r = new Date(d); r.setDate(r.getDate()+n); return r; }
export function between(d: Date, a: Date, b: Date) { return d >= a && d <= b; }
