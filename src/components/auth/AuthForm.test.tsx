import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthForm } from '@/components/auth/AuthForm';
import { login, signup } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';
import { useAuthStore } from '@/store/auth-store';
import { fireEvent, render, screen, waitFor } from '@/test/render';

vi.mock('@/lib/api/auth', () => ({ login: vi.fn(), signup: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn() } }));

function fillField(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

describe('AuthForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({ user: null, status: 'anonymous', error: null });
  });

  it('shows validation errors without calling the API', async () => {
    render(<AuthForm mode="signup" redirectTo="/team" />);

    fillField('Username', 'a!');
    fillField('Password', 'short');
    fillField('Confirm password', 'different');
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(
      await screen.findByText('Username must be at least 3 characters')
    ).toBeVisible();
    expect(
      screen.getByText('Password must be at least 8 characters')
    ).toBeVisible();
    expect(screen.getByText('Passwords do not match')).toBeVisible();
    expect(screen.getByLabelText('Username')).toHaveAttribute(
      'aria-invalid',
      'true'
    );
    expect(signup).not.toHaveBeenCalled();
  });

  it('shows the validation errors in French', async () => {
    render(<AuthForm mode="signup" redirectTo="/fr/team" />, { locale: 'fr' });

    fillField('Nom d’utilisateur', 'ab');
    fireEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));

    expect(
      await screen.findByText(
        'Le nom d’utilisateur doit contenir au moins 3 caractères'
      )
    ).toBeVisible();
  });

  it('logs the user in and stores them', async () => {
    vi.mocked(login).mockResolvedValue({ id: 'user-1', username: 'ash' });
    render(<AuthForm mode="login" redirectTo="/team" />);

    fillField('Username', 'Ash');
    fillField('Password', 'pikachu123');
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    await waitFor(() =>
      expect(useAuthStore.getState().user?.username).toBe('ash')
    );
    expect(login).toHaveBeenCalledWith({
      username: 'ash',
      password: 'pikachu123',
    });
  });

  it('displays the error returned by the API', async () => {
    vi.mocked(login).mockRejectedValue(
      new ApiError('invalidCredentials', 'Invalid username or password', 401)
    );
    render(<AuthForm mode="login" redirectTo="/team" />);

    fillField('Username', 'ash');
    fillField('Password', 'wrong-password');
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid username or password.'
    );
    expect(screen.getByRole('button', { name: 'Log in' })).toBeEnabled();
  });

  it('shows a taken username next to the field', async () => {
    vi.mocked(signup).mockRejectedValue(
      new ApiError('usernameTaken', 'This username is already taken', 409, {
        username: ['usernameTaken'],
      })
    );
    render(<AuthForm mode="signup" redirectTo="/team" />);

    fillField('Username', 'misty');
    fillField('Password', 'starmie123');
    fillField('Confirm password', 'starmie123');
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(
      await screen.findByText('This username is already taken')
    ).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
