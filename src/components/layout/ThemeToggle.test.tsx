import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeToggle } from './ThemeToggle';
import { STORAGE_KEYS } from '../../services/storage/storageKeys';

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });
  afterEach(cleanup);

  it('alterna entre modo claro y nocturno y recuerda la preferencia', () => {
    const { unmount } = render(<ThemeToggle />);
    expect(document.documentElement.dataset.theme).toBe('light');

    fireEvent.click(screen.getByRole('button', { name: 'Activar modo nocturno' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.theme)!)).toBe('dark');

    // Al recargar se conserva el modo nocturno
    unmount();
    render(<ThemeToggle />);
    expect(document.documentElement.dataset.theme).toBe('dark');

    fireEvent.click(screen.getByRole('button', { name: 'Activar modo claro' }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});
