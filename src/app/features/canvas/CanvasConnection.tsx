'use client';

/**
 * Canvas Connection Component
 */

import { memo, useMemo } from 'react';
import type { Connection, Artboard } from './CanvasTypes';
import { CONNECTION_COLORS } from './CanvasTypes';
import { calculateConnectionPath } from './CanvasUtils';

interface CanvasConnectionProps {
  connection: Connection;
  source: Artboard;
  target: Artboard;
}

const DASH_PATTERNS: Record<string, string> = {
  composite: '0',
  'style-transfer': '8,4',
  sequence: '0',
  reference: '4,4',
  derived: '12,6',
};

export const CanvasConnection = memo(function CanvasConnection({
  connection,
  source,
  target,
}: CanvasConnectionProps) {
  const color = CONNECTION_COLORS[connection.type];
  const dashPattern = DASH_PATTERNS[connection.type] || '0';

  const { path, midpoint } = useMemo(() => 
    calculateConnectionPath(source, target),
    [source, target]
  );

  // Calculate arrow rotation
  const arrowAngle = useMemo(() => {
    const targetCenter = {
      x: target.transform.position.x + target.size.width / 2,
      y: target.transform.position.y + target.size.height / 2,
    };
    const dx = targetCenter.x - midpoint.x;
    const dy = targetCenter.y - midpoint.y;
    return Math.atan2(dy, dx) * (180 / Math.PI);
  }, [target, midpoint]);

  return (
    <g>
      {/* Click area (wider invisible path) */}
      <path
        d={path}
        fill="none"
        stroke="transparent"
        strokeWidth={12}
        className="cursor-pointer"
      />

      {/* Visible line */}
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeDasharray={dashPattern}
        strokeLinecap="round"
      />

      {/* Label */}
      {connection.metadata.label && (
        <g transform={`translate(${midpoint.x}, ${midpoint.y})`}>
          <rect
            x={-40}
            y={-12}
            width={80}
            height={24}
            rx={4}
            fill="white"
            stroke={color}
            strokeWidth={1}
          />
          <text
            x={0}
            y={4}
            textAnchor="middle"
            fontSize={11}
            fill={color}
            fontWeight={500}
          >
            {connection.metadata.label}
          </text>
        </g>
      )}

      {/* Type indicator */}
      <text
        x={midpoint.x}
        y={midpoint.y + 20}
        textAnchor="middle"
        fontSize={9}
        fill={color}
        opacity={0.7}
        fontWeight={500}
        style={{ textTransform: 'uppercase' }}
      >
        {connection.type.replace('-', ' ')}
      </text>
    </g>
  );
});

// Connection Preview (for connect mode)
interface CanvasConnectionPreviewProps {
  sourceArtboard: Artboard;
  targetPoint: { x: number; y: number };
}

export const CanvasConnectionPreview = memo(function CanvasConnectionPreview({
  sourceArtboard,
  targetPoint,
}: CanvasConnectionPreviewProps) {
  const sourceCenter = {
    x: sourceArtboard.transform.position.x + sourceArtboard.size.width / 2,
    y: sourceArtboard.transform.position.y + sourceArtboard.size.height / 2,
  };

  return (
    <line
      x1={sourceCenter.x}
      y1={sourceCenter.y}
      x2={targetPoint.x}
      y2={targetPoint.y}
      stroke="#8B5CF6"
      strokeWidth={2}
      strokeDasharray="8,4"
      className="pointer-events-none"
    />
  );
});
