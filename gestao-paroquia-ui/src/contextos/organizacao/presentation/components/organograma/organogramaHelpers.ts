import ChurchIcon from '@mui/icons-material/Church';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import { alpha, type Theme } from '@mui/material';
import type { OrganogramaNode } from '@/shared/domain/types/types';

export type OrganogramaChartNode = OrganogramaNode & {
  name: string;
  title: OrganogramaNode['subtype'];
  orgChildren: OrganogramaNode['children'];
};

export const getSubtypeLabel = (subtype: string): string => {
  switch (subtype?.toUpperCase()) {
    case 'CLERO':
      return 'Clero Paroquial';
    case 'MATRIZ':
      return 'Matriz Paroquial';
    case 'COMUNIDADE':
      return 'Comunidade Territorial';
    case 'CONSELHO':
      return 'Conselho Pastoral Paroquial';
    case 'CONSELHO_ECONOMICO':
      return 'Conselho Econômico Paroquial';
    case 'PASTORAL':
      return 'Pastoral Orgânica';
    case 'MOVIMENTO':
      return 'Movimento Apostólico';
    case 'SERVICO_PAROQUIAL':
      return 'Serviço Paroquial';
    case 'MINISTERIO':
      return 'Ministério';
    case 'LAICATO':
      return 'Laicato';
    default:
      return subtype || '';
  }
};

export const getRoleBadgeColor = (theme: Theme, role: string): string => {
  switch (role?.toUpperCase()) {
    case 'PAROCO':
    case 'BISPO_DIOCESANO':
      return theme.palette.error.main;
    case 'VIGARIO':
    case 'DIACONO_PAROQUIAL':
      return theme.palette.warning.main;
    case 'COORDENADOR':
      return theme.palette.info.main;
    case 'MEMBRO_CONSELHO_ECONOMICO':
    case 'MEMBRO_CONSELHO_PASTORAL':
      return theme.palette.success.main;
    case 'SECRETARIO_CONSELHO':
    case 'SECRETARIO_GRUPO':
    case 'SECRETARIA_PAROQUIAL':
      return theme.palette.secondary.main;
    default:
      return theme.palette.grey[600];
  }
};

export const getOrgHeaderStyle = (theme: Theme, subtype: string) => {
  switch (subtype?.toUpperCase()) {
    case 'CLERO':
      return {
        bgcolor: alpha(theme.palette.error.main, 0.06),
        borderColor: alpha(theme.palette.error.main, 0.15),
        textColor: theme.palette.error.dark,
        iconColor: theme.palette.error.main,
        icon: ChurchIcon,
      };
    case 'CONSELHO':
      return {
        bgcolor: alpha(theme.palette.secondary.main, 0.12),
        borderColor: alpha(theme.palette.secondary.main, 0.25),
        textColor: theme.palette.secondary.dark,
        iconColor: theme.palette.secondary.dark,
        icon: SupervisorAccountIcon,
      };
    case 'CONSELHO_ECONOMICO':
      return {
        bgcolor: alpha(theme.palette.success.main, 0.1),
        borderColor: alpha(theme.palette.success.main, 0.22),
        textColor: theme.palette.success.dark,
        iconColor: theme.palette.success.main,
        icon: SupervisorAccountIcon,
      };
    default:
      return {
        bgcolor: theme.custom.subtlePanelBg,
        borderColor: theme.custom.borderSubtle,
        textColor: 'primary.main',
        iconColor: 'primary.main',
        icon: ChurchIcon,
      };
  }
};

export const equalsIgnoreCase = (a?: string | null, b?: string | null): boolean =>
  a != null && b != null && a.toLowerCase() === b.toLowerCase();

export const transformToOrgchartData = (node: OrganogramaNode): OrganogramaChartNode | null => {
  if (!node) return null;
  const childrenOrgs = (node.children || []).filter((c) => c && c.type !== 'MEMBRO');
  return {
    ...node,
    name: node.label,
    title: node.subtype,
    orgChildren: node.children,
    children: childrenOrgs
      .map((c) => transformToOrgchartData(c))
      .filter((c): c is OrganogramaChartNode => c !== null),
  };
};

export const collectNodesBySubtypes = (node: OrganogramaNode, subtypes: string[]): OrganogramaNode[] => {
  if (!node) return [];
  let results: OrganogramaNode[] = [];
  if (subtypes.includes(node.subtype?.toUpperCase())) {
    results.push(node);
  }
  if (node.children) {
    node.children.forEach((child) => {
      results = results.concat(collectNodesBySubtypes(child, subtypes));
    });
  }
  return results;
};

/**
 * Desembrulha o namespace CJS/ESM gerado pelo Vite 8 / Rolldown para `@dabeng/react-orgchart`,
 * preservando componentes `React.forwardRef` válidos (identificados por `$$typeof`).
 */
export const resolveOrganizationChartComponent = <T>(mod: T): T => {
  if (
    typeof mod === 'object' &&
    mod !== null &&
    !('$$typeof' in mod) &&
    'default' in mod &&
    (mod as { default?: unknown }).default != null
  ) {
    return (mod as { default: T }).default;
  }
  return mod;
};
