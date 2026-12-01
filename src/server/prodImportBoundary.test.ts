import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const collectTsFiles = (dir: string): string[] => {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsFiles(full));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      results.push(full);
    }
  }
  return results;
};

describe('Phase 6: Client Production Import Boundary', () => {
  it('forbids importing resolve.ts or curveballs.ts from production client files', () => {
    const clientRoot = path.resolve(process.cwd(), 'src/client');
    const files = collectTsFiles(clientRoot);
    const forbidden = /shared\/game\/(resolve|curveballs)/;

    for (const file of files) {
      const normalized = file.replace(/\\/g, '/');
      if (
        normalized.endsWith('/api/LocalGameApi.ts') ||
        normalized.includes('.test.')
      ) {
        continue;
      }
      const content = fs.readFileSync(file, 'utf8');
      expect(content, `Forbidden server-only import in ${normalized}`).not.toMatch(
        forbidden
      );
    }
  });
});
