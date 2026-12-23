import * as React from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Monitor,
  Moon,
  RotateCcw,
  Search,
  Smartphone,
  Sun,
  Tablet,
} from 'lucide-react';
import {
  COMPONENT_CATEGORIES,
  COMPONENT_METADATA,
  COMPONENT_METADATA_BY_ID,
  PRESETS,
  applyPreset,
  componentIdSchema,
  getJsonSchemaForComponent,
  validateComponentConfig,
  type ComponentId,
  type PresetDefinition,
  type PropControlDef,
} from '@codefondh/ai';
import { RenderNode, encodePreviewConfig } from '@codefondh/renderer';
import { Badge, cn } from '@codefondh/react';

interface StudioPageProps {
  initialComponentId?: string;
  globalTheme: 'light' | 'dark';
  onNavigate: (to: string) => void;
}

const STORAGE_KEY = 'codefondh.studio.configs.v1';

function loadSavedConfigs(): Partial<Record<ComponentId, Record<string, unknown>>> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export const StudioPage: React.FC<StudioPageProps> = ({
  initialComponentId,
  globalTheme,
  onNavigate,
}) => {
  const resolvedInitial = componentIdSchema.safeParse(initialComponentId);
  const selectedId: ComponentId = resolvedInitial.success ? resolvedInitial.data : 'button';
  const meta = COMPONENT_METADATA_BY_ID[selectedId];

  const [searchQuery, setSearchQuery] = React.useState('');
  const [category, setCategory] = React.useState<string>('All');
  const [viewport, setViewport] = React.useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewTheme, setPreviewTheme] = React.useState<'light' | 'dark'>(globalTheme);
  const [previewBg, setPreviewBg] = React.useState<'dot' | 'grid' | 'solid' | 'muted'>('dot');
  const [activePreset, setActivePreset] = React.useState<PresetDefinition['id'] | ''>('');
  const [outputTab, setOutputTab] = React.useState<'jsx' | 'json' | 'install' | 'schema'>('jsx');
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const [configs, setConfigs] = React.useState<Partial<Record<ComponentId, Record<string, unknown>>>>(() =>
    typeof window !== 'undefined' ? loadSavedConfigs() : {},
  );

  React.useEffect(() => {
    setPreviewTheme(globalTheme);
  }, [globalTheme]);

  React.useEffect(() => {
    setActivePreset('');
  }, [selectedId]);

  const currentConfig = React.useMemo(
    () => ({ ...meta.defaults, ...(configs[selectedId] ?? {}) }),
    [configs, meta.defaults, selectedId],
  );

  const validation = React.useMemo(
    () => validateComponentConfig(selectedId, currentConfig),
    [selectedId, currentConfig],
  );

  const jsonSchema = React.useMemo(
    () => JSON.stringify(getJsonSchemaForComponent(selectedId), null, 2),
    [selectedId],
  );

  const persistConfig = (id: ComponentId, next: Record<string, unknown>) => {
    setConfigs((prev) => {
      const updated = { ...prev, [id]: next };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore quota errors
      }
      return updated;
    });
  };

  const updateProp = (key: string, value: unknown) => {
    const next = { ...currentConfig };
    if (value === '' && ['background', 'foreground', 'borderColor', 'focusColor', 'dotColor', 'accentColor', 'trackColor', 'thumbColor', 'indicatorColor', 'color', 'shimmerColor'].includes(key)) {
      delete next[key];
    } else {
      next[key] = value;
    }
    setActivePreset('');
    persistConfig(selectedId, next);
  };

  const handleReset = () => {
    setActivePreset('');
    persistConfig(selectedId, { ...meta.defaults });
  };

  const handleApplyPreset = (presetId: PresetDefinition['id']) => {
    setActivePreset(presetId);
    const next = applyPreset(selectedId, meta.defaults, presetId);
    persistConfig(selectedId, next);
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  const exportConfigFile = () => {
    const blob = new Blob([JSON.stringify({ componentId: selectedId, config: validation.normalizedConfig }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codefondh-${selectedId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredComponents = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COMPONENT_METADATA.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.purpose.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [category, searchQuery]);

  const groupedControls = React.useMemo(() => {
    const groups = new Map<string, PropControlDef[]>();
    for (const ctrl of meta.controls) {
      const list = groups.get(ctrl.section) ?? [];
      list.push(ctrl);
      groups.set(ctrl.section, list);
    }
    return Array.from(groups.entries());
  }, [meta.controls]);

  const previewUrl = `/preview?data=${encodePreviewConfig(selectedId, validation.normalizedConfig)}&theme=${previewTheme}`;

  const viewportWidth = viewport === 'mobile' ? '390px' : viewport === 'tablet' ? '768px' : '100%';

  return (
    <div className="mx-auto flex max-w-[1480px] flex-col gap-0 lg:min-h-[calc(100vh-60px)] lg:flex-row">
      {/* LEFT CATALOGUE SIDEBAR */}
      <aside className="flex w-full shrink-0 flex-col border-b border-[var(--cf-border)] bg-[var(--cf-surface)] lg:w-[248px] lg:border-b-0 lg:border-r">
        <div className="flex flex-col gap-2.5 border-b border-[var(--cf-border)] p-3">
          <div className="flex items-center gap-2 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-[var(--cf-muted-fg)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 20 components…"
              className="w-full bg-transparent text-xs text-[var(--cf-fg)] placeholder:text-[var(--cf-muted-fg)] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {COMPONENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'rounded-md px-2 py-0.5 text-[10.5px] font-medium transition-colors cursor-pointer',
                  category === cat
                    ? 'bg-[var(--cf-primary)] text-[var(--cf-primary-fg)]'
                    : 'bg-[var(--cf-surface-muted)] text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)]',
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <nav
          aria-label="Component catalogue"
          className="flex max-h-[220px] flex-row gap-1 overflow-x-auto p-2 lg:max-h-[calc(100vh-170px)] lg:flex-col lg:overflow-y-auto"
        >
          {filteredComponents.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(`/components/${item.id}`)}
                className={cn(
                  'flex shrink-0 items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer lg:w-full',
                  active
                    ? 'bg-[var(--cf-accent-soft)] text-[var(--cf-accent)]'
                    : 'text-[var(--cf-muted-fg)] hover:bg-[var(--cf-surface-muted)] hover:text-[var(--cf-fg)]',
                )}
              >
                <span className="truncate">{item.displayName}</span>
                {item.supports3D && (
                  <span className="hidden rounded bg-[var(--cf-surface-muted)] px-1 py-0.5 font-mono text-[9px] text-[var(--cf-muted-fg)] lg:inline">
                    3D
                  </span>
                )}
              </button>
            );
          })}
          {filteredComponents.length === 0 && (
            <div className="px-3 py-4 text-xs text-[var(--cf-muted-fg)]">No matching components.</div>
          )}
        </nav>
      </aside>

      {/* CENTER PREVIEW & CODE OUTPUT */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Studio Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cf-border)] bg-[var(--cf-surface)] px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <h1 className="text-sm font-semibold text-[var(--cf-fg)]">{meta.displayName}</h1>
            <Badge variant="soft" size="sm">{meta.category}</Badge>
            <span className="hidden font-mono text-[11px] text-[var(--cf-muted-fg)] xl:inline">
              v{meta.version}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Presets */}
            <select
              aria-label="Apply style preset"
              value={activePreset}
              onChange={(e) => {
                if (e.target.value) handleApplyPreset(e.target.value as PresetDefinition['id']);
              }}
              className="h-8 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] px-2 text-xs font-medium text-[var(--cf-fg)] focus:outline-none focus:ring-2 focus:ring-[var(--cf-ring)] cursor-pointer"
            >
              <option value="">Presets…</option>
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            {/* Viewport */}
            <div className="flex items-center rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] p-0.5">
              {(
                [
                  ['desktop', Monitor, 'Desktop'],
                  ['tablet', Tablet, 'Tablet (768px)'],
                  ['mobile', Smartphone, 'Mobile (390px)'],
                ] as const
              ).map(([mode, Icon, label]) => (
                <button
                  key={mode}
                  type="button"
                  title={label}
                  aria-label={label}
                  onClick={() => setViewport(mode)}
                  className={cn(
                    'inline-flex h-6.5 w-6.5 items-center justify-center rounded-md transition-colors cursor-pointer',
                    viewport === mode
                      ? 'bg-[var(--cf-surface)] text-[var(--cf-fg)] shadow-xs'
                      : 'text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)]',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>

            {/* Background */}
            <select
              aria-label="Preview background"
              value={previewBg}
              onChange={(e) => setPreviewBg(e.target.value as any)}
              className="h-8 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] px-2 text-xs text-[var(--cf-fg)] cursor-pointer"
            >
              <option value="dot">Dots</option>
              <option value="grid">Grid</option>
              <option value="solid">Solid</option>
              <option value="muted">Muted</option>
            </select>

            {/* Preview Theme */}
            <button
              type="button"
              aria-label="Toggle preview theme"
              onClick={() => setPreviewTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] text-[var(--cf-fg)] cursor-pointer"
            >
              {previewTheme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={handleReset}
              title="Reset to defaults"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] px-2.5 text-xs font-medium text-[var(--cf-fg)] hover:bg-[var(--cf-surface-muted)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <a
              href={previewUrl}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(previewUrl);
              }}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] px-2.5 text-xs font-medium text-[var(--cf-accent)] hover:bg-[var(--cf-accent-soft)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Share URL</span>
            </a>
          </div>
        </div>

        {/* Validation Error Banner */}
        {!validation.valid && (
          <div className="border-b border-[var(--cf-destructive)]/30 bg-[var(--cf-destructive)]/8 px-4 py-2 text-xs text-[var(--cf-destructive)]">
            <strong>Validation error:</strong>{' '}
            {validation.errors.map((e) => `${e.path}: ${e.message}`).join(' · ')}
          </div>
        )}

        {/* Live Preview Canvas */}
        <div className="flex flex-1 items-center justify-center overflow-auto bg-[var(--cf-surface-muted)]/45 p-4 sm:p-8">
          <div
            data-theme={previewTheme}
            className={cn(
              'relative flex min-h-[320px] items-center justify-center rounded-2xl border border-[var(--cf-border-strong)] p-8 text-[var(--cf-fg)] transition-all duration-300',
              previewTheme === 'dark' ? 'dark bg-[#09090B]' : 'bg-[#FAFAFA]',
              previewBg === 'dot' && 'cf-dot-grid',
              previewBg === 'grid' && 'cf-subtle-grid',
              previewBg === 'solid' && (previewTheme === 'dark' ? 'bg-[#111113]' : 'bg-white'),
              previewBg === 'muted' && (previewTheme === 'dark' ? 'bg-[#18181B]' : 'bg-[#F4F4F5]'),
            )}
            style={{
              width: viewportWidth,
              maxWidth: '100%',
              boxShadow: 'var(--cf-shadow-soft)',
            }}
          >
            <RenderNode componentId={selectedId} config={validation.normalizedConfig} />
          </div>
        </div>

        {/* Code / Config / Install / JSON Schema Panel */}
        <div className="border-t border-[var(--cf-border)] bg-[var(--cf-surface)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cf-border)] px-4 py-2">
            <div className="flex items-center gap-1">
              {(
                [
                  ['jsx', 'JSX'],
                  ['json', 'Config JSON'],
                  ['install', 'Install'],
                  ['schema', 'JSON Schema'],
                ] as const
              ).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setOutputTab(tab)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                    outputTab === tab
                      ? 'bg-[var(--cf-surface-muted)] text-[var(--cf-fg)]'
                      : 'text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)]',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={exportConfigFile}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--cf-border)] px-2 text-[11px] font-medium text-[var(--cf-fg)] hover:bg-[var(--cf-surface-muted)] cursor-pointer"
              >
                <Download className="h-3 w-3" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => {
                  const text =
                    outputTab === 'jsx'
                      ? validation.jsx
                      : outputTab === 'json'
                        ? JSON.stringify(validation.normalizedConfig, null, 2)
                        : outputTab === 'install'
                          ? validation.installCommand
                          : jsonSchema;
                  copyText(outputTab, text);
                }}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-[var(--cf-primary)] px-2.5 text-[11px] font-medium text-[var(--cf-primary-fg)] cursor-pointer"
              >
                {copiedKey === outputTab ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedKey === outputTab ? 'Copied' : `Copy ${outputTab.toUpperCase()}`}
              </button>
            </div>
          </div>

          <pre className="max-h-[210px] overflow-auto bg-[var(--cf-bg)] p-4 font-mono text-xs leading-relaxed text-[var(--cf-fg)]">
            {outputTab === 'jsx' && validation.jsx}
            {outputTab === 'json' && JSON.stringify(validation.normalizedConfig, null, 2)}
            {outputTab === 'install' &&
              `${validation.installCommand}\n\n# Dependencies:\n${validation.dependencies.join(', ')}\n\n# Canonical source path:\n${meta.sourcePath}\n\n# Registry item JSON:\nregistry/default/ui/${meta.registryName}.json`}
            {outputTab === 'schema' && jsonSchema}
          </pre>
        </div>
      </div>

      {/* RIGHT METADATA-DRIVEN PROPERTY INSPECTOR */}
      <aside className="flex w-full shrink-0 flex-col border-t border-[var(--cf-border)] bg-[var(--cf-surface)] lg:w-[300px] lg:border-l lg:border-t-0">
        <div className="border-b border-[var(--cf-border)] px-4 py-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--cf-fg)]">
            Property Inspector
          </h2>
          <p className="mt-0.5 text-[11px] text-[var(--cf-muted-fg)]">
            Generated from canonical metadata ({meta.controls.length} supported controls).
          </p>
        </div>

        <div className="flex max-h-[420px] flex-col gap-5 overflow-y-auto p-4 lg:max-h-[calc(100vh-130px)]">
          {groupedControls.map(([section, controls]) => (
            <div key={section} className="flex flex-col gap-3">
              <div className="border-b border-[var(--cf-border)] pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--cf-muted-fg)]">
                {section}
              </div>

              {controls.map((ctrl) => {
                const rawVal = currentConfig[ctrl.key];
                if (ctrl.type === 'boolean') {
                  return (
                    <label
                      key={ctrl.key}
                      className="flex items-center justify-between gap-2 text-xs text-[var(--cf-fg)] cursor-pointer"
                    >
                      <span>{ctrl.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(rawVal)}
                        onChange={(e) => updateProp(ctrl.key, e.target.checked)}
                        className="h-4 w-4 accent-[var(--cf-accent)] cursor-pointer"
                      />
                    </label>
                  );
                }

                if (ctrl.type === 'select') {
                  return (
                    <label key={ctrl.key} className="flex flex-col gap-1 text-xs">
                      <span className="font-medium text-[var(--cf-fg)]">{ctrl.label}</span>
                      <select
                        value={String(rawVal ?? '')}
                        onChange={(e) => {
                          const v = e.target.value;
                          updateProp(
                            ctrl.key,
                            ctrl.key === 'fontWeight' ? Number(v) : v,
                          );
                        }}
                        className="h-8 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] px-2 text-xs text-[var(--cf-fg)] focus:outline-none focus:ring-2 focus:ring-[var(--cf-ring)] cursor-pointer"
                      >
                        {ctrl.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                }

                if (ctrl.type === 'number') {
                  const numVal = typeof rawVal === 'number' ? rawVal : (ctrl.min ?? 0);
                  return (
                    <label key={ctrl.key} className="flex flex-col gap-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[var(--cf-fg)]">{ctrl.label}</span>
                        <span className="font-mono text-[11px] text-[var(--cf-muted-fg)]">{numVal}</span>
                      </div>
                      <input
                        type="range"
                        min={ctrl.min ?? 0}
                        max={ctrl.max ?? 100}
                        step={ctrl.step ?? 1}
                        value={numVal}
                        onChange={(e) => updateProp(ctrl.key, Number(e.target.value))}
                        className="accent-[var(--cf-accent)] cursor-pointer"
                      />
                    </label>
                  );
                }

                if (ctrl.type === 'color') {
                  const strVal = String(rawVal ?? '');
                  return (
                    <label key={ctrl.key} className="flex flex-col gap-1 text-xs">
                      <span className="font-medium text-[var(--cf-fg)]">{ctrl.label}</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={/^#[0-9a-fA-F]{6}$/.test(strVal) ? strVal : '#2563eb'}
                          onChange={(e) => updateProp(ctrl.key, e.target.value)}
                          className="h-7 w-7 shrink-0 cursor-pointer rounded border border-[var(--cf-border)] bg-transparent p-0"
                        />
                        <input
                          type="text"
                          value={strVal}
                          placeholder="Token default"
                          onChange={(e) => updateProp(ctrl.key, e.target.value)}
                          className="h-7 w-full rounded-md border border-[var(--cf-border)] bg-[var(--cf-bg)] px-2 font-mono text-[11px] text-[var(--cf-fg)] focus:outline-none focus:ring-2 focus:ring-[var(--cf-ring)]"
                        />
                      </div>
                    </label>
                  );
                }

                if (ctrl.type === 'textarea') {
                  return (
                    <label key={ctrl.key} className="flex flex-col gap-1 text-xs">
                      <span className="font-medium text-[var(--cf-fg)]">{ctrl.label}</span>
                      <textarea
                        rows={2}
                        value={String(rawVal ?? '')}
                        onChange={(e) => updateProp(ctrl.key, e.target.value)}
                        className="rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] px-2.5 py-1.5 text-xs text-[var(--cf-fg)] focus:outline-none focus:ring-2 focus:ring-[var(--cf-ring)]"
                      />
                    </label>
                  );
                }

                return (
                  <label key={ctrl.key} className="flex flex-col gap-1 text-xs">
                    <span className="font-medium text-[var(--cf-fg)]">{ctrl.label}</span>
                    <input
                      type="text"
                      value={String(rawVal ?? '')}
                      onChange={(e) => updateProp(ctrl.key, e.target.value)}
                      className="h-8 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] px-2.5 text-xs text-[var(--cf-fg)] focus:outline-none focus:ring-2 focus:ring-[var(--cf-ring)]"
                    />
                  </label>
                );
              })}
            </div>
          ))}

          {/* Accessibility notes */}
          <div className="rounded-xl border border-[var(--cf-border)] bg-[var(--cf-bg)] p-3">
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--cf-muted-fg)]">
              Accessibility Notes
            </div>
            <ul className="mt-2 flex flex-col gap-1.5 text-[11px] leading-relaxed text-[var(--cf-muted-fg)]">
              {meta.accessibility.map((note) => (
                <li key={note}>• {note}</li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
};
