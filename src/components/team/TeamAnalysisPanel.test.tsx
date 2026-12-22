import { describe, expect, it } from 'vitest';

import { TeamAnalysisPanel } from '@/components/team/TeamAnalysisPanel';
import type { PokemonSummary } from '@/schemas/pokemon';
import { render, screen } from '@/test/render';

// Charizard (fire/flying) and Gyarados (water/flying) are both weak to Electric and Rock.
const team: PokemonSummary[] = [
  {
    id: 6,
    names: { en: 'Charizard', fr: 'Dracaufeu' },
    types: ['fire', 'flying'],
    image: null,
  },
  {
    id: 130,
    names: { en: 'Gyarados', fr: 'Léviator' },
    types: ['water', 'flying'],
    image: null,
  },
];

describe('TeamAnalysisPanel', () => {
  it('names the two biggest threats in English', () => {
    render(<TeamAnalysisPanel members={team} />);

    expect(
      screen.getByText(
        'Watch out for Electric and Rock attacks: they hit several of your Pokémon hard.'
      )
    ).toBeVisible();
  });

  // Testing Library turns the non-breaking spaces of French typography into plain spaces.
  it('writes the analysis in French, with French type names and plurals', () => {
    render(<TeamAnalysisPanel members={team} />, { locale: 'fr' });

    expect(
      screen.getByRole('heading', { name: 'Analyse des types' })
    ).toBeVisible();
    expect(
      screen.getByText(
        'Attention aux attaques de type Électrik et Roche : elles frappent fort plusieurs de vos Pokémon.'
      )
    ).toBeVisible();
    expect(
      screen.getByText(
        /Résiste à \d+ types d’attaque sur 18, 2 faiblesses partagées/
      )
    ).toBeVisible();
  });
});
