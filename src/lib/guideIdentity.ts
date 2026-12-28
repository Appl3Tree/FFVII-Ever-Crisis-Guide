export const GUIDE_SLUG = 'ff7-ever-crisis';

export function acceptsGuideSlug(rawSlug: string | undefined): boolean {
  const trimmed = rawSlug?.trim();
  if (!trimmed) return true;
  return trimmed === GUIDE_SLUG;
}
