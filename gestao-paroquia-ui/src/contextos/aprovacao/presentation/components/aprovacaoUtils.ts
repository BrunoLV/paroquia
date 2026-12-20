export type TipoAprovacaoTab = 'EVENTOS' | 'PROJETOS' | 'USUARIOS' | 'VINCULOS_SACRAMENTAIS';

export const parsePayload = (jsonStr: string | null) => {
  if (!jsonStr) return null;
  try {
    return JSON.parse(jsonStr);
  } catch {
    return null;
  }
};
