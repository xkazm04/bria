'use client';

import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import type { Connection, Artboard, ConnectionType } from '../lib/types';

interface ArtboardConnectionProps {
  connection: Connection;
  sourceArtboard: Artboard;
  targetArtboard: Artboard;
}

const CONNECTION_COLORS: Record<ConnectionType, string> = {
  composite: '#8B5CF6',     // Purple - for compositing
  'style-transfer': '#F59E0B', // Amber - for style transfer
  sequence: '#3B82F6',      // Blue - for sequences
  reference: '#6366F1',     // Indigo - for references
  derived: '#10B981',       // Green - for derived
};

const CONNECTION_DASH_PATTERNS: Record<ConnectionType, string> = {
  composite: '0',           // Solid
  'style-transfer': '8,4',  // Dashed
  sequence: '0',            // Solid
  reference: '4,4',         // Dotted
  derived: '12,6',          // Long dash
};

export function ArtboardConnection({
  connection,
  sourceArtboard,
  targetArtboard,
}: ArtboardConnectionProps) {
  const color = CONNECTION_COLORS[connection.type];
  const dashPattern = CONNECTION_DASH_PATTERNS[connection.type];

  // Calculate connection points
  const points = useMemo(() => {
    const sourceCenter = {
      x: sourceArtboard.transform.position.x + sourceArtboard.size.width / 2,
      y: sourceArtboard.transform.position.y + sourceArtboard.size.height / 2,
    };
    const targetCenter = {
      x: targetArtboard.transform.position.x + targetArtboard.size.width / 2,
      y: targetArtboard.transform.position.y + targetArtboard.size.height / 2,
    };

    // Calculate angle between centers
    const dx = targetCenter.x - sourceCenter.x;
    const dy = targetCenter.y - sourceCenter.y;
    const angle = Math.atan2(dy, dx);

    // Find intersection with source artboard edge
    const sourceHalfW = sourceArtboard.size.width / 2;
    const sourceHalfH = sourceArtboard.size.height / 2;
    const sourceT = Math.min(
      Math.abs(sourceHalfW / Math.cos(angle)),
      Math.abs(sourceHalfH / Math.sin(angle))
    );
    const sourceEdge = {
      x: sourceCenter.x + Math.cos(angle) * Math.min(sourceT, Math.sqrt(dx * dx + dy * dy) / 2),
      y: sourceCenter.y + Math.sin(angle) * Math.min(sourceT, Math.sqrt(dx * dx + dy * dy) / 2),
    };

    // Find intersection with target artboard edge
    const targetAngle = angle + Math.PI;
    const targetHalfW = targetArtboard.size.width / 2;
    const targetHalfH = targetArtboard.size.height / 2;
    const targetT = Math.min(
      Math.abs(targetHalfW / Math.cos(targetAngle)),
      Math.abs(targetHalfH / Math.sin(targetAngle))
    );
    const targetEdge = {
      x: targetCenter.x + Math.cos(targetAngle) * Math.min(targetT, Math.sqrt(dx * dx + dy * dy) / 2),
      y: targetCenter.y + Math.sin(targetAngle) * Math.min(targetT, Math.sqrt(dx * dx + dy * dy) / 2),
    };

    // Control points for smooth curve
    const distance = Math.sqrt(dx * dx + dy * dy);
    const curveOffset = Math.min(distance * 0.3, 100);

    const controlPoint1 = {
      x: sourceEdge.x + Math.cos(angle) * curveOffset,
      y: sourceEdge.y + Math.sin(angle) * curveOffset,
    };
    const controlPoint2 = {
      x: targetEdge.x + Math.cos(targetAngle) * curveOffset,
      y: targetEdge.y + Math.sin(targetAngle) * curveOffset,
    };

    return {
      source: sourceEdge,
      target: targetEdge,
      control1: controlPoint1,
      control2: controlPoint2,
      midpoint: {
        x: (sourceEdge.x + targetEdge.x) / 2,
        y: (sourceEdge.y + targetEdge.y) / 2,
      },
    };
  }, [sourceArtboard, targetArtboard]);

  // Path for the connection line
  const pathD = `M ${points.source.x} ${points.source.y} C ${points.control1.x} ${points.control1.y}, ${points.control2.x} ${points.control2.y}, ${points.target.x} ${points.target.y}`;

  return (
    <g data-testid={`connection-${connection.id}`}>
      {/* Connection line - background (for click area) */}
      <path
        d={pathD}
        fill="none"
        stroke="transparent"
        strokeWidth={12}
        className="cursor-pointer"
      />

      {/* Connection line - visible */}
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeDasharray={dashPattern}
        strokeLinecap="round"
        className="transition-all"
      />

      {/* Arrow at target */}
      <polygon
        points={`
          ${points.target.x},${points.target.y}
          ${points.target.x - 10},${points.target.y - 5}
          ${points.target.x - 10},${points.target.y + 5}
        `}
        fill={color}
        transform={`rotate(${
          Math.atan2(
            points.target.y - points.control2.y,
            points.target.x - points.control2.x
          ) *
          (180 / Math.PI)
        } ${points.target.x} ${points.target.y})`}
      />

      {/* Connection label */}
      {connection.metadata.label && (
        <g transform={`translate(${points.midpoint.x}, ${points.midpoint.y})`}>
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

      {/* Connection type indicator */}
      <g transform={`translate(${points.midpoint.x}, ${points.midpoint.y + 20})`}>
        <text
          x={0}
          y={0}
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

      {/* Source dot */}
      <circle
        cx={points.source.x}
        cy={points.source.y}
        r={4}
        fill={color}
        stroke="white"
        strokeWidth={2}
      />

      {/* Target dot */}
      <circle
        cx={points.target.x}
        cy={points.target.y}
        r={4}
        fill={color}
        stroke="white"
        strokeWidth={2}
      />
    </g>
  );
}
