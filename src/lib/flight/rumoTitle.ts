// src/lib/flight/rumoTitle.ts
// Nome de um rumo para mostrar na tela (Carta, hub da Jornada, Diário).

import { rumoById } from './library';
import { LIFE_AREAS } from '../purpose/purpose';

export function rumoTitle(rumo: string, area?: string): string {
  if (rumo === 'area') {
    const label = LIFE_AREAS.find((a) => a.id === area)?.label;
    return label ? `Viver mais: ${label.toLowerCase()}` : 'Viver mais uma área da vida';
  }
  return rumoById(rumo)?.title ?? rumo;
}

export const sameRumo = (a: { rumo: string; area?: string } | null | undefined, b: { rumo: string; area?: string } | null | undefined) =>
  Boolean(a && b && a.rumo === b.rumo && (a.area ?? '') === (b.area ?? ''));
