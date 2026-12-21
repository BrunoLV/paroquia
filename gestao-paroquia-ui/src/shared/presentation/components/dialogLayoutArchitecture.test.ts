import { describe, expect, it } from 'vitest';

/**
 * Guarda de layout de diálogos (`DESIGN_SYSTEM.md` §3 e §4): ordem dos botões e espaçamento dos cartões.
 * Análise textual do código-fonte; complementa `dialogArchitecture.test.ts`, que cuida da estrutura (AST).
 */

/** Extrai o texto de cada `<ActionButton .../>` respeitando chaves aninhadas (ex.: `icon={<CloseIcon />}`). */
function actionButtons(code: string): string[] {
  const out: string[] = [];
  for (const m of code.matchAll(/<ActionButton\b/g)) {
    let i = (m.index ?? 0) + m[0].length;
    let depth = 0;
    for (; i < code.length; i += 1) {
      const c = code[i];
      if (c === '{') depth += 1;
      else if (c === '}') depth -= 1;
      else if (depth === 0 && c === '>') break;
    }
    out.push(code.slice((m.index ?? 0) + m[0].length, i));
  }
  return out;
}

const titleOf = (button: string): string => /title="([^"]*)"/.exec(button)?.[1] ?? '';
const FECHAMENTO = new Set(['Cancelar', 'Fechar']);

export function checkLayout(code: string, file: string): string[] {
  const errors: string[] = [];
  for (const b of actionButtons(code)) {
    if (FECHAMENTO.has(titleOf(b)) && !b.includes('color="secondary"')) {
      errors.push(`${file}: "${titleOf(b)}" deve usar color="secondary"`);
    }
  }
  for (const m of code.matchAll(/<DialogActions\b[^>]*>([\s\S]*?)<\/DialogActions>/g)) {
    const titles = actionButtons(m[1]).map(titleOf);
    const idx = titles.findIndex((t) => FECHAMENTO.has(t));
    if (titles.length >= 2 && idx > 0) errors.push(`${file}: Cancelar/Fechar deve ser o primeiro botão de DialogActions`);
  }
  if (/(Modal|Dialog)\.tsx$/.test(file)) {
    for (const m of code.matchAll(/<CardContent\b([^>]*)>/g)) {
      if (!(m[1].includes('p: 2') && m[1].includes('pb: 2'))) {
        errors.push(`${file}: CardContent deve usar sx={{ p: 2, '&:last-child': { pb: 2 } }}`);
      }
    }
    for (const m of code.matchAll(/<Grid container\b([^>]*)>/g)) {
      const spacing = /spacing=\{?"?([\d.]+)/.exec(m[1])?.[1];
      if (spacing !== '2') errors.push(`${file}: Grid container deve usar spacing={2}`);
    }
  }
  return errors;
}

describe('dialogLayoutArchitecture', () => {
  it('detecta violações em fixtures sintéticas', () => {
    const ruim = `<DialogActions><ActionButton title="Salvar" icon={<SaveIcon />} />
      <ActionButton title="Cancelar" icon={<CloseIcon />} /></DialogActions>
      <CardContent><Grid container spacing={3}></Grid></CardContent>`;
    const erros = checkLayout(ruim, 'FooModal.tsx');
    expect(erros.some((e) => e.includes('color="secondary"'))).toBe(true);
    expect(erros.some((e) => e.includes('primeiro botão'))).toBe(true);
    expect(erros.some((e) => e.includes('CardContent'))).toBe(true);
    expect(erros.some((e) => e.includes('spacing={2}'))).toBe(true);
  });

  it('aceita o padrão canônico', () => {
    const bom = `<DialogActions><ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" />
      <ActionButton title="Salvar" icon={<SaveIcon />} /></DialogActions>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}><Grid container spacing={2}></Grid></CardContent>`;
    expect(checkLayout(bom, 'FooModal.tsx')).toEqual([]);
  });

  it('todos os contextos seguem ordem de botões e espaçamento de cartões dos diálogos', () => {
    const files = import.meta.glob<string>('/src/**/*.tsx', { query: '?raw', import: 'default', eager: true });
    const errors = Object.entries(files)
      .filter(([file]) => !file.endsWith('.test.tsx'))
      .flatMap(([file, code]) => checkLayout(code, file));
    expect(errors).toEqual([]);
  });
});
