import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, FileText, RefreshCw, Trash2, Upload } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface FileDropzoneItem {
  id: string;
  file: File;
  status: 'local' | 'uploading' | 'uploaded' | 'error';
  progress?: number;
  error?: string;
  previewUrl?: string;
}

export interface FileUploadAdapter {
  upload: (file: File, onProgress: (pct: number) => void) => Promise<void>;
}

export interface FileDropzoneProps {
  label?: string;
  hint?: string;
  accept?: string[];
  multiple?: boolean;
  maxFiles?: number;
  maxSizeBytes?: number;
  showPreviews?: boolean;
  uploadAdapter?: FileUploadAdapter;
  onFilesChange?: (items: FileDropzoneItem[]) => void;
  disabled?: boolean;
  borderStyle?: 'dashed' | 'solid';
  align?: 'center' | 'left';
  minHeight?: number;
  shape?: ShapePreset;
  customRadius?: number;
  surface?: string;
  activeColor?: string;
  className?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  label = 'Drop files here or click to browse',
  hint,
  accept,
  multiple = true,
  maxFiles = 5,
  maxSizeBytes = 5 * 1024 * 1024,
  showPreviews = true,
  uploadAdapter,
  onFilesChange,
  disabled = false,
  borderStyle = 'dashed',
  align = 'center',
  minHeight = 148,
  shape = 'squircle',
  customRadius,
  surface,
  activeColor,
  className,
}) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();
  const [dragging, setDragging] = React.useState(false);
  const [items, setItems] = React.useState<FileDropzoneItem[]>([]);
  const [validationError, setValidationError] = React.useState<string | null>(null);

  const updateItems = React.useCallback(
    (updater: (prev: FileDropzoneItem[]) => FileDropzoneItem[]) => {
      setItems((prev) => {
        const next = updater(prev);
        onFilesChange?.(next);
        return next;
      });
    },
    [onFilesChange],
  );

  React.useEffect(() => {
    return () => {
      for (const item of items) {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runUpload = async (item: FileDropzoneItem) => {
    if (!uploadAdapter) return;
    updateItems((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, status: 'uploading', progress: 0, error: undefined } : x)),
    );
    try {
      await uploadAdapter.upload(item.file, (pct) => {
        updateItems((prev) =>
          prev.map((x) => (x.id === item.id ? { ...x, progress: Math.min(100, Math.max(0, pct)) } : x)),
        );
      });
      updateItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, status: 'uploaded', progress: 100 } : x)),
      );
    } catch (err) {
      updateItems((prev) =>
        prev.map((x) =>
          x.id === item.id
            ? { ...x, status: 'error', error: err instanceof Error ? err.message : 'Upload failed' }
            : x,
        ),
      );
    }
  };

  const ingestFiles = (fileList: FileList | null) => {
    if (!fileList || disabled) return;
    setValidationError(null);
    const incoming = Array.from(fileList);
    const accepted: FileDropzoneItem[] = [];
    const errors: string[] = [];

    for (const file of incoming) {
      if (!multiple && accepted.length >= 1) break;
      if (multiple && items.length + accepted.length >= maxFiles) {
        errors.push(`Maximum of ${maxFiles} files allowed.`);
        break;
      }
      if (accept && accept.length > 0) {
        const matches = accept.some((pattern) => {
          const p = pattern.trim().toLowerCase();
          if (p.startsWith('.')) return file.name.toLowerCase().endsWith(p);
          if (p.endsWith('/*')) return file.type.startsWith(p.slice(0, -1));
          return file.type === p;
        });
        if (!matches) {
          errors.push(`${file.name}: unsupported file type.`);
          continue;
        }
      }
      if (file.size > maxSizeBytes) {
        errors.push(`${file.name}: exceeds ${formatBytes(maxSizeBytes)} limit.`);
        continue;
      }
      const previewUrl =
        showPreviews && file.type.startsWith('image/') && typeof URL.createObjectURL === 'function'
          ? URL.createObjectURL(file)
          : undefined;
      accepted.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        status: uploadAdapter ? 'uploading' : 'local',
        progress: uploadAdapter ? 0 : undefined,
        previewUrl,
      });
    }

    if (errors.length > 0) setValidationError(errors[0]);
    if (accepted.length === 0) return;

    updateItems((prev) => (multiple ? [...prev, ...accepted] : accepted));
    if (uploadAdapter) {
      for (const item of accepted) void runUpload(item);
    }
  };

  const removeItem = (id: string) => {
    updateItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const safeSurface = sanitizeColor(surface) ?? 'var(--cf-surface)';
  const safeActive = sanitizeColor(activeColor) ?? 'var(--cf-accent)';
  const radius = resolveRadius(shape, customRadius);

  const computedHint =
    hint ??
    `${accept?.length ? accept.join(', ') + ' · ' : ''}Max ${formatBytes(maxSizeBytes)}${multiple ? ` · Up to ${maxFiles} files` : ''}${uploadAdapter ? '' : ' · Local selection only'}`;

  return (
    <div className={cn('flex w-full flex-col gap-3', className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        aria-label={label}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          ingestFiles(e.dataTransfer.files);
        }}
        className={cn(
          'flex w-full flex-col justify-center gap-2 border-2 px-5 py-6 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] cursor-pointer',
          borderStyle === 'dashed' ? 'border-dashed' : 'border-solid',
          align === 'center' ? 'items-center text-center' : 'items-start text-left',
          disabled && 'opacity-55 cursor-not-allowed pointer-events-none',
        )}
        style={{
          minHeight,
          borderRadius: radius,
          backgroundColor: dragging ? 'var(--cf-accent-soft)' : safeSurface,
          borderColor: dragging ? safeActive : 'var(--cf-border-strong)',
        }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple={multiple}
          accept={accept?.join(',')}
          disabled={disabled}
          className="sr-only"
          onChange={(e) => {
            ingestFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <div
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface-muted)] text-[var(--cf-muted-fg)]"
          style={dragging ? { color: safeActive, borderColor: safeActive } : undefined}
          aria-hidden="true"
        >
          <Upload className="h-4.5 w-4.5" />
        </div>
        <div className="text-sm font-medium text-[var(--cf-fg)]">{label}</div>
        <div className="text-xs text-[var(--cf-muted-fg)]">{computedHint}</div>
      </div>

      {validationError && (
        <p role="alert" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cf-destructive)]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </p>
      )}

      <AnimatePresence initial={false}>
        {items.length > 0 && (
          <ul className="flex flex-col gap-2" aria-label="Selected files">
            {items.map((item) => (
              <motion.li
                key={item.id}
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={reduced ? undefined : { opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.14 }}
                className="flex items-center gap-3 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-2.5 text-xs"
              >
                {item.previewUrl ? (
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-10 w-10 shrink-0 rounded-lg object-cover border border-[var(--cf-border)]"
                  />
                ) : (
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--cf-surface-muted)] text-[var(--cf-muted-fg)]">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-[var(--cf-fg)]">{item.file.name}</span>
                    <span className="shrink-0 font-mono text-[10.5px] text-[var(--cf-muted-fg)]">
                      {formatBytes(item.file.size)}
                    </span>
                  </div>

                  {item.status === 'local' && (
                    <span className="text-[11px] text-[var(--cf-muted-fg)]">
                      Selected locally — not uploaded
                    </span>
                  )}

                  {item.status === 'uploading' && (
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--cf-surface-muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--cf-accent)] transition-all"
                        style={{ width: `${item.progress ?? 0}%` }}
                      />
                    </div>
                  )}

                  {item.status === 'uploaded' && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--cf-success)]">
                      <CheckCircle2 className="h-3 w-3" /> Uploaded
                    </span>
                  )}

                  {item.status === 'error' && (
                    <span className="text-[11px] text-[var(--cf-destructive)]">
                      {item.error ?? 'Upload failed'}
                    </span>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {item.status === 'error' && uploadAdapter && (
                    <button
                      type="button"
                      aria-label={`Retry uploading ${item.file.name}`}
                      onClick={() => void runUpload(item)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--cf-muted-fg)] hover:bg-[var(--cf-hover)] hover:text-[var(--cf-fg)] cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Remove ${item.file.name}`}
                    onClick={() => removeItem(item.id)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--cf-muted-fg)] hover:bg-[var(--cf-destructive-soft)] hover:text-[var(--cf-destructive)] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.li>
            ))}
          </ul>
        )}
      </AnimatePresence>
    </div>
  );
};

FileDropzone.displayName = 'FileDropzone';
