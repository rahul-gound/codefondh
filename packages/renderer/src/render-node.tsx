import React from 'react';
import { validateComponentConfig, type ComponentId } from '@codefondh/ai';
import { componentRenderMap } from './component-map';

export interface RenderNodeProps {
  componentId: ComponentId;
  config: Record<string, unknown>;
}

export const RenderNode: React.FC<RenderNodeProps> = ({ componentId, config }) => {
  const result = validateComponentConfig(componentId, config);
  const renderer = componentRenderMap[componentId];

  if (!renderer) {
    return (
      <div className="rounded-xl border border-[var(--cf-destructive)]/40 bg-[var(--cf-destructive)]/5 p-4 text-sm text-[var(--cf-destructive)]">
        Unknown component ID: <code>{componentId}</code>
      </div>
    );
  }

  return <>{renderer(result.normalizedConfig)}</>;
};
