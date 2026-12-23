import { describe, it, expect } from 'vitest';
import {
  COMPONENT_METADATA,
  PRESETS,
  configSchemas,
  getJsonSchemaForComponent,
  validateComponentConfig,
} from '@codefondh/ai';

describe('AI Schemas, Metadata & Presets', () => {
  it('defines exactly 20 v1 components with valid defaults and JSON Schema', () => {
    expect(COMPONENT_METADATA).toHaveLength(20);
    for (const meta of COMPONENT_METADATA) {
      const result = validateComponentConfig(meta.id, meta.defaults);
      expect(result.valid, `Invalid defaults for ${meta.id}`).toBe(true);
      const schema = getJsonSchemaForComponent(meta.id);
      expect(schema).toBeTypeOf('object');
      const keys = Object.keys(configSchemas[meta.id].shape);
      for (const ctrl of meta.controls) {
        expect(keys).toContain(ctrl.key);
      }
    }
  });

  it('rejects unsupported properties instead of silently discarding them', () => {
    const res = validateComponentConfig('button', {
      variant: 'primary',
      injectedScript: 'alert(1)',
    });
    expect(res.valid).toBe(false);
    expect(res.unsupportedProps).toContain('injectedScript');
  });

  it('rejects unsafe color injection strings', () => {
    const res = validateComponentConfig('button', {
      background: 'url(javascript:alert(1))',
    });
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThan(0);
  });

  it('validates all 7 presets across every overridden component', () => {
    expect(PRESETS).toHaveLength(7);
    for (const preset of PRESETS) {
      for (const [id, override] of Object.entries(preset.overrides)) {
        const res = validateComponentConfig(id as any, override as Record<string, unknown>);
        expect(res.valid, `Preset ${preset.id} invalid on ${id}`).toBe(true);
      }
    }
  });
});
