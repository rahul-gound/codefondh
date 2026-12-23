import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  Button,
  Checkbox,
  IconButton,
  Input,
  Progress,
  Skeleton,
  Switch,
  Tabs,
  TiltCard,
} from '@codefondh/react';
import { COMPONENT_METADATA } from '@codefondh/ai';
import { RenderNode, decodePreviewConfig } from '@codefondh/renderer';

describe('CodeFondh React Components', () => {
  it('renders Button with loading aria-busy and disabled state', () => {
    render(<Button loading>Saving</Button>);
    const btn = screen.getByRole('button', { name: 'Saving' });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });

  it('renders IconButton with required accessible label', () => {
    render(<IconButton aria-label="Open settings" icon="settings" />);
    expect(screen.getByRole('button', { name: 'Open settings' })).toBeInTheDocument();
  });

  it('links Input label and error message with aria-invalid', () => {
    render(<Input label="Email" error="Invalid email" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid email');
  });

  it('toggles Switch aria-checked state on click', () => {
    render(<Switch label="Motion" defaultChecked={false} />);
    const sw = screen.getByRole('switch');
    expect(sw).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(sw);
    expect(sw).toHaveAttribute('aria-checked', 'true');
  });

  it('toggles Checkbox natively', () => {
    render(<Checkbox label="Accept" />);
    const cb = screen.getByLabelText('Accept');
    expect(cb).not.toBeChecked();
    fireEvent.click(cb);
    expect(cb).toBeChecked();
  });

  it('switches Tabs panels on click', () => {
    render(
      <Tabs
        items={[
          { value: 'a', label: 'Alpha', content: 'Content A' },
          { value: 'b', label: 'Beta', content: 'Content B' },
        ]}
      />,
    );
    expect(screen.getByText('Content A')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Beta' }));
    expect(screen.getByText('Content B')).toBeInTheDocument();
  });

  it('renders Progress and Skeleton with accessible roles', () => {
    render(
      <>
        <Progress value={60} label="Build" />
        <Skeleton label="Loading card" />
        <TiltCard>Hello 3D</TiltCard>
      </>,
    );
    expect(screen.getByRole('progressbar', { name: 'Build' })).toHaveAttribute('aria-valuenow', '60');
    expect(screen.getByRole('status', { name: 'Loading card' })).toBeInTheDocument();
    expect(screen.getByText('Hello 3D')).toBeInTheDocument();
  });

  it('renders all 20 components safely via RenderNode', () => {
    for (const meta of COMPONENT_METADATA) {
      const { unmount } = render(
        <RenderNode componentId={meta.id} config={meta.defaults} />,
      );
      unmount();
    }
  });

  it('rejects malformed preview URL payloads cleanly', () => {
    expect(decodePreviewConfig('!!!not-base64!!!').valid).toBe(false);
    expect(decodePreviewConfig('').valid).toBe(false);
  });
});
