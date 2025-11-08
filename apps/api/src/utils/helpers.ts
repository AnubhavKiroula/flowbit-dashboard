export function parseNumber(value: any, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function getPagination(query: any) {
  const page = Math.max(1, parseInt(query.page as string) || 1);
  const perPage = Math.min(100, Math.max(1, parseInt(query.perPage as string) || 20));
  const skip = (page - 1) * perPage;
  return { page, perPage, skip };
}

export function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
export function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
}