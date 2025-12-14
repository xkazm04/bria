'use client';

/**
 * Canvas Smart Guides Component
 *
 * Renders visual alignment guides (pink dashed lines) when artboards align.
 * Shows snapping feedback with subtle animation when guides are active.
 */

import { memo, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Guide, SpacingIndicator } from '../lib/magneticGuides';
import { GUIDE_COLOR, SPACING_COLOR } from '../lib/magneticGuides';

// ==================== Types ====================

interface CanvasSmartGuidesProps {
  guides: Guide[];
  spacingIndicators: SpacingIndicator[];
  canvasBounds: {
    left: number;
    top: number;
    right: number;
    bottom: number;
  };
}

// ==================== Guide Line Component ====================

interface GuideLineProps {
  guide: Guide;
  canvasBounds: {
    left: number;
    top: number;
    right: number;
    bottom: number;
  };
}

const GuideLine = memo(function GuideLine({ guide, canvasBounds }: GuideLineProps) {
  const isVertical = guide.orientation === 'vertical';

  // Calculate line coordinates
  const lineProps = useMemo(() => {
    if (isVertical) {
      return {
        x1: guide.position,
        y1: canvasBounds.top - 1000,
        x2: guide.position,
        y2: canvasBounds.bottom + 1000,
      };
    } else {
      return {
        x1: canvasBounds.left - 1000,
        y1: guide.position,
        x2: canvasBounds.right + 1000,
        y2: guide.position,
      };
    }
  }, [guide.position, isVertical, canvasBounds]);

  const isCenterGuide =
    guide.type === 'center-horizontal' || guide.type === 'center-vertical';
  const isGridGuide = guide.type === 'grid';

  // Different dash patterns for different guide types
  const dashArray = isCenterGuide ? '8 4' : isGridGuide ? '4 4' : '6 3';
  const strokeWidth = guide.isSnapping ? 2 : 1;
  const opacity = guide.isSnapping ? 1 : 0.6;

  return (
    <motion.line
      {...lineProps}
      stroke={isGridGuide ? '#9CA3AF' : GUIDE_COLOR}
      strokeWidth={strokeWidth}
      strokeDasharray={dashArray}
      initial={{ opacity: 0 }}
      animate={{
        opacity,
        strokeWidth: guide.isSnapping ? [2, 2.5, 2] : strokeWidth,
      }}
      exit={{ opacity: 0 }}
      transition={{
        opacity: { duration: 0.15 },
        strokeWidth: {
          duration: 0.3,
          repeat: guide.isSnapping ? Infinity : 0,
          repeatType: 'reverse',
        },
      }}
      data-testid={`guide-line-${guide.type}`}
    />
  );
});

// ==================== Snap Indicator (dot at intersection) ====================

interface SnapIndicatorProps {
  guide: Guide;
}

const SnapIndicator = memo(function SnapIndicator({ guide }: SnapIndicatorProps) {
  if (!guide.isSnapping) return null;

  return (
    <motion.circle
      cx={guide.orientation === 'vertical' ? guide.position : 0}
      cy={guide.orientation === 'horizontal' ? guide.position : 0}
      r={4}
      fill={GUIDE_COLOR}
      initial={{ scale: 0, opacity: 0 }}
      animate={{
        scale: [1, 1.2, 1],
        opacity: 1,
      }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{
        scale: {
          duration: 0.4,
          repeat: Infinity,
          repeatType: 'reverse',
        },
      }}
      data-testid="snap-indicator"
    />
  );
});

// ==================== Spacing Indicator Component ====================

interface SpacingIndicatorLineProps {
  indicator: SpacingIndicator;
}

const SpacingIndicatorLine = memo(function SpacingIndicatorLine({
  indicator,
}: SpacingIndicatorLineProps) {
  const isHorizontal = indicator.orientation === 'horizontal';
  const midX = (indicator.startPoint.x + indicator.endPoint.x) / 2;
  const midY = (indicator.startPoint.y + indicator.endPoint.y) / 2;

  // Arrow head size
  const arrowSize = 6;

  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      data-testid={`spacing-indicator-${indicator.id}`}
    >
      {/* Main line */}
      <line
        x1={indicator.startPoint.x}
        y1={indicator.startPoint.y}
        x2={indicator.endPoint.x}
        y2={indicator.endPoint.y}
        stroke={SPACING_COLOR}
        strokeWidth={1.5}
        strokeDasharray="4 2"
      />

      {/* Start arrow */}
      {isHorizontal ? (
        <polygon
          points={`
            ${indicator.startPoint.x},${indicator.startPoint.y}
            ${indicator.startPoint.x + arrowSize},${indicator.startPoint.y - arrowSize / 2}
            ${indicator.startPoint.x + arrowSize},${indicator.startPoint.y + arrowSize / 2}
          `}
          fill={SPACING_COLOR}
        />
      ) : (
        <polygon
          points={`
            ${indicator.startPoint.x},${indicator.startPoint.y}
            ${indicator.startPoint.x - arrowSize / 2},${indicator.startPoint.y + arrowSize}
            ${indicator.startPoint.x + arrowSize / 2},${indicator.startPoint.y + arrowSize}
          `}
          fill={SPACING_COLOR}
        />
      )}

      {/* End arrow */}
      {isHorizontal ? (
        <polygon
          points={`
            ${indicator.endPoint.x},${indicator.endPoint.y}
            ${indicator.endPoint.x - arrowSize},${indicator.endPoint.y - arrowSize / 2}
            ${indicator.endPoint.x - arrowSize},${indicator.endPoint.y + arrowSize / 2}
          `}
          fill={SPACING_COLOR}
        />
      ) : (
        <polygon
          points={`
            ${indicator.endPoint.x},${indicator.endPoint.y}
            ${indicator.endPoint.x - arrowSize / 2},${indicator.endPoint.y - arrowSize}
            ${indicator.endPoint.x + arrowSize / 2},${indicator.endPoint.y - arrowSize}
          `}
          fill={SPACING_COLOR}
        />
      )}

      {/* Distance label background */}
      <rect
        x={midX - 20}
        y={midY - 10}
        width={40}
        height={20}
        rx={4}
        fill={SPACING_COLOR}
      />

      {/* Distance label text */}
      <text
        x={midX}
        y={midY + 4}
        textAnchor="middle"
        fill="white"
        fontSize={11}
        fontWeight={600}
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        {indicator.distance}px
      </text>
    </motion.g>
  );
});

// ==================== Main Component ====================

export const CanvasSmartGuides = memo(function CanvasSmartGuides({
  guides,
  spacingIndicators,
  canvasBounds,
}: CanvasSmartGuidesProps) {
  // Only render active (snapping) guides
  const activeGuides = useMemo(
    () => guides.filter((g) => g.isSnapping),
    [guides]
  );

  if (activeGuides.length === 0 && spacingIndicators.length === 0) {
    return null;
  }

  return (
    <svg
      className="absolute inset-0 pointer-events-none overflow-visible"
      style={{ width: '100%', height: '100%', zIndex: 1000 }}
      data-testid="canvas-smart-guides"
    >
      <AnimatePresence mode="sync">
        {/* Guide lines */}
        {activeGuides.map((guide, index) => (
          <GuideLine
            key={`${guide.type}-${guide.position}-${index}`}
            guide={guide}
            canvasBounds={canvasBounds}
          />
        ))}

        {/* Snap indicators at guide positions */}
        {activeGuides.map((guide, index) => (
          <SnapIndicator
            key={`indicator-${guide.type}-${guide.position}-${index}`}
            guide={guide}
          />
        ))}

        {/* Spacing indicators */}
        {spacingIndicators.map((indicator) => (
          <SpacingIndicatorLine key={indicator.id} indicator={indicator} />
        ))}
      </AnimatePresence>
    </svg>
  );
});
