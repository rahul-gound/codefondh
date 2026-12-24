import React from 'react';
import {
  ActivityTimeline,
  AlertBanner,
  Badge,
  Breadcrumbs,
  Button,
  Combobox,
  CommandPalette,
  DataTable,
  DateRangePicker,
  Drawer,
  EmptyState,
  FileDropzone,
  FilterBar,
  FormField,
  Input,
  MediaGallery,
  MetricCard,
  Pagination,
  ResizablePanels,
  SidebarNavigation,
  SparklineChart,
  StatusTimeline,
  Stepper,
  type ActivityTimelineItem,
  type ComboboxOption,
  type CommandItem,
  type DataTableColumn,
  type FilterDefinition,
  type MediaGalleryItem,
  type SidebarNavGroup,
  type StatusTimelineStep,
  type StepperStep,
} from '@codefondh/react';
import type { ShadowPreset, ShapePreset } from '@codefondh/tokens';

// Clearly labelled sample data for demonstration only — not real FeraSetu records.
interface DemoOrder {
  id: string;
  orderNo: string;
  customer: string;
  items: number;
  amount: number;
  payment: 'Paid' | 'Pending' | 'Refunded';
  fulfilment: 'Delivered' | 'Shipped' | 'Packing';
  date: string;
}

const SAMPLE_ORDERS: DemoOrder[] = [
  { id: 'ord-1', orderNo: 'DEMO-1042', customer: 'Sample Customer A', items: 3, amount: 148, payment: 'Paid', fulfilment: 'Delivered', date: '2026-12-20' },
  { id: 'ord-2', orderNo: 'DEMO-1043', customer: 'Sample Customer B', items: 1, amount: 64, payment: 'Paid', fulfilment: 'Shipped', date: '2026-12-21' },
  { id: 'ord-3', orderNo: 'DEMO-1044', customer: 'Sample Customer C', items: 5, amount: 312, payment: 'Pending', fulfilment: 'Packing', date: '2026-12-22' },
  { id: 'ord-4', orderNo: 'DEMO-1045', customer: 'Sample Customer D', items: 2, amount: 89, payment: 'Refunded', fulfilment: 'Delivered', date: '2026-12-23' },
];

const SAMPLE_ORDER_COLUMNS: DataTableColumn<DemoOrder>[] = [
  { id: 'orderNo', header: 'Order', accessor: 'orderNo', sortValue: (r) => r.orderNo },
  { id: 'customer', header: 'Customer (Demo)', accessor: 'customer', sortValue: (r) => r.customer },
  { id: 'items', header: 'Items', accessor: 'items', align: 'right', sortValue: (r) => r.items },
  {
    id: 'amount',
    header: 'Amount',
    align: 'right',
    sortValue: (r) => r.amount,
    cell: (r) => <span className="font-medium tabular-nums">${r.amount.toFixed(2)}</span>,
  },
  {
    id: 'payment',
    header: 'Payment',
    sortValue: (r) => r.payment,
    cell: (r) => (
      <Badge
        variant="dot"
        size="sm"
        dotColor={
          r.payment === 'Paid' ? '#10B981' : r.payment === 'Pending' ? '#F59E0B' : '#E11D48'
        }
      >
        {r.payment}
      </Badge>
    ),
  },
  { id: 'fulfilment', header: 'Fulfilment', accessor: 'fulfilment', sortValue: (r) => r.fulfilment },
  { id: 'date', header: 'Date', accessor: 'date', defaultHidden: false },
];

const SAMPLE_FILTERS: FilterDefinition[] = [
  {
    id: 'payment',
    label: 'Payment',
    options: [
      { value: 'paid', label: 'Paid' },
      { value: 'pending', label: 'Pending' },
      { value: 'refunded', label: 'Refunded' },
    ],
  },
  {
    id: 'fulfilment',
    label: 'Fulfilment',
    options: [
      { value: 'packing', label: 'Packing' },
      { value: 'shipped', label: 'Shipped' },
      { value: 'delivered', label: 'Delivered' },
    ],
  },
  {
    id: 'channel',
    label: 'Channel',
    advanced: true,
    options: [
      { value: 'web', label: 'Online Store' },
      { value: 'pos', label: 'Point of Sale' },
    ],
  },
];

const SAMPLE_COMMANDS: CommandItem[] = [
  { id: 'nav-orders', label: 'Go to Orders', description: 'View sample order queue', group: 'Navigation', icon: 'shopping-cart', shortcut: 'G O' },
  { id: 'nav-products', label: 'Go to Products', description: 'Browse catalogue demo', group: 'Navigation', icon: 'package', shortcut: 'G P' },
  { id: 'nav-customers', label: 'Go to Customers', description: 'Customer directory preview', group: 'Navigation', icon: 'users', shortcut: 'G C' },
  { id: 'act-export', label: 'Export sample CSV', description: 'Consumer-supplied callback action', group: 'Actions', icon: 'download', shortcut: '⌘E' },
  { id: 'nav-settings', label: 'Store Settings', description: 'Preferences & policies', group: 'Settings', icon: 'settings', shortcut: 'G S' },
];

const SAMPLE_COMBOBOX_OPTIONS: ComboboxOption[] = [
  { value: 'apparel', label: 'Apparel & Clothing', group: 'Catalog', description: 'Shirts, jackets, accessories' },
  { value: 'home-goods', label: 'Home Goods', group: 'Catalog', description: 'Kitchen, decor, textiles' },
  { value: 'electronics', label: 'Electronics', group: 'Catalog', description: 'Audio, chargers, gadgets' },
  { value: 'digital', label: 'Digital Downloads', group: 'Services', description: 'Templates, licenses' },
  { value: 'wholesale', label: 'Wholesale Bundle', group: 'Services', disabled: true, description: 'Requires plan flag' },
];

const makeSvgThumb = (label: string, bg: string, fg: string) =>
  `data:image/svg+xml;base64,${btoa(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="${bg}"/><rect x="60" y="70" width="280" height="220" rx="24" fill="${fg}" fill-opacity="0.12"/><text x="200" y="190" font-family="Inter,sans-serif" font-size="28" font-weight="600" fill="${fg}" text-anchor="middle">${label}</text><text x="200" y="340" font-family="monospace" font-size="14" fill="${fg}" fill-opacity="0.7" text-anchor="middle">DEMO ASSET</text></svg>`,
  )}`;

const SAMPLE_MEDIA: MediaGalleryItem[] = [
  { id: 'm1', src: makeSvgThumb('Product 01', '#EFF6FF', '#1D4ED8'), alt: 'Sample product image 1', caption: 'Front angle (demo)', meta: '1200×1200 · PNG' },
  { id: 'm2', src: makeSvgThumb('Product 02', '#ECFDF5', '#047857'), alt: 'Sample product image 2', caption: 'Detail view (demo)', meta: '1200×1200 · WebP' },
  { id: 'm3', src: makeSvgThumb('Product 03', '#FFFBEB', '#B45309'), alt: 'Sample product image 3', caption: 'Packaging (demo)', meta: '1200×1200 · PNG' },
];

const SAMPLE_SIDEBAR_GROUPS: SidebarNavGroup[] = [
  {
    id: 'main',
    label: 'Workspace (Demo)',
    items: [
      { id: 'overview', label: 'Overview', icon: 'layout-dashboard' },
      { id: 'orders', label: 'Orders', icon: 'shopping-cart', badge: '4' },
      {
        id: 'catalogue',
        label: 'Catalogue',
        icon: 'package',
        children: [
          { id: 'products', label: 'Products' },
          { id: 'inventory', label: 'Inventory' },
        ],
      },
      { id: 'customers', label: 'Customers', icon: 'users' },
    ],
  },
  {
    id: 'ops',
    label: 'Operations',
    items: [
      { id: 'analytics', label: 'Analytics', icon: 'bar-chart' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ],
  },
];

const SAMPLE_BREADCRUMBS = [
  { id: 'home', label: 'Home', icon: 'home' as const },
  { id: 'orders', label: 'Orders' },
  { id: 'batch', label: 'December Batch' },
  { id: 'region', label: 'Demo Region' },
  { id: 'order', label: 'DEMO-1042' },
];

const SAMPLE_SPARKLINE = [
  { label: 'Mon', value: 18 },
  { label: 'Tue', value: 24 },
  { label: 'Wed', value: 21 },
  { label: 'Thu', value: 30 },
  { label: 'Fri', value: 27 },
  { label: 'Sat', value: 38 },
  { label: 'Sun', value: 35 },
];

const SAMPLE_ACTIVITIES: ActivityTimelineItem[] = [
  {
    id: 'a1',
    title: 'Sample order DEMO-1042 created',
    description: 'Illustrative demo event for preview purposes.',
    timestamp: '10:42 AM',
    dateGroup: 'Today (Sample)',
    icon: 'shopping-cart',
    metadata: [{ label: 'Source', value: 'Web' }, { label: 'Items', value: '3' }],
  },
  {
    id: 'a2',
    title: 'Sample payment captured',
    description: 'Demo record showing metadata and expandable details.',
    timestamp: '10:45 AM',
    dateGroup: 'Today (Sample)',
    icon: 'credit-card',
    details: 'Example payload rendered only when supplied by the consuming application.',
  },
  {
    id: 'a3',
    title: 'Sample packing slip generated',
    timestamp: 'Yesterday',
    dateGroup: 'Earlier (Sample)',
    initials: 'OP',
  },
];

const SAMPLE_STATUS_STEPS: StatusTimelineStep[] = [
  { id: 's1', label: 'Order placed (Demo)', status: 'completed', timestamp: 'Dec 20, 09:12', description: 'Sample order received.' },
  { id: 's2', label: 'Payment confirmed', status: 'completed', timestamp: 'Dec 20, 09:14' },
  { id: 's3', label: 'Packing & dispatch', status: 'current', timestamp: 'Dec 21, 14:30', description: 'Waiting on carrier scan.', details: 'Demo tracking note supplied by parent app.' },
  { id: 's4', label: 'Out for delivery', status: 'upcoming' },
  { id: 's5', label: 'Delivered', status: 'upcoming' },
];

const SAMPLE_STEPPER_STEPS: StepperStep[] = [
  { id: 'st1', label: 'Store profile', description: 'Name & currency', content: <p className="text-xs text-[var(--cf-muted-fg)]">Demo step 1: Configure your storefront display name and primary currency.</p> },
  { id: 'st2', label: 'Add products', description: 'Catalogue setup', content: <p className="text-xs text-[var(--cf-muted-fg)]">Demo step 2: Upload product details and stock counts.</p> },
  { id: 'st3', label: 'Payments', description: 'Optional', optional: true, content: <p className="text-xs text-[var(--cf-muted-fg)]">Demo step 3: Connect your preferred payment adapter when ready.</p> },
  { id: 'st4', label: 'Review', description: 'Launch checklist', content: <p className="text-xs text-[var(--cf-muted-fg)]">Demo step 4: Verify settings before publishing.</p> },
];

const MediaGalleryDemo: React.FC<{ config: Record<string, unknown> }> = ({ config }) => {
  const [items, setItems] = React.useState<MediaGalleryItem[]>(SAMPLE_MEDIA);
  return (
    <div className="w-full max-w-2xl">
      <MediaGallery
        items={items}
        onItemsChange={setItems}
        onRemove={(id) => setItems((prev) => prev.filter((x) => x.id !== id))}
        layout={config.layout as any}
        columns={config.columns as any}
        aspectRatio={config.aspectRatio as any}
        gap={config.gap as number}
        allowReorder={Boolean(config.allowReorder)}
        loading={Boolean(config.loading)}
        shape={config.shape as ShapePreset}
        customRadius={config.customRadius as number}
        selectedBorderColor={config.selectedBorderColor as string | undefined}
      />
    </div>
  );
};

const SidebarDemo: React.FC<{ config: Record<string, unknown> }> = ({ config }) => {
  const [activeId, setActiveId] = React.useState('orders');
  return (
    <div className="flex h-[380px] w-full max-w-2xl overflow-hidden rounded-xl border border-[var(--cf-border)] bg-[var(--cf-bg)]">
      <SidebarNavigation
        groups={SAMPLE_SIDEBAR_GROUPS}
        activeId={activeId}
        onSelect={(item) => setActiveId(item.id)}
        collapsed={Boolean(config.collapsed)}
        collapsible={Boolean(config.collapsible)}
        width={config.width as number}
        collapsedWidth={config.collapsedWidth as number}
        itemHeight={config.itemHeight as number}
        itemShape={config.itemShape as ShapePreset}
        customRadius={config.customRadius as number}
        iconSize={config.iconSize as number}
        groupSpacing={config.groupSpacing as number}
        activeIndicator={Boolean(config.activeIndicator)}
        activeBg={config.activeBg as string | undefined}
        surface={config.surface as string | undefined}
        borderColor={config.borderColor as string | undefined}
        header={<span className="text-xs font-semibold text-[var(--cf-fg)]">Merchant Demo</span>}
        footer={<span className="text-[11px] text-[var(--cf-muted-fg)]">Sample Nav</span>}
      />
      <div className="flex flex-1 flex-col items-start justify-center gap-2 p-6 text-xs text-[var(--cf-muted-fg)]">
        <Badge variant="soft" size="sm">Active: {activeId}</Badge>
        <p>Generic reusable sidebar — routes are supplied via props, never hardcoded.</p>
      </div>
    </div>
  );
};

const FormFieldDemo: React.FC<{ config: Record<string, unknown> }> = ({ config }) => {
  const [val, setVal] = React.useState('FeraSetu Demo Store');
  return (
    <div className="w-full max-w-lg">
      <FormField
        label={config.label as string}
        description={(config.description as string) || undefined}
        error={(config.error as string) || undefined}
        success={(config.success as string) || undefined}
        required={Boolean(config.required)}
        optional={Boolean(config.optional)}
        disabled={Boolean(config.disabled)}
        layout={config.layout as any}
        labelWidth={config.labelWidth as number}
        gap={config.gap as number}
        characterCount={val.length}
        maxLength={config.maxLength as number}
        hintColor={config.hintColor as string | undefined}
        errorColor={config.errorColor as string | undefined}
        successColor={config.successColor as string | undefined}
      >
        <Input value={val} onChange={(e) => setVal(e.target.value)} placeholder="Enter store name…" />
      </FormField>
    </div>
  );
};

export const merchantRenderMap = {
  'data-table': (c: Record<string, unknown>) => (
    <div className="w-full max-w-3xl">
      <DataTable
        columns={SAMPLE_ORDER_COLUMNS}
        data={SAMPLE_ORDERS}
        density={c.density as any}
        selectable={Boolean(c.selectable)}
        showColumnToggle={Boolean(c.showColumnToggle)}
        resizable={Boolean(c.resizable)}
        stickyHeader={Boolean(c.stickyHeader)}
        bordered={Boolean(c.bordered)}
        loading={Boolean(c.loading)}
        error={(c.error as string) || undefined}
        maxHeight={c.maxHeight as number}
        cellPaddingX={c.cellPaddingX as number}
        shape={c.shape as ShapePreset}
        customRadius={c.customRadius as number}
        headerSurface={c.headerSurface as string | undefined}
        selectedRowBg={c.selectedRowBg as string | undefined}
        hoverRowBg={c.hoverRowBg as string | undefined}
        renderExpandedRow={(row) => (
          <div className="flex flex-wrap gap-4 text-[var(--cf-muted-fg)]">
            <span>Demo order <strong className="text-[var(--cf-fg)]">{row.orderNo}</strong></span>
            <span>Items: {row.items}</span>
            <span>Date: {row.date}</span>
          </div>
        )}
        pagination={<Pagination totalItems={4} pageSize={10} showPageSizeSelector={false} showFirstLast={false} />}
      />
    </div>
  ),

  'filter-bar': (c: Record<string, unknown>) => (
    <div className="w-full max-w-3xl">
      <FilterBar
        filters={SAMPLE_FILTERS}
        defaultValues={{ payment: ['paid'] }}
        searchPlaceholder={c.searchPlaceholder as string}
        searchPlacement={c.searchPlacement as any}
        density={c.density as any}
        chipShape={c.chipShape as ShapePreset}
        customRadius={c.customRadius as number}
        dropdownAlign={c.dropdownAlign as any}
        showActiveCount={Boolean(c.showActiveCount)}
        showClearAll={Boolean(c.showClearAll)}
        collapsibleAdvanced={Boolean(c.collapsibleAdvanced)}
        gap={c.gap as number}
        activeChipBg={c.activeChipBg as string | undefined}
        activeChipFg={c.activeChipFg as string | undefined}
        onSaveFilter={() => undefined}
      />
    </div>
  ),

  pagination: (c: Record<string, unknown>) => (
    <div className="w-full max-w-2xl">
      <Pagination
        key={`${c.totalItems}-${c.pageSize}`}
        totalItems={c.totalItems as number}
        pageSize={c.pageSize as number}
        siblingCount={c.siblingCount as number}
        variant={c.variant as any}
        showFirstLast={Boolean(c.showFirstLast)}
        showTotal={Boolean(c.showTotal)}
        showPageSizeSelector={Boolean(c.showPageSizeSelector)}
        disabled={Boolean(c.disabled)}
        shape={c.shape as ShapePreset}
        customRadius={c.customRadius as number}
        buttonSize={c.buttonSize as number}
        gap={c.gap as number}
        activeColor={c.activeColor as string | undefined}
        activeForeground={c.activeForeground as string | undefined}
      />
    </div>
  ),

  'date-range-picker': (c: Record<string, unknown>) => (
    <div className="flex w-full justify-center py-6">
      <DateRangePicker
        label={c.label as string}
        placeholder={c.placeholder as string}
        presetLayout={c.presetLayout as any}
        showComparison={Boolean(c.showComparison)}
        weekStartsOn={c.weekStartsOn as 0 | 1}
        locale={c.locale as string}
        timeZone={c.timeZone as string}
        clearable={Boolean(c.clearable)}
        disabled={Boolean(c.disabled)}
        shape={c.shape as ShapePreset}
        customRadius={c.customRadius as number}
        selectedColor={c.selectedColor as string | undefined}
        rangeHighlight={c.rangeHighlight as string | undefined}
        calendarSurface={c.calendarSurface as string | undefined}
      />
    </div>
  ),

  'command-palette': (c: Record<string, unknown>) => (
    <div className="flex w-full justify-center">
      <CommandPalette
        inlinePreview
        items={SAMPLE_COMMANDS}
        recentIds={['nav-orders']}
        placeholder={c.placeholder as string}
        shortcutHint={c.shortcutHint as string}
        width={c.width as number}
        itemHeight={c.itemHeight as number}
        groupSpacing={c.groupSpacing as number}
        shape={c.shape as ShapePreset}
        customRadius={c.customRadius as number}
        activeColor={c.activeColor as string | undefined}
        surface={c.surface as string | undefined}
        borderColor={c.borderColor as string | undefined}
      />
    </div>
  ),

  combobox: (c: Record<string, unknown>) => (
    <div className="w-full max-w-sm">
      <Combobox
        key={`${String(c.multiple)}`}
        label={c.label as string}
        placeholder={c.placeholder as string}
        options={SAMPLE_COMBOBOX_OPTIONS}
        multiple={Boolean(c.multiple)}
        loading={Boolean(c.loading)}
        clearable={Boolean(c.clearable)}
        allowCreate={Boolean(c.allowCreate)}
        disabled={Boolean(c.disabled)}
        shape={c.shape as ShapePreset}
        customRadius={c.customRadius as number}
        triggerHeight={c.triggerHeight as number}
        optionSpacing={c.optionSpacing as number}
        selectedBg={c.selectedBg as string | undefined}
      />
    </div>
  ),

  'form-field': (c: Record<string, unknown>) => <FormFieldDemo config={c} />,

  'file-dropzone': (c: Record<string, unknown>) => (
    <div className="w-full max-w-lg">
      <FileDropzone
        label={c.label as string}
        accept={['image/*', '.csv']}
        multiple={Boolean(c.multiple)}
        maxFiles={c.maxFiles as number}
        showPreviews={Boolean(c.showPreviews)}
        disabled={Boolean(c.disabled)}
        borderStyle={c.borderStyle as any}
        align={c.align as any}
        minHeight={c.minHeight as number}
        shape={c.shape as ShapePreset}
        customRadius={c.customRadius as number}
        surface={c.surface as string | undefined}
        activeColor={c.activeColor as string | undefined}
      />
    </div>
  ),

  'media-gallery': (c: Record<string, unknown>) => <MediaGalleryDemo config={c} />,

  'sidebar-navigation': (c: Record<string, unknown>) => <SidebarDemo config={c} />,

  breadcrumbs: (c: Record<string, unknown>) => (
    <Breadcrumbs
      items={SAMPLE_BREADCRUMBS}
      separator={c.separator as any}
      maxItems={c.maxItems as number}
      iconSize={c.iconSize as number}
      spacing={c.spacing as number}
      activeColor={c.activeColor as string | undefined}
      hoverColor={c.hoverColor as string | undefined}
    />
  ),

  drawer: (c: Record<string, unknown>) => (
    <Drawer
      trigger={<Button variant="primary">{String(c.triggerLabel ?? 'Open Order Drawer')}</Button>}
      title={String(c.title ?? 'Sample Order #1042')}
      description={c.description as string}
      side={c.side as any}
      width={c.width as number}
      height={c.height as number}
      overlayOpacity={c.overlayOpacity as number}
      showHandle={Boolean(c.showHandle)}
      showCloseButton={Boolean(c.showCloseButton)}
      shape={c.shape as ShapePreset}
      customRadius={c.customRadius as number}
      headerPadding={c.headerPadding as number}
      surface={c.surface as string | undefined}
      borderColor={c.borderColor as string | undefined}
      footer={
        <>
          <Badge variant="soft" size="sm">Demo record</Badge>
          <Badge variant="outlined" size="sm">Focus trapped</Badge>
        </>
      }
    >
      <div className="flex flex-col gap-3 text-xs text-[var(--cf-muted-fg)]">
        <p>Sample line items and metadata appear in this scrollable panel.</p>
        <div className="rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface-muted)] p-3 text-[var(--cf-fg)]">
          Order Total (Demo): <strong>$148.00</strong>
        </div>
      </div>
    </Drawer>
  ),

  'resizable-panels': (c: Record<string, unknown>) => (
    <div className="w-full max-w-2xl">
      <ResizablePanels
        key={`${c.direction}-${c.defaultSize}`}
        direction={c.direction as any}
        defaultSize={c.defaultSize as number}
        minSize={c.minSize as number}
        maxSize={c.maxSize as number}
        dividerWidth={c.dividerWidth as number}
        height={c.height as number}
        handleColor={c.handleColor as string | undefined}
        activeHandleColor={c.activeHandleColor as string | undefined}
        first={
          <div className="flex h-full flex-col justify-center gap-1 p-4 text-xs">
            <strong className="text-[var(--cf-fg)]">List Pane (Demo)</strong>
            <span className="text-[var(--cf-muted-fg)]">Drag the divider or use Arrow keys.</span>
          </div>
        }
        second={
          <div className="flex h-full flex-col justify-center gap-1 p-4 text-xs">
            <strong className="text-[var(--cf-fg)]">Detail Pane (Demo)</strong>
            <span className="text-[var(--cf-muted-fg)]">Double-click divider to reset split.</span>
          </div>
        }
      />
    </div>
  ),

  'empty-state': (c: Record<string, unknown>) => (
    <div className="w-full max-w-lg">
      <EmptyState
        variant={c.variant as any}
        icon={c.icon as any}
        iconSize={c.iconSize as number}
        title={c.title as string}
        description={c.description as string}
        align={c.align as any}
        actionPlacement={c.actionPlacement as any}
        contentWidth={c.contentWidth as number}
        surface={c.surface as any}
        bordered={Boolean(c.bordered)}
        shape={c.shape as ShapePreset}
        customRadius={c.customRadius as number}
        animation={c.animation as any}
        background={c.background as string | undefined}
        primaryAction={<Button size="sm">Create sample item</Button>}
        secondaryAction={<Button size="sm" variant="outline">Learn more</Button>}
      />
    </div>
  ),

  'alert-banner': (c: Record<string, unknown>) => (
    <div className="w-full max-w-2xl">
      <AlertBanner
        key={`${c.variant}-${c.dismissible}`}
        variant={c.variant as any}
        title={c.title as string}
        description={c.description as string}
        icon={c.icon as any}
        hideIcon={Boolean(c.hideIcon)}
        dismissible={Boolean(c.dismissible)}
        layout={c.layout as any}
        actionPlacement={c.actionPlacement as any}
        density={c.density as any}
        shape={c.shape as ShapePreset}
        customRadius={c.customRadius as number}
        animation={c.animation as any}
        background={c.background as string | undefined}
        borderColor={c.borderColor as string | undefined}
        iconColor={c.iconColor as string | undefined}
        action={<Button size="xs" variant="outline">View details</Button>}
      />
    </div>
  ),

  'metric-card': (c: Record<string, unknown>) => (
    <div className="w-full max-w-sm">
      <MetricCard
        label={c.label as string}
        value={c.value as string}
        description={c.description as string}
        comparison={c.comparison as string}
        trend={c.trend as any}
        trendValue={c.trendValue as string}
        icon={c.icon as any}
        variant={c.variant as any}
        orientation={c.orientation as any}
        align={c.align as any}
        loading={Boolean(c.loading)}
        error={(c.error as string) || undefined}
        interactive={Boolean(c.interactive)}
        bordered={Boolean(c.bordered)}
        shape={c.shape as ShapePreset}
        customRadius={c.customRadius as number}
        shadow={c.shadow as ShadowPreset}
        padding={c.padding as number}
        background={c.background as string | undefined}
        borderColor={c.borderColor as string | undefined}
        valueColor={c.valueColor as string | undefined}
        positiveColor={c.positiveColor as string | undefined}
        negativeColor={c.negativeColor as string | undefined}
      />
    </div>
  ),

  'sparkline-chart': (c: Record<string, unknown>) => (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-card)] p-6">
      <span className="text-[11px] font-medium text-[var(--cf-muted-fg)]">Sample 7-day series (Demo)</span>
      <SparklineChart
        data={SAMPLE_SPARKLINE}
        width={c.width as number}
        height={c.height as number}
        strokeWidth={c.strokeWidth as number}
        curve={c.curve as any}
        showArea={Boolean(c.showArea)}
        showPoints={Boolean(c.showPoints)}
        showMinMax={Boolean(c.showMinMax)}
        showGrid={Boolean(c.showGrid)}
        gradientFill={Boolean(c.gradientFill)}
        trend={c.trend as any}
        loading={Boolean(c.loading)}
        animate={Boolean(c.animate)}
        strokeColor={c.strokeColor as string | undefined}
        fillColor={c.fillColor as string | undefined}
      />
    </div>
  ),

  'activity-timeline': (c: Record<string, unknown>) => (
    <div className="w-full max-w-lg">
      <ActivityTimeline
        items={SAMPLE_ACTIVITIES}
        groupByDate={Boolean(c.groupByDate)}
        showConnector={Boolean(c.showConnector)}
        markerShape={c.markerShape as any}
        markerSize={c.markerSize as number}
        spacing={c.spacing as number}
        surface={c.surface as any}
        loading={Boolean(c.loading)}
        lineColor={c.lineColor as string | undefined}
      />
    </div>
  ),

  'status-timeline': (c: Record<string, unknown>) => (
    <div className={c.orientation === 'horizontal' ? 'w-full max-w-3xl' : 'w-full max-w-md'}>
      <StatusTimeline
        steps={SAMPLE_STATUS_STEPS}
        orientation={c.orientation as any}
        labelPosition={c.labelPosition as any}
        markerSize={c.markerSize as number}
        markerShape={c.markerShape as any}
        connectorThickness={c.connectorThickness as number}
        spacing={c.spacing as number}
        animate={Boolean(c.animate)}
        completedColor={c.completedColor as string | undefined}
        currentColor={c.currentColor as string | undefined}
        upcomingColor={c.upcomingColor as string | undefined}
        failedColor={c.failedColor as string | undefined}
      />
    </div>
  ),

  stepper: (c: Record<string, unknown>) => (
    <div className="w-full max-w-2xl">
      <Stepper
        steps={SAMPLE_STEPPER_STEPS}
        orientation={c.orientation as any}
        markerShape={c.markerShape as any}
        markerSize={c.markerSize as number}
        connectorThickness={c.connectorThickness as number}
        spacing={c.spacing as number}
        showProgressBar={Boolean(c.showProgressBar)}
        showNavigation={Boolean(c.showNavigation)}
        allowStepClick={Boolean(c.allowStepClick)}
        completedColor={c.completedColor as string | undefined}
        activeColor={c.activeColor as string | undefined}
      />
    </div>
  ),
};
