import type { SyntheticEvent } from 'react';
import {
  API_LOGO_CLARO_URL,
  API_LOGO_ESCURO_URL,
  STATIC_FAVICON_CLARO,
  STATIC_FAVICON_ESCURO,
} from '@/shared/presentation/hooks/useDynamicFavicon';

export interface ParishLogoConfig {
  temLogoFundoClaro?: boolean;
  temLogoFundoEscuro?: boolean;
  logoFundoClaroUrl?: string;
  logoFundoEscuroUrl?: string;
}

export interface ResolvedParishLogo {
  src: string;
  fallback: string;
}

/**
 * Unifica a resolução da URL do logotipo institucional da paróquia para claro e escuro,
 * priorizando a URL retornada pela API e mantendo o asset estático local como fallback.
 */
export const resolveParishLogo = (
  isDark: boolean,
  configuracao?: ParishLogoConfig | null,
): ResolvedParishLogo => {
  if (isDark) {
    const fallback = STATIC_FAVICON_ESCURO;
    const src = configuracao?.temLogoFundoEscuro
      ? (configuracao.logoFundoEscuroUrl || API_LOGO_ESCURO_URL)
      : fallback;
    return { src, fallback };
  }
  const fallback = STATIC_FAVICON_CLARO;
  const src = configuracao?.temLogoFundoClaro
    ? (configuracao.logoFundoClaroUrl || API_LOGO_CLARO_URL)
    : fallback;
  return { src, fallback };
};

/**
 * Aplica o fallback estático uma única vez via `dataset.fallbackApplied`, evitando loop
 * infinito de `onError` quando o navegador normaliza `target.src` para URL absoluta.
 */
export const applyLogoFallback = (
  event: SyntheticEvent<HTMLImageElement>,
  fallback: string,
): void => {
  const target = event.currentTarget;
  if (target.dataset.fallbackApplied === '1') return;
  target.dataset.fallbackApplied = '1';
  target.src = fallback;
};
