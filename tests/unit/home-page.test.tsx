import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import HomePage from '@/app/page';
import { I18nProvider } from '@/providers/i18n-provider';
import { useAuthStore } from '@/stores/auth-store';

vi.mock('@/components/common/navbar', () => ({
  Navbar: () => <nav>Navigation</nav>,
}));

vi.mock('@/components/ui/theme-toggle', () => ({
  ThemeToggle: () => <button type="button" aria-label="Toggle theme" />,
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
  }: {
    href: string;
    children: ReactNode;
  }) => <a href={href}>{children}</a>,
}));

function renderHome() {
  return render(
    <I18nProvider>
      <HomePage />
    </I18nProvider>
  );
}

describe('HomePage', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      tokens: null,
      isAuthenticated: false,
    });
  });

  it('shows View demo for signed-out users', () => {
    renderHome();

    const demoLink = screen.getAllByRole('link', { name: /view demo/i })[0];
    expect(demoLink).toHaveAttribute('href', '/login');
    expect(screen.queryByRole('link', { name: /view plans/i })).toBeNull();
  });

  it('shows View plans for signed-in users', () => {
    useAuthStore.setState({ isAuthenticated: true });
    renderHome();

    const plansLink = screen.getAllByRole('link', { name: /view plans/i })[0];
    expect(plansLink).toHaveAttribute('href', '/plans');
    expect(screen.queryByRole('link', { name: /view demo/i })).toBeNull();
  });

  it('renders No Mind product copy', () => {
    renderHome();

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /long-term investing, without the noise/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/no mind · long-term investment tracker/i)).toBeInTheDocument();
  });
});
