import { configSchemas, type ComponentId } from '../schemas/index';
import { COMPONENT_METADATA_BY_ID } from '../metadata/index';

export interface ValidationResult {
  valid: boolean;
  componentId: ComponentId;
  normalizedConfig: Record<string, unknown>;
  errors: { path: string; message: string }[];
  unsupportedProps: string[];
  jsx: string;
  installCommand: string;
  dependencies: string[];
  accessibility: string[];
  guidanceNote: string;
}

export function generateJsx(componentId: ComponentId, config: Record<string, unknown>): string {
  const meta = COMPONENT_METADATA_BY_ID[componentId];
  const compName = meta.name;
  const props: string[] = [];

  for (const [key, value] of Object.entries(config)) {
    if (value === undefined || value === '' || key === 'label' || key === 'title' || key === 'subtitle' || key === 'description' || key === 'triggerLabel' || key === 'heading' || key === 'body') {
      continue;
    }
    if (meta.defaults[key] === value) continue;
    if (key === 'ariaLabel') {
      props.push(`aria-label=${JSON.stringify(value)}`);
    } else if (typeof value === 'boolean') {
      props.push(value ? key : `${key}={false}`);
    } else if (typeof value === 'number') {
      props.push(`${key}={${value}}`);
    } else {
      props.push(`${key}=${JSON.stringify(value)}`);
    }
  }

  const attrStr = props.length > 0 ? ` ${props.join(' ')}` : '';

  switch (componentId) {
    case 'button':
      return `<Button${attrStr}>${String(config.label ?? 'Button')}</Button>`;
    case 'badge':
      return `<Badge${attrStr}>${String(config.label ?? 'Badge')}</Badge>`;
    case 'input': {
      const lbl = config.label ? ` label=${JSON.stringify(config.label)}` : '';
      const desc = config.description ? ` description=${JSON.stringify(config.description)}` : '';
      return `<Input${lbl}${desc}${attrStr} />`;
    }
    case 'textarea': {
      const lbl = config.label ? ` label=${JSON.stringify(config.label)}` : '';
      return `<Textarea${lbl}${attrStr} />`;
    }
    case 'card':
      return `<Card${attrStr}>\n  <CardHeader>\n    <CardTitle>${String(config.title ?? 'Title')}</CardTitle>\n    <CardDescription>${String(config.description ?? '')}</CardDescription>\n  </CardHeader>\n</Card>`;
    case 'tilt-card':
      return `<TiltCard${attrStr}>\n  <h3>${String(config.title ?? 'TiltCard')}</h3>\n  <p>${String(config.subtitle ?? '')}</p>\n</TiltCard>`;
    case 'dialog':
      return `<Dialog trigger={<Button>${String(config.triggerLabel ?? 'Open')}</Button>} title=${JSON.stringify(config.title ?? 'Dialog')} description=${JSON.stringify(config.description ?? '')}${attrStr} />`;
    case 'toast':
      return `<Toast title=${JSON.stringify(config.title ?? 'Notification')} description=${JSON.stringify(config.description ?? '')}${attrStr} />`;
    case 'progress':
      return `<Progress label=${JSON.stringify(config.label ?? 'Progress')}${attrStr} />`;
    case 'data-table':
      return `<DataTable columns={columns} data={sampleRows}${attrStr} />`;
    case 'filter-bar':
      return `<FilterBar filters={filters} values={values} onValuesChange={setValues}${attrStr} />`;
    case 'pagination':
      return `<Pagination${attrStr} />`;
    case 'date-range-picker':
      return `<DateRangePicker label=${JSON.stringify(config.label ?? 'Reporting period')}${attrStr} />`;
    case 'command-palette':
      return `<CommandPalette items={commands}${attrStr} />`;
    case 'combobox':
      return `<Combobox label=${JSON.stringify(config.label ?? 'Category')} options={options}${attrStr} />`;
    case 'form-field':
      return `<FormField label=${JSON.stringify(config.label ?? 'Field')}${attrStr}>\n  <Input placeholder="Enter value…" />\n</FormField>`;
    case 'file-dropzone':
      return `<FileDropzone label=${JSON.stringify(config.label ?? 'Drop files here')}${attrStr} />`;
    case 'media-gallery':
      return `<MediaGallery items={sampleMedia}${attrStr} />`;
    case 'sidebar-navigation':
      return `<SidebarNavigation groups={navGroups} activeId="orders"${attrStr} />`;
    case 'breadcrumbs':
      return `<Breadcrumbs items={breadcrumbItems}${attrStr} />`;
    case 'drawer':
      return `<Drawer trigger={<Button>${String(config.triggerLabel ?? 'Open Drawer')}</Button>} title=${JSON.stringify(config.title ?? 'Details')}${attrStr}>\n  {/* Drawer body */}\n</Drawer>`;
    case 'resizable-panels':
      return `<ResizablePanels first={<PanelA />} second={<PanelB />}${attrStr} />`;
    case 'empty-state':
      return `<EmptyState title=${JSON.stringify(config.title ?? 'No items yet')} description=${JSON.stringify(config.description ?? '')}${attrStr} />`;
    case 'alert-banner':
      return `<AlertBanner title=${JSON.stringify(config.title ?? 'Notice')} description=${JSON.stringify(config.description ?? '')}${attrStr} />`;
    case 'metric-card':
      return `<MetricCard label=${JSON.stringify(config.label ?? 'Metric')} value=${JSON.stringify(config.value ?? '0')}${attrStr} />`;
    case 'sparkline-chart':
      return `<SparklineChart data={sampleSeries}${attrStr} />`;
    case 'activity-timeline':
      return `<ActivityTimeline items={sampleEvents}${attrStr} />`;
    case 'status-timeline':
      return `<StatusTimeline steps={sampleSteps}${attrStr} />`;
    case 'stepper':
      return `<Stepper steps={setupSteps}${attrStr} />`;
    default:
      return `<${compName}${attrStr} />`;
  }
}

export function validateComponentConfig(
  componentId: ComponentId,
  rawConfig: Record<string, unknown>,
): ValidationResult {
  const meta = COMPONENT_METADATA_BY_ID[componentId];
  const schema = configSchemas[componentId];
  const allowedKeys = new Set(Object.keys(schema.shape));

  const unsupportedProps = Object.keys(rawConfig).filter((key) => !allowedKeys.has(key));
  const mergedInput = { ...meta.defaults, ...rawConfig };
  const parsed = schema.safeParse(mergedInput);

  if (parsed.success) {
    const normalized = parsed.data as Record<string, unknown>;
    return {
      valid: true,
      componentId,
      normalizedConfig: normalized,
      errors: [],
      unsupportedProps: [],
      jsx: generateJsx(componentId, normalized),
      installCommand: meta.installCommand,
      dependencies: meta.dependencies,
      accessibility: meta.accessibility,
      guidanceNote:
        'All requested properties are supported and validated. Install component source into your project before modifying local files.',
    };
  }

  const errors = parsed.error.issues.map((issue) => ({
    path: issue.path.join('.') || '(root)',
    message: issue.message,
  }));

  return {
    valid: false,
    componentId,
    normalizedConfig: meta.defaults,
    errors,
    unsupportedProps,
    jsx: generateJsx(componentId, meta.defaults),
    installCommand: meta.installCommand,
    dependencies: meta.dependencies,
    accessibility: meta.accessibility,
    guidanceNote:
      unsupportedProps.length > 0
        ? `Unsupported properties (${unsupportedProps.join(', ')}) were not silently discarded. Retrieve component source with get_component_source if you need a custom source-level edit.`
        : 'Fix the reported validation errors and re-run configure_component.',
  };
}
