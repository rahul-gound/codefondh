import fs from 'node:fs';
import path from 'node:path';
import { COMPONENT_METADATA } from '../packages/ai/src/metadata/index';

const ROOT = process.cwd();
const OUT_DIR = path.resolve(ROOT, 'registry/default');
const UI_DIR = path.resolve(OUT_DIR, 'ui');
const EFFECTS_DIR = path.resolve(OUT_DIR, 'effects');
const PUBLIC_R_DIR = path.resolve(ROOT, 'apps/website/public/r');

fs.mkdirSync(UI_DIR, { recursive: true });
fs.mkdirSync(EFFECTS_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_R_DIR, { recursive: true });

const utilFiles = [
  { path: 'packages/react/src/utilities/cn.ts', target: 'lib/utils.ts', type: 'registry:lib' },
  { path: 'packages/react/src/utilities/icons.ts', target: 'lib/icons.ts', type: 'registry:lib' },
];

const effectFiles = [
  { path: 'packages/react/src/hooks/useReducedMotion.ts', target: 'hooks/use-reduced-motion.ts', type: 'registry:hook' },
  { path: 'packages/react/src/hooks/useRipple.ts', target: 'hooks/use-ripple.ts', type: 'registry:hook' },
  { path: 'packages/react/src/hooks/useMagnetic.ts', target: 'hooks/use-magnetic.ts', type: 'registry:hook' },
];

const registryItems: Record<string, unknown>[] = [];

// Write utils registry item
const utilsItem = {
  $schema: 'https://ui.shadcn.com/schema/registry-item.json',
  name: 'utils',
  type: 'registry:lib',
  title: 'CodeFondh Utilities',
  description: 'Shared class merging, radius/shadow resolution, safe color sanitization, and icon allowlist helpers.',
  dependencies: ['clsx', 'tailwind-merge', 'lucide-react'],
  files: utilFiles.map((f) => ({
    path: f.path,
    target: f.target,
    type: f.type,
    content: fs.readFileSync(path.resolve(ROOT, f.path), 'utf8'),
  })),
};
fs.writeFileSync(path.resolve(UI_DIR, 'utils.json'), JSON.stringify(utilsItem, null, 2) + '\n');
fs.writeFileSync(path.resolve(PUBLIC_R_DIR, 'utils.json'), JSON.stringify(utilsItem, null, 2) + '\n');
registryItems.push({
  name: utilsItem.name,
  type: utilsItem.type,
  title: utilsItem.title,
  description: utilsItem.description,
  dependencies: utilsItem.dependencies,
  files: utilFiles.map((f) => ({ path: f.path, target: f.target, type: f.type })),
});

// Write motion hooks registry item
const motionHooksItem = {
  $schema: 'https://ui.shadcn.com/schema/registry-item.json',
  name: 'motion-hooks',
  type: 'registry:hook',
  title: 'CodeFondh Motion Hooks',
  description: 'Accessible reduced-motion, ripple, and magnetic pointer hooks powered by Motion.',
  dependencies: ['motion'],
  files: effectFiles.map((f) => ({
    path: f.path,
    target: f.target,
    type: f.type,
    content: fs.readFileSync(path.resolve(ROOT, f.path), 'utf8'),
  })),
};
fs.writeFileSync(path.resolve(EFFECTS_DIR, 'motion-hooks.json'), JSON.stringify(motionHooksItem, null, 2) + '\n');
fs.writeFileSync(path.resolve(PUBLIC_R_DIR, 'motion-hooks.json'), JSON.stringify(motionHooksItem, null, 2) + '\n');
registryItems.push({
  name: motionHooksItem.name,
  type: motionHooksItem.type,
  title: motionHooksItem.title,
  description: motionHooksItem.description,
  dependencies: motionHooksItem.dependencies,
  files: effectFiles.map((f) => ({ path: f.path, target: f.target, type: f.type })),
});

// Write all 20 component registry items from canonical source
for (const meta of COMPONENT_METADATA) {
  const absSource = path.resolve(ROOT, meta.sourcePath);
  if (!fs.existsSync(absSource)) {
    throw new Error(`Missing canonical source file for ${meta.id}: ${meta.sourcePath}`);
  }
  const sourceContent = fs.readFileSync(absSource, 'utf8');
  const fileTarget = `components/ui/${meta.registryName}.tsx`;

  const item = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: meta.registryName,
    type: 'registry:ui',
    title: meta.displayName,
    description: meta.purpose,
    dependencies: meta.dependencies,
    registryDependencies: meta.registryDependencies,
    meta: {
      version: meta.version,
      category: meta.category,
      supports3D: meta.supports3D,
      supportedAnimations: meta.supportedAnimations,
    },
    files: [
      {
        path: meta.sourcePath,
        target: fileTarget,
        type: 'registry:ui',
        content: sourceContent,
      },
    ],
  };

  fs.writeFileSync(path.resolve(UI_DIR, `${meta.registryName}.json`), JSON.stringify(item, null, 2) + '\n');
  fs.writeFileSync(path.resolve(PUBLIC_R_DIR, `${meta.registryName}.json`), JSON.stringify(item, null, 2) + '\n');
  registryItems.push({
    name: meta.registryName,
    type: 'registry:ui',
    title: meta.displayName,
    description: meta.purpose,
    dependencies: meta.dependencies,
    registryDependencies: meta.registryDependencies,
    files: [{ path: meta.sourcePath, target: fileTarget, type: 'registry:ui' }],
  });
}

const rootRegistry = {
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'codefondh',
  homepage: 'https://github.com/rahul-gound/codefondh',
  items: registryItems,
};

fs.writeFileSync(path.resolve(ROOT, 'registry.json'), JSON.stringify(rootRegistry, null, 2) + '\n');
fs.writeFileSync(path.resolve(OUT_DIR, 'registry.json'), JSON.stringify(rootRegistry, null, 2) + '\n');
fs.writeFileSync(path.resolve(PUBLIC_R_DIR, 'registry.json'), JSON.stringify(rootRegistry, null, 2) + '\n');

console.log(`Built CodeFondh registry: ${registryItems.length} items (${COMPONENT_METADATA.length} UI components + utils + motion-hooks).`);
