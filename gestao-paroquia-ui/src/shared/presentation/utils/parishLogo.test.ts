import type { SyntheticEvent } from 'react';
import { describe, expect, it } from 'vitest';
import { applyLogoFallback, resolveParishLogo } from './parishLogo';

describe('parishLogo', () => {
  it('usa URL configurada da API quando disponível e asset estático como fallback', () => {
    expect(
      resolveParishLogo(false, {
        temLogoFundoClaro: true,
        logoFundoClaroUrl: '/api/v1/configuracao-paroquia/logo/claro',
      }),
    ).toEqual({
      src: '/api/v1/configuracao-paroquia/logo/claro',
      fallback: '/logo-paroquia-claro.png',
    });

    expect(
      resolveParishLogo(true, {
        temLogoFundoEscuro: true,
        logoFundoEscuroUrl: '/api/v1/configuracao-paroquia/logo/escuro',
      }),
    ).toEqual({
      src: '/api/v1/configuracao-paroquia/logo/escuro',
      fallback: '/logo-paroquia-escuro.png',
    });
  });

  it('usa endpoint .png padrão quando temLogo é true sem URL explícita e estático quando false', () => {
    expect(resolveParishLogo(false, { temLogoFundoClaro: true }).src).toBe(
      '/api/v1/configuracao-paroquia/logo/claro.png',
    );
    expect(resolveParishLogo(true, { temLogoFundoEscuro: false })).toEqual({
      src: '/logo-paroquia-escuro.png',
      fallback: '/logo-paroquia-escuro.png',
    });
  });

  it('aplica fallback apenas uma vez evitando loop infinito em onError', () => {
    const img = document.createElement('img');
    img.src = 'http://localhost/quebrado.png';
    const event = { currentTarget: img } as SyntheticEvent<HTMLImageElement>;

    applyLogoFallback(event, '/logo-paroquia-claro.png');
    expect(img.dataset.fallbackApplied).toBe('1');
    expect(img.getAttribute('src')).toBe('/logo-paroquia-claro.png');

    img.src = 'http://localhost/outro.png';
    applyLogoFallback(event, '/logo-paroquia-claro.png');
    expect(img.src).toBe('http://localhost/outro.png');
  });
});
