import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TypeFilter } from '@/components/pokemon/TypeFilter';

describe('TypeFilter', () => {
  it('folds the chips behind a toggle and closes it after a choice', () => {
    const onChange = vi.fn();
    render(<TypeFilter value="all" onChange={onChange} />);

    const toggle = screen.getByRole('button', { name: /type:\s*all types/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Fire' }));
    expect(onChange).toHaveBeenCalledWith('fire');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
