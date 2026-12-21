import ts from 'typescript';

/**
 * Garante as invariantes estruturais de diálogos, formulários e botões definidas em
 * `DESIGN_SYSTEM.md` e `.agents/rules/frontend-design-system.md` usando a AST do TypeScript.
 */
function checkFile(code: string, file: string): string[] {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const imported = new Map<string, string>();

  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
    const mod = statement.moduleSpecifier.text;
    if (statement.importClause?.name) {
      imported.set(statement.importClause.name.text, `${mod}:${mod.split('/').pop() ?? ''}`);
    }
    const bindings = statement.importClause?.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) {
      for (const el of bindings.elements) {
        imported.set(el.name.text, `${mod}:${(el.propertyName ?? el.name).text}`);
      }
    }
  }

  const resolvedName = (tag: string): string | undefined => {
    const entry = imported.get(tag);
    if (!entry) return tag;
    return entry.split(':')[1];
  };

  const resolvedModule = (tag: string): string | undefined => {
    const entry = imported.get(tag);
    return entry ? entry.split(':')[0] : undefined;
  };

  const hasAttr = (node: ts.JsxOpeningLikeElement, attrName: string): boolean =>
    node.attributes.properties.some(
      (p) => ts.isJsxAttribute(p) && p.name.getText(source) === attrName
    );

  const hasSizeSmall = (node: ts.JsxOpeningLikeElement): boolean => {
    const attr = node.attributes.properties.find(
      (p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText(source) === 'size'
    );
    if (!attr || !attr.initializer) return false;
    const text = attr.initializer.getText(source);
    return text.includes("'small'") || text.includes('"small"');
  };

  const isInsideTag = (node: ts.Node, targetName: string): boolean => {
    let parent: ts.Node | undefined = node.parent;
    while (parent) {
      if (ts.isJsxElement(parent) && resolvedName(parent.openingElement.tagName.getText(source)) === targetName) {
        return true;
      }
      parent = parent.parent;
    }
    return false;
  };

  const issues: string[] = [];

  const walk = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const rawTag = node.tagName.getText(source);
      const name = resolvedName(rawTag);
      const mod = resolvedModule(rawTag) ?? '';

      if (name === 'Typography' && isInsideTag(node, 'DialogTitle')) {
        issues.push(`${file}: <Typography> aninhada dentro de <DialogTitle>`);
      }

      if (name === 'DialogContent') {
        if (!hasAttr(node, 'dividers')) {
          issues.push(`${file}: <DialogContent> sem dividers`);
        }
        const sxAttr = node.attributes.properties.find(
          (p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText(source) === 'sx'
        );
        if (!sxAttr?.initializer?.getText(source).includes('DIALOG_CONTENT_SCROLL_SX')) {
          issues.push(`${file}: <DialogContent> sem DIALOG_CONTENT_SCROLL_SX`);
        }
      }

      if (rawTag === 'form' && !hasAttr(node, 'noValidate')) {
        issues.push(`${file}: <form> sem noValidate`);
      }

      if (name === 'TextField' && isInsideTag(node, 'Dialog') && !hasSizeSmall(node)) {
        issues.push(`${file}: <TextField> em <Dialog> sem size="small"`);
      }

      if ((name === 'Button' || name === 'IconButton') && mod.startsWith('@mui/material')) {
        issues.push(`${file}: uso cru de <${name}> do MUI fora de shared/presentation/components/`);
      }
    }

    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.expression.getText(source) === 'window' &&
      (node.expression.name.text === 'confirm' || node.expression.name.text === 'alert')
    ) {
      issues.push(`${file}: uso proibido de window.${node.expression.name.text}()`);
    }

    ts.forEachChild(node, walk);
  };

  walk(source);
  return issues;
}

describe('dialogArchitecture', () => {
  it('detecta violações estruturais em fixtures sintéticas', () => {
    const sample = `
      import { Button, Dialog, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
      const ui = (
        <Dialog open>
          <DialogTitle><Typography>Título</Typography></DialogTitle>
          <form>
            <DialogContent>
              <TextField label="Nome" />
              <Button>Ok</Button>
            </DialogContent>
          </form>
        </Dialog>
      );
      window.confirm('Tem certeza?');
    `;
    const found = checkFile(sample, 'fixture.tsx');
    expect(found).toHaveLength(7);
  });

  it('todos os contextos cumprem regras de Dialog, form, botões e confirmação acessível', () => {
    const files = import.meta.glob<string>('/src/contextos/**/*.tsx', {
      query: '?raw',
      import: 'default',
      eager: true,
    });
    const issues = Object.entries(files)
      .filter(([file]) => !file.includes('.test.'))
      .flatMap(([file, code]) => checkFile(code, file));
    expect(issues).toEqual([]);
  });

  it('usa exclusivamente a família MUI Filled (proibidos Outlined, Rounded, Sharp e TwoTone)', () => {
    const files = import.meta.glob<string>('/src/**/*.{ts,tsx}', {
      query: '?raw',
      import: 'default',
      eager: true,
    });
    const nonFilledPattern = /@mui\/icons-material\/[A-Za-z0-9]+(?:Outlined|Rounded|Sharp|TwoTone)['"]/g;
    const violations = Object.entries(files)
      .filter(([file]) => !file.includes('.test.'))
      .flatMap(([file, code]) =>
        [...code.matchAll(nonFilledPattern)].map((m) => `${file}: ${m[0]}`)
      );
    expect(violations).toEqual([]);
  });
});
