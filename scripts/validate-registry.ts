import fs from 'node:fs';
import path from 'node:path';
import { COMPONENT_METADATA } from '../packages/ai/src/metadata/index';

const ROOT = process.cwd();
const errors: string[] = [];

const rootRegistryPath = path.resolve(ROOT, 'registry.json');
if (!fs.existsSync(rootRegistryPath)) {
  errors.push('Missing root registry.json. Run pnpm build:registry first.');
} else {
  const registry = JSON.parse(fs.readFileSync(rootRegistryPath, 'utf8'));
  if (registry.name !== 'codefondh') errors.push(`Expected registry.name="codefondh", got "${registry.name}"`);
  if (!Array.isArray(registry.items)) errors.push('registry.items must be an array');

  const itemNames = new Set<string>(registry.items.map((i: { name: string }) => i.name));
  for (const meta of COMPONENT_METADATA) {
    if (!itemNames.has(meta.registryName)) {
      errors.push(`Component ${meta.id} missing from registry.json`);
    }
    const itemFile = path.resolve(ROOT, 'registry/default/ui', `${meta.registryName}.json`);
    if (!fs.existsSync(itemFile)) {
      errors.push(`Missing registry item JSON: ${itemFile}`);
    } else {
      const item = JSON.parse(fs.readFileSync(itemFile, 'utf8'));
      if (!item.files?.[0]?.content) {
        errors.push(`Registry item ${meta.registryName} missing inlined source content`);
      }
      if (!fs.existsSync(path.resolve(ROOT, meta.sourcePath))) {
        errors.push(`Canonical source path missing: ${meta.sourcePath}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error('Registry validation failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`Registry validated: all ${COMPONENT_METADATA.length} components have canonical source & registry JSON.`);
