import * as React from 'react';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { RenderNode, decodePreviewConfig } from '@codefondh/renderer';
import { COMPONENT_METADATA_BY_ID, generateJsx } from '@codefondh/ai';
import { Badge, Button, cn } from '@codefondh/react';

interface PreviewPageProps {
  search: string;
  onNavigate: (to: string) => void;
}

export const PreviewPage: React.FC<PreviewPageProps> = ({ search, onNavigate }) => {
  const params = new URLSearchParams(search);
  const data = params.get('data') ?? '';
  const themeParam = params.get('theme');
  const previewTheme = themeParam === 'dark' ? 'dark' : 'light';

  const decoded = React.useMemo(() => decodePreviewConfig(data), [data]);

  if (!decoded.valid || !decoded.componentId || !decoded.config) {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--cf-destructive)]/10 text-[var(--cf-destructive)]">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold text-[var(--cf-fg)]">Invalid preview configuration</h1>
        <p className="text-sm text-[var(--cf-muted-fg)]">{decoded.error}</p>
        <Button variant="outline" onClick={() => onNavigate('/components')}>
          Open Component Studio
        </Button>
      </main>
    );
  }

  const meta = COMPONENT_METADATA_BY_ID[decoded.componentId];
  const jsx = generateJsx(decoded.componentId, decoded.config);

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate(`/components/${decoded.componentId}`)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Edit in Studio
          </button>
          <span className="text-[var(--cf-border-strong)]">/</span>
          <h1 className="text-sm font-semibold text-[var(--cf-fg)]">{meta.displayName} Preview</h1>
          <Badge variant="soft" size="sm">Zod validated</Badge>
        </div>
        <Badge variant="outlined" size="sm">Theme: {previewTheme}</Badge>
      </div>

      <div
        data-theme={previewTheme}
        className={cn(
          'cf-dot-grid flex min-h-[340px] items-center justify-center rounded-2xl border border-[var(--cf-border-strong)] p-10 text-[var(--cf-fg)]',
          previewTheme === 'dark' ? 'dark bg-[#09090B]' : 'bg-[#FAFAFA]',
        )}
      >
        <RenderNode componentId={decoded.componentId} config={decoded.config} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)]">
          <div className="border-b border-[var(--cf-border)] px-4 py-2 text-xs font-semibold text-[var(--cf-fg)]">
            JSX Usage
          </div>
          <pre className="overflow-auto p-4 font-mono text-xs text-[var(--cf-fg)]">{jsx}</pre>
        </div>
        <div className="overflow-hidden rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)]">
          <div className="border-b border-[var(--cf-border)] px-4 py-2 text-xs font-semibold text-[var(--cf-fg)]">
            Normalized Config
          </div>
          <pre className="max-h-[220px] overflow-auto p-4 font-mono text-xs text-[var(--cf-fg)]">
            {JSON.stringify(decoded.config, null, 2)}
          </pre>
        </div>
      </div>
    </main>
  );
};
