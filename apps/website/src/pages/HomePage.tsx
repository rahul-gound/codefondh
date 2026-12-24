import * as React from 'react';
import { Check, Copy, ArrowRight, Terminal, Layers, ShieldCheck, Box } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Progress,
  Switch,
  Tabs,
  TiltCard,
} from '@codefondh/react';
import { COMPONENT_METADATA } from '@codefondh/ai';
import { ANIMATION_PRESETS, motionPresetCatalog } from '@codefondh/tokens';

interface HomePageProps {
  onNavigate: (to: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [heroInteraction, setHeroInteraction] = React.useState<'press' | 'magnetic' | 'ripple' | 'glow'>('magnetic');
  const [heroShape, setHeroShape] = React.useState<'rounded' | 'squircle' | 'pill'>('squircle');
  const [heroSwitch, setHeroSwitch] = React.useState(true);
  const [tiltMax, setTiltMax] = React.useState(14);
  const [tiltDepth, setTiltDepth] = React.useState(28);
  const [tiltGlare, setTiltGlare] = React.useState(true);
  const [copiedCmd, setCopiedCmd] = React.useState(false);

  const installCmd = 'pnpm dlx shadcn@latest add @codefondh/button';

  const copyCommand = () => {
    navigator.clipboard?.writeText(installCmd);
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1800);
  };

  return (
    <main className="mx-auto max-w-[1360px] px-4 sm:px-6">
      {/* HERO */}
      <section className="grid grid-cols-1 items-center gap-12 py-16 lg:grid-cols-12 lg:py-22">
        <div className="flex flex-col items-start gap-6 lg:col-span-6">
          <Badge variant="dot" dotColor="#2563EB" size="md">
            40 components · Canonical Zod schemas · MCP server
          </Badge>

          <h1 className="text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.042em] text-[var(--cf-fg)] sm:text-[3.5rem] lg:text-[4rem]">
            UI without creative limits.
          </h1>

          <p className="max-w-xl text-[1.05rem] leading-[1.6] text-[var(--cf-muted-fg)] sm:text-[1.125rem]">
            An AI-native component ecosystem. Discover, customize, animate and build with components designed for developers and AI agents.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              size="lg"
              shape="squircle"
              icon="arrow-right"
              iconPosition="right"
              interaction="press"
              onClick={() => onNavigate('/components')}
            >
              Explore Components
            </Button>
            <Button
              variant="outline"
              size="lg"
              shape="squircle"
              icon="code"
              iconPosition="left"
              onClick={() => onNavigate('/mcp')}
            >
              Connect MCP
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-[var(--cf-muted-fg)]">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-[var(--cf-accent)]" />
              Single canonical schema
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--cf-accent)]" />
              prefers-reduced-motion built in
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Box className="h-3.5 w-3.5 text-[var(--cf-accent)]" />
              shadcn-compatible registry
            </span>
          </div>
        </div>

        {/* Live Interactive Hero Workbench */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-[22px] border border-[var(--cf-border-strong)] bg-[var(--cf-surface)] shadow-[var(--cf-shadow-medium)]">
            <div className="flex items-center justify-between border-b border-[var(--cf-border)] bg-[var(--cf-surface-muted)]/60 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--cf-border-strong)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--cf-border-strong)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--cf-border-strong)]" />
                <span className="ml-2 font-mono text-[11px] text-[var(--cf-muted-fg)]">live-preview.tsx</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/components/button')}
                className="text-[11px] font-medium text-[var(--cf-accent)] hover:underline cursor-pointer"
              >
                Open in Studio →
              </button>
            </div>

            <div className="cf-dot-grid flex min-h-[260px] flex-col items-center justify-center gap-6 p-8">
              <Button
                variant={heroSwitch ? 'primary' : 'gradient'}
                size="xl"
                shape={heroShape}
                shadow={heroInteraction === 'glow' ? 'glow' : 'soft'}
                interaction={heroInteraction}
                icon="sparkles"
                iconPosition="left"
              >
                Interactive Button
              </Button>

              <div className="w-full max-w-xs">
                <Input
                  variant="floating"
                  label="Try typing here"
                  icon="search"
                  placeholder="Search components…"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[var(--cf-border)] bg-[var(--cf-surface)] p-4 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--cf-muted-fg)]">
                  Motion
                </span>
                <div className="flex flex-wrap gap-1">
                  {(['press', 'magnetic', 'ripple', 'glow'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setHeroInteraction(m)}
                      className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        heroInteraction === m
                          ? 'bg-[var(--cf-primary)] text-[var(--cf-primary-fg)]'
                          : 'bg-[var(--cf-surface-muted)] text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--cf-muted-fg)]">
                  Shape
                </span>
                <div className="flex flex-wrap gap-1">
                  {(['rounded', 'squircle', 'pill'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setHeroShape(s)}
                      className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        heroShape === s
                          ? 'bg-[var(--cf-primary)] text-[var(--cf-primary-fg)]'
                          : 'bg-[var(--cf-surface-muted)] text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-center">
                <Switch
                  checked={heroSwitch}
                  onCheckedChange={setHeroSwitch}
                  size="sm"
                  label={heroSwitch ? 'Primary ink' : 'Gradient'}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE COMPONENT SHOWCASE */}
      <section className="border-t border-[var(--cf-border)] py-18">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-[var(--cf-accent)]">
              Live Components
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--cf-fg)] sm:text-3xl">
              Crafted for real interaction
            </h2>
          </div>
          <Button variant="ghost" icon="arrow-right" iconPosition="right" onClick={() => onNavigate('/components')}>
            View all 40 components
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <Card variant="bordered" shape="squircle" spotlight hoverLift>
            <CardHeader>
              <CardTitle>Morphing Navigation</CardTitle>
              <CardDescription>Shared-layout Motion indicator with full arrow-key navigation.</CardDescription>
            </CardHeader>
            <div className="pt-2">
              <Tabs
                variant="segmented"
                size="sm"
                items={[
                  { value: 'design', label: 'Design', content: 'Tokenized CSS variables for light & dark themes.' },
                  { value: 'motion', label: 'Motion', content: 'Compositor-first transform and opacity curves.' },
                  { value: 'a11y', label: 'A11y', content: 'Native semantics and focus-visible rings.' },
                ]}
              />
            </div>
          </Card>

          <Card variant="bordered" shape="squircle" spotlight hoverLift>
            <CardHeader>
              <CardTitle>Accessible Progress</CardTitle>
              <CardDescription>Linear, circular, segmented, and indeterminate indicators.</CardDescription>
            </CardHeader>
            <div className="flex flex-col gap-4 pt-2">
              <Progress mode="linear" value={84} label="Component API coverage" gradient />
              <Progress mode="segmented" value={70} segments={6} label="Preset validation" />
            </div>
          </Card>

          <Card variant="bordered" shape="squircle" spotlight hoverLift>
            <CardHeader>
              <CardTitle>Form Foundation</CardTitle>
              <CardDescription>Validated inputs with crisp focus states and error messaging.</CardDescription>
            </CardHeader>
            <div className="flex flex-col gap-3 pt-2">
              <Input label="API endpoint" placeholder="https://mcp.codefondh.dev" icon="layers" size="sm" />
              <div className="flex items-center justify-between pt-1">
                <Badge variant="soft" size="sm">Zod validated</Badge>
                <Badge variant="dot" dotColor="#10B981" size="sm">Ready</Badge>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* 3D SHOWCASE */}
      <section className="border-t border-[var(--cf-border)] py-18">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-[var(--cf-accent)]">
              Purposeful 3D
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--cf-fg)] sm:text-3xl">
              Depth without Three.js bloat
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--cf-muted-fg)] sm:text-[15px]">
              TiltCard uses pure CSS perspective, Motion spring reset, pointer-aware specular glare, and inner parallax depth. Touch pointers scroll unimpeded and reduced-motion automatically flattens transforms.
            </p>

            <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-5">
              <label className="flex flex-col gap-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-[var(--cf-fg)]">Max tilt angle</span>
                  <span className="font-mono text-[var(--cf-muted-fg)]">{tiltMax}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={24}
                  value={tiltMax}
                  onChange={(e) => setTiltMax(Number(e.target.value))}
                  className="accent-[var(--cf-accent)]"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-[var(--cf-fg)]">Parallax depth</span>
                  <span className="font-mono text-[var(--cf-muted-fg)]">{tiltDepth}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={56}
                  value={tiltDepth}
                  onChange={(e) => setTiltDepth(Number(e.target.value))}
                  className="accent-[var(--cf-accent)]"
                />
              </label>

              <Switch
                checked={tiltGlare}
                onCheckedChange={setTiltGlare}
                size="sm"
                label="Specular glare layer"
              />
            </div>
          </div>

          <div className="flex justify-center lg:col-span-7">
            <TiltCard
              perspective={1000}
              maxTilt={tiltMax}
              depth={tiltDepth}
              glare={tiltGlare}
              glareOpacity={0.26}
              parallax
              shape="squircle"
              customRadius={22}
              shadow="elevated"
              padding={32}
              className="w-full max-w-md"
            >
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <Badge variant="soft" size="sm">TiltCard · v0.1</Badge>
                  <span className="font-mono text-[11px] text-[var(--cf-muted-fg)]">preserve-3d</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight text-[var(--cf-fg)]">
                    Move your cursor across this surface
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--cf-muted-fg)]">
                    Spring physics settle cleanly on leave. Tune angle, parallax depth, and glare live on the left.
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--cf-border)] pt-4">
                  <span className="font-mono text-xs text-[var(--cf-muted-fg)]">
                    {tiltMax}° / {tiltDepth}px
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    icon="arrow-up-right"
                    iconPosition="right"
                    onClick={() => onNavigate('/components/tilt-card')}
                  >
                    Customize
                  </Button>
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* MOTION PRESETS */}
      <section className="border-t border-[var(--cf-border)] py-18">
        <div className="mb-8">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-[var(--cf-accent)]">
            Motion System
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--cf-fg)] sm:text-3xl">
            {ANIMATION_PRESETS.length} reusable animation presets
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ANIMATION_PRESETS.map((id) => {
            const p = motionPresetCatalog[id];
            return (
              <div
                key={id}
                className="flex flex-col gap-1 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-3.5 transition-colors hover:border-[var(--cf-border-strong)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--cf-fg)]">{p.id}</span>
                  <span className="text-[10px] text-[var(--cf-muted-fg)]">{p.usesSpring ? 'spring' : 'easing'}</span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--cf-muted-fg)]">{p.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* AI / MCP WORKFLOW & HONEST BOUNDARY */}
      <section className="border-t border-[var(--cf-border)] py-18">
        <div className="rounded-[22px] border border-[var(--cf-border-strong)] bg-[var(--cf-surface)] p-6 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-[var(--cf-accent)]">
                AI & MCP Architecture
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--cf-fg)] sm:text-3xl">
                Built for agents, honest about boundaries
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--cf-muted-fg)]">
                The CodeFondh MCP server gives coding agents structured discovery, strict Zod validation, safe preview URLs, exact registry metadata, and design guidelines. It does <strong className="font-medium text-[var(--cf-fg)]">not</strong> remotely edit your local files — your coding agent installs the source and makes local edits itself.
              </p>
              <div className="mt-5">
                <Button variant="primary" icon="arrow-right" iconPosition="right" onClick={() => onNavigate('/mcp')}>
                  Inspect all 7 MCP tools
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
              {[
                ['1. search_components', 'Query by category, keyword, animation, or 3D support.'],
                ['2. get_component', 'Fetch canonical JSON Schema, defaults, and a11y rules.'],
                ['3. configure_component', 'Validate props strictly; unsupported keys are flagged.'],
                ['4. preview_component_config', 'Generate a safe, shareable /preview URL.'],
                ['5. get_component_source', 'Return exact registry path, dependencies, and install steps.'],
                ['6. get_component_examples', 'Retrieve compiling TypeScript examples by use case.'],
                ['7. get_design_guidelines', 'Share tokens, responsive rules, and MCP boundary notes.'],
              ].map(([tool, desc]) => (
                <div
                  key={tool}
                  className="rounded-xl border border-[var(--cf-border)] bg-[var(--cf-bg)] p-3.5"
                >
                  <code className="text-xs font-semibold text-[var(--cf-fg)]">{tool}</code>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--cf-muted-fg)]">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED COMPONENTS GRID */}
      <section className="border-t border-[var(--cf-border)] py-18">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-[var(--cf-accent)]">
              Component Catalogue
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--cf-fg)] sm:text-3xl">
              40 production-ready components
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COMPONENT_METADATA.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(`/components/${item.id}`)}
              className="group flex flex-col items-start gap-2 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-4 text-left transition-all hover:border-[var(--cf-border-strong)] hover:shadow-[var(--cf-shadow-soft)] cursor-pointer"
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-sm font-semibold text-[var(--cf-fg)]">{item.displayName}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--cf-muted-fg)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--cf-fg)]" />
              </div>
              <p className="text-xs leading-relaxed text-[var(--cf-muted-fg)]">{item.purpose}</p>
              <span className="mt-auto pt-1 font-mono text-[10px] uppercase tracking-wider text-[var(--cf-muted-fg)]">
                {item.category}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* INSTALLATION */}
      <section className="border-t border-[var(--cf-border)] py-18">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-[var(--cf-accent)]">
            Installation
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--cf-fg)] sm:text-3xl">
            Own the source with shadcn registry
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--cf-muted-fg)]">
            Configure the <code className="text-[var(--cf-fg)]">@codefondh</code> registry namespace in your project&apos;s <code className="text-[var(--cf-fg)]">components.json</code>, or install directly from a hosted <code className="text-[var(--cf-fg)]">registry/default/ui/&lt;name&gt;.json</code> URL.
          </p>

          <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-[var(--cf-border-strong)] bg-[var(--cf-surface)] px-4 py-3 text-left shadow-[var(--cf-shadow-subtle)]">
            <div className="flex min-w-0 items-center gap-2.5">
              <Terminal className="h-4 w-4 shrink-0 text-[var(--cf-muted-fg)]" />
              <code className="truncate text-xs sm:text-sm text-[var(--cf-fg)]">{installCmd}</code>
            </div>
            <button
              type="button"
              onClick={copyCommand}
              aria-label="Copy install command"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface-muted)] px-2.5 text-xs font-medium text-[var(--cf-fg)] transition-colors hover:brightness-95 cursor-pointer"
            >
              {copiedCmd ? <Check className="h-3.5 w-3.5 text-[var(--cf-success)]" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedCmd ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mt-8 border-t border-[var(--cf-border)] py-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="text-xs text-[var(--cf-muted-fg)]">
            CodeFondh — AI-native React component ecosystem. MIT licensed.
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[var(--cf-muted-fg)]">
            <a href="/components" onClick={(e) => { e.preventDefault(); onNavigate('/components'); }} className="hover:text-[var(--cf-fg)]">Components</a>
            <a href="/docs" onClick={(e) => { e.preventDefault(); onNavigate('/docs'); }} className="hover:text-[var(--cf-fg)]">Docs</a>
            <a href="/mcp" onClick={(e) => { e.preventDefault(); onNavigate('/mcp'); }} className="hover:text-[var(--cf-fg)]">MCP</a>
            <a href="https://github.com/rahul-gound/codefondh" target="_blank" rel="noreferrer" className="hover:text-[var(--cf-fg)]">GitHub</a>
          </div>
        </div>
      </footer>
    </main>
  );
};
