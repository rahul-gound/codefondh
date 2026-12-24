import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { COMPONENT_METADATA } from '@codefondh/ai';

describe('shadcn-compatible Registry Output', () => {
  it('contains root registry.json and all 40 component JSON files with source content', () => {
    const rootRegistryPath = path.resolve(process.cwd(), 'registry.json');
    expect(fs.existsSync(rootRegistryPath)).toBe(true);
    const registry = JSON.parse(fs.readFileSync(rootRegistryPath, 'utf8'));
    expect(registry.name).toBe('codefondh');
    expect(registry.items.length).toBe(42); // 40 UI components + utils + motion-hooks

    for (const meta of COMPONENT_METADATA) {
      const itemPath = path.resolve(process.cwd(), 'registry/default/ui', `${meta.registryName}.json`);
      expect(fs.existsSync(itemPath), `Missing ${itemPath}`).toBe(true);
      const item = JSON.parse(fs.readFileSync(itemPath, 'utf8'));
      expect(item.files[0].content.length).toBeGreaterThan(50);
    }
  });
});
