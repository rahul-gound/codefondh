import { componentIdSchema, validateComponentConfig, type ComponentId } from '@codefondh/ai';

export interface DecodedPreviewPayload {
  valid: boolean;
  componentId?: ComponentId;
  config?: Record<string, unknown>;
  error?: string;
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodePreviewConfig(componentId: ComponentId, config: Record<string, unknown>): string {
  const payload = JSON.stringify({ id: componentId, config });
  return toBase64Url(payload);
}

export function decodePreviewConfig(encoded: string): DecodedPreviewPayload {
  if (!encoded || encoded.length > 8192) {
    return { valid: false, error: 'Preview payload is missing or exceeds the 8 KB safety limit.' };
  }
  try {
    const parsed = JSON.parse(fromBase64Url(encoded)) as { id?: unknown; config?: unknown };
    const idCheck = componentIdSchema.safeParse(parsed?.id);
    if (!idCheck.success) {
      return { valid: false, error: 'Invalid or unknown component ID in preview URL.' };
    }
    if (!parsed.config || typeof parsed.config !== 'object' || Array.isArray(parsed.config)) {
      return { valid: false, error: 'Preview configuration must be a plain JSON object.' };
    }
    const validation = validateComponentConfig(idCheck.data, parsed.config as Record<string, unknown>);
    if (!validation.valid) {
      return {
        valid: false,
        componentId: idCheck.data,
        error: validation.errors.map((e) => `${e.path}: ${e.message}`).join('; '),
      };
    }
    return {
      valid: true,
      componentId: idCheck.data,
      config: validation.normalizedConfig,
    };
  } catch {
    return { valid: false, error: 'Malformed preview payload.' };
  }
}
