import { describe, expect, it } from 'vitest';

import { PokemonCard } from '@/components/pokemon/PokemonCard';
import { pokemonSummaries } from '@/test/fixtures/pokemon';
import { render, screen } from '@/test/render';

const [bulbasaur] = pokemonSummaries;
const mrMime = pokemonSummaries[3];

describe('PokemonCard', () => {
  it('shows the number, name, artwork and types of a Pokémon, linking to its page', () => {
    render(<PokemonCard pokemon={bulbasaur} />);

    expect(screen.getByText('#001')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Bulbasaur' })).toHaveAttribute(
      'href',
      '/en/pokemon/1'
    );
    expect(
      screen.getByRole('img', { name: 'Official artwork of Bulbasaur' })
    ).toHaveAttribute('src', bulbasaur.image);
    expect(screen.getByText('Grass')).toBeVisible();
    expect(screen.getByText('Poison')).toBeVisible();
  });

  it('renders a placeholder when the artwork is missing', () => {
    render(<PokemonCard pokemon={mrMime} />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mr. Mime' })).toBeVisible();
  });
});
