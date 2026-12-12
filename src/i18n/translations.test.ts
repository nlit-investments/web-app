import { describe, expect, it } from 'vitest';

import { getDictionary, getInitialLocale } from '@/i18n';

describe('i18n translations', () => {
  it('returns Spanish strings for the selected locale', () => {
    const dictionary = getDictionary('es');

    expect(dictionary.common.signIn).toBe('Iniciar sesión');
    expect(dictionary.common.contact).toBe('Contacto');
    expect(dictionary.plans.title).toBe('Planes');
    expect(dictionary.home.viewDemo).toBe('Ver demo');
    expect(dictionary.home.viewPlans).toBe('Ver planes');
  });

  it('returns Vietnamese homepage copy', () => {
    const dictionary = getDictionary('vi');

    expect(dictionary.home.viewDemo).toBe('Xem demo');
    expect(dictionary.home.viewPlans).toBe('Xem kế hoạch');
    expect(dictionary.home.badge).toContain('No Mind');
  });

  it('falls back to English when locale is unknown', () => {
    expect(getInitialLocale('fr')).toBe('en');
    expect(getDictionary('fr').common.signIn).toBe('Sign in');
  });
});
