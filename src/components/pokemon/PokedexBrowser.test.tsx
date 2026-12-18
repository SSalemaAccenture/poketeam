import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PokedexBrowser } from '@/components/pokemon/PokedexBrowser';
import { pokemonSummaries } from '@/test/fixtures/pokemon';

function renderBrowser() {
  render(<PokedexBrowser pokedex={pokemonSummaries} />);
}

describe('PokedexBrowser', () => {
  it('shows every Pokémon by default', () => {
    renderBrowser();

    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(screen.getByText(/Showing/)).toHaveTextContent(
      'Showing 4 of 4 Pokémon'
    );
  });

  it('filters the list while the user types', () => {
    renderBrowser();

    fireEvent.change(screen.getByLabelText('Search by name or number'), {
      target: { value: 'pika' },
    });

    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Pikachu' })).toBeVisible();
    expect(screen.getByText(/Showing/)).toHaveTextContent(
      'Showing 1 of 4 Pokémon'
    );
  });

  it('filters the list by type', () => {
    renderBrowser();

    fireEvent.click(screen.getByRole('button', { name: 'Fire' }));

    expect(screen.getByRole('button', { name: 'Fire' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Charmander' })).toBeVisible();
  });

  it('shows an empty state and lets the user clear the filters', () => {
    renderBrowser();

    fireEvent.change(screen.getByLabelText('Search by name or number'), {
      target: { value: 'mewtwo' },
    });

    expect(
      screen.getByRole('heading', { name: 'No Pokémon found' })
    ).toBeVisible();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(screen.getByLabelText('Search by name or number')).toHaveValue('');
  });
});
