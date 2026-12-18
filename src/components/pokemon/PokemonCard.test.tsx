import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PokemonCard } from '@/components/pokemon/PokemonCard';
import { pokemonSummaries } from '@/test/fixtures/pokemon';

const [bulbasaur] = pokemonSummaries;
const mrMime = pokemonSummaries[3];

describe('PokemonCard', () => {
  it('shows the number, name, artwork and types of a Pokémon', () => {
    render(<PokemonCard pokemon={bulbasaur} />);

    expect(screen.getByText('#001')).toBeVisible();
    expect(
      screen.getByRole('img', { name: 'Official artwork of Bulbasaur' })
    ).toHaveAttribute('src', bulbasaur.image);
    expect(screen.getByText('grass')).toBeVisible();
    expect(screen.getByText('poison')).toBeVisible();
  });

  it('links to the details page', () => {
    render(<PokemonCard pokemon={bulbasaur} />);

    expect(screen.getByRole('link', { name: 'Bulbasaur' })).toHaveAttribute(
      'href',
      '/pokemon/1'
    );
  });

  it('renders a placeholder when the artwork is missing', () => {
    render(<PokemonCard pokemon={mrMime} />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mr. Mime' })).toBeVisible();
  });
});
