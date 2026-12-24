import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import {
  ActivityTimeline,
  AlertBanner,
  Breadcrumbs,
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
} from '@codefondh/react';

describe('CodeFondh Merchant & SaaS Components (21–40)', () => {
  it('DataTable supports sorting, row selection, indeterminate select-all, and empty/error states', () => {
    const onSelect = vi.fn();
    const rows = [
      { id: '1', name: 'Bravo', amount: 20 },
      { id: '2', name: 'Alpha', amount: 10 },
    ];
    const cols = [
      { id: 'name', header: 'Name', accessor: 'name' as const, sortValue: (r: typeof rows[0]) => r.name },
      { id: 'amount', header: 'Amount', accessor: 'amount' as const, sortValue: (r: typeof rows[0]) => r.amount },
    ];
    const { rerender } = render(<DataTable columns={cols} data={rows} onSelectionChange={onSelect} />);

    // Sort ascending by Name
    fireEvent.click(screen.getByRole('button', { name: 'Name' }));
    const headers = screen.getAllByRole('columnheader');
    expect(headers.some((h) => h.getAttribute('aria-sort') === 'ascending')).toBe(true);

    // Select one row -> indeterminate select-all
    fireEvent.click(screen.getByLabelText('Select row 1'));
    expect(onSelect).toHaveBeenCalledWith(['1']);
    const selectAll = screen.getByLabelText('Select all rows') as HTMLInputElement;
    expect(selectAll.indeterminate).toBe(true);

    // Empty state
    rerender(<DataTable columns={cols} data={[]} emptyTitle="Zero orders" />);
    expect(screen.getByText('Zero orders')).toBeInTheDocument();

    // Error state
    rerender(<DataTable columns={cols} data={rows} error="Failed to load rows" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load rows');
  });

  it('FilterBar manages active filter chips and clears all filters', () => {
    const onValuesChange = vi.fn();
    render(
      <FilterBar
        filters={[
          { id: 'status', label: 'Status', options: [{ value: 'paid', label: 'Paid' }, { value: 'pending', label: 'Pending' }] },
        ]}
        defaultValues={{ status: ['paid'] }}
        onValuesChange={onValuesChange}
      />,
    );
    expect(screen.getByText('1 active')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(onValuesChange).toHaveBeenCalledWith({});
  });

  it('Pagination navigates pages and marks aria-current="page"', () => {
    const onPageChange = vi.fn();
    render(<Pagination totalItems={100} pageSize={10} defaultPage={1} onPageChange={onPageChange} />);
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  });

  it('DateRangePicker shows explicit timezone and opens calendar dialog', async () => {
    render(<DateRangePicker label="Period" timeZone="Asia/Kolkata" />);
    const btn = screen.getByRole('button', { name: /Period/i });
    expect(btn).toHaveTextContent('Asia/Kolkata');
    fireEvent.click(btn);
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-label', 'Choose date range (Asia/Kolkata)');
    fireEvent.click(screen.getByRole('button', { name: 'Last 7 days' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('CommandPalette filters commands and triggers only supplied callbacks', () => {
    const onSelect = vi.fn();
    render(
      <CommandPalette
        inlinePreview
        items={[
          { id: 'orders', label: 'Orders Queue', group: 'Nav', onSelect },
          { id: 'billing', label: 'Billing Settings', group: 'Nav' },
        ]}
      />,
    );
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'orders' } });
    expect(screen.queryByText('Billing Settings')).not.toBeInTheDocument();
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('Combobox supports search, selection, and opt-in option creation', () => {
    const onCreate = vi.fn();
    render(
      <Combobox
        label="Category"
        options={[{ value: 'shoes', label: 'Shoes' }]}
        allowCreate
        onCreateOption={onCreate}
      />,
    );
    const input = screen.getByLabelText('Category');
    fireEvent.change(input, { target: { value: 'Watches' } });
    fireEvent.click(screen.getByRole('button', { name: /Create/i }));
    expect(onCreate).toHaveBeenCalledWith('Watches');
  });

  it('FormField wires aria-describedby and aria-invalid onto child control', () => {
    render(
      <FormField label="Store Name" required error="Store name is required">
        <Input placeholder="Enter name" />
      </FormField>,
    );
    const input = screen.getByPlaceholderText('Enter name');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Store name is required');
  });

  it('FileDropzone honestly marks files as local selection only when no uploadAdapter is supplied', () => {
    const onFiles = vi.fn();
    const { container } = render(<FileDropzone onFilesChange={onFiles} />);
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['hello'], 'sample.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [file] } });
    expect(screen.getByText('sample.png')).toBeInTheDocument();
    expect(screen.getByText('Selected locally — not uploaded')).toBeInTheDocument();
    expect(onFiles).toHaveBeenCalledTimes(1);
  });

  it('MediaGallery supports switching views and accessible reordering', () => {
    const onItemsChange = vi.fn();
    const items = [
      { id: '1', src: '/a.png', alt: 'First' },
      { id: '2', src: '/b.png', alt: 'Second' },
    ];
    render(<MediaGallery items={items} onItemsChange={onItemsChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'List view' }));
    expect(screen.getByRole('button', { name: 'List view' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Move Second earlier' }));
    expect(onItemsChange).toHaveBeenCalledWith([items[1], items[0]]);
  });

  it('SidebarNavigation marks active route and collapses cleanly', () => {
    render(
      <SidebarNavigation
        activeId="orders"
        groups={[{ id: 'g', label: 'Main', items: [{ id: 'orders', label: 'Orders', icon: 'shopping-cart' }] }]}
      />,
    );
    expect(screen.getByRole('button', { name: 'Orders' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(screen.getByRole('navigation')).toHaveAttribute('data-collapsed', 'true');
  });

  it('Breadcrumbs marks current page and collapses overflow items', () => {
    render(
      <Breadcrumbs
        maxItems={3}
        items={[
          { id: '1', label: 'Home' },
          { id: '2', label: 'Orders' },
          { id: '3', label: 'Batch' },
          { id: '4', label: 'Order 42' },
        ]}
      />,
    );
    expect(screen.getByText('Order 42').closest('[aria-current="page"]')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show hidden breadcrumbs' }));
    expect(screen.getByText('Orders')).toBeInTheDocument();
  });

  it('Drawer opens via trigger and closes via close button', () => {
    render(
      <Drawer trigger={<button type="button">Open</button>} title="Detail Panel">
        <p>Drawer content</p>
      </Drawer>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByText('Detail Panel')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close drawer' }));
    expect(screen.queryByText('Detail Panel')).not.toBeInTheDocument();
  });

  it('ResizablePanels adjusts split value via keyboard arrows', () => {
    const onSizeChange = vi.fn();
    render(
      <ResizablePanels
        defaultSize={50}
        onSizeChange={onSizeChange}
        first={<div>Left</div>}
        second={<div>Right</div>}
      />,
    );
    const sep = screen.getByRole('separator');
    expect(sep).toHaveAttribute('aria-valuenow', '50');
    fireEvent.keyDown(sep, { key: 'ArrowRight', shiftKey: true });
    expect(onSizeChange).toHaveBeenCalledWith(60);
  });

  it('EmptyState renders actions and AlertBanner dismisses cleanly', async () => {
    const onDismiss = vi.fn();
    render(
      <>
        <EmptyState title="No products" primaryAction={<button type="button">Add</button>} />
        <AlertBanner variant="warning" title="Heads up" dismissible onDismiss={onDismiss} />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Heads up');
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByText('Heads up')).not.toBeInTheDocument();
    });
  });

  it('MetricCard handles value, loading, and error states; SparklineChart exposes accessible summary', () => {
    const { rerender } = render(<MetricCard label="Sales" value="$1,000" trend="up" trendValue="+5%" />);
    expect(screen.getByText('$1,000')).toBeInTheDocument();
    rerender(<MetricCard label="Sales" value="$1,000" error="Data unavailable" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Data unavailable');
    render(<SparklineChart data={[10, 20, 30]} />);
    expect(screen.getByRole('img')).toHaveAttribute('aria-label', expect.stringContaining('minimum 10'));
  });

  it('ActivityTimeline, StatusTimeline, and Stepper render and enforce validation hook', () => {
    const canAdvance = vi.fn(() => false);
    const onStepChange = vi.fn();
    render(
      <>
        <ActivityTimeline items={[{ id: 'a1', title: 'Created', timestamp: '10:00' }]} />
        <StatusTimeline
          steps={[
            { id: 's1', label: 'Placed', status: 'completed' },
            { id: 's2', label: 'Packing', status: 'current' },
          ]}
        />
        <Stepper
          steps={[
            { id: '1', label: 'Profile' },
            { id: '2', label: 'Launch' },
          ]}
          canAdvance={canAdvance}
          onStepChange={onStepChange}
        />
      </>,
    );
    expect(screen.getByRole('feed')).toBeInTheDocument();
    expect(screen.getByText('Packing').closest('[aria-current="step"]')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(canAdvance).toHaveBeenCalledWith(0);
    expect(onStepChange).not.toHaveBeenCalled();
  });
});
