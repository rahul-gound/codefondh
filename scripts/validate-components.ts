import fs from 'node:fs';
import path from 'node:path';
import {
  COMPONENT_METADATA,
  PRESETS,
  configSchemas,
  getJsonSchemaForComponent,
  validateComponentConfig,
} from '../packages/ai/src/index';

const ROOT = process.cwd();
const errors: string[] = [];

if (COMPONENT_METADATA.length !== 40) {
  errors.push(`Expected exactly 40 components (20 foundation + 20 merchant/SaaS), found ${COMPONENT_METADATA.length}.`);
}

for (const meta of COMPONENT_METADATA) {
  const schema = configSchemas[meta.id];
  if (!schema) {
    errors.push(`Missing Zod schema for ${meta.id}`);
    continue;
  }

  // Verify defaults pass canonical schema
  const check = validateComponentConfig(meta.id, meta.defaults);
  if (!check.valid) {
    errors.push(`Invalid defaults for ${meta.id}: ${JSON.stringify(check.errors)}`);
  }

  // Verify every control maps to a real schema key
  const schemaKeys = new Set(Object.keys(schema.shape));
  for (const ctrl of meta.controls) {
    if (!schemaKeys.has(ctrl.key)) {
      errors.push(`Control "${ctrl.key}" on ${meta.id} does not exist in its Zod schema`);
    }
  }

  // Verify JSON schema generation works
  const jsonSchema = getJsonSchemaForComponent(meta.id);
  if (!jsonSchema || typeof jsonSchema !== 'object') {
    errors.push(`Failed to generate JSON Schema for ${meta.id}`);
  }

  // Verify source file exists
  if (!fs.existsSync(path.resolve(ROOT, meta.sourcePath))) {
    errors.push(`Missing component file: ${meta.sourcePath}`);
  }
}

// Verify all 7 presets produce valid configs on every component
for (const preset of PRESETS) {
  for (const [compId, override] of Object.entries(preset.overrides)) {
    const meta = COMPONENT_METADATA.find((c) => c.id === compId);
    if (!meta) {
      errors.push(`Preset ${preset.id} references unknown component ${compId}`);
      continue;
    }
    const result = validateComponentConfig(meta.id, override as Record<string, unknown>);
    if (!result.valid) {
      errors.push(`Preset ${preset.id} produces invalid config for ${compId}: ${JSON.stringify(result.errors)}`);
    }
  }
}

if (errors.length > 0) {
  console.error('Component validation failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`Validated all ${COMPONENT_METADATA.length} components, controls, JSON Schemas, and ${PRESETS.length} presets.`);
