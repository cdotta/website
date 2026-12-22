// Where a content item appears, and how it reads there.
// Surfaces are 'web' and each key of resume.variants.
type Tagged = { only?: string[]; hide?: string[] };
type Bullet = string | { text: string; resume?: string };

export const shows = (surface: string) => (item: string | object) => {
  if (typeof item === 'string') return true;
  const { only, hide } = item as Tagged;
  return (!only || only.includes(surface)) && !hide?.includes(surface);
};

export const webText = (b: Bullet) => (typeof b === 'string' ? b : b.text);
export const printText = (b: Bullet) => (typeof b === 'string' ? b : b.resume ?? b.text);
