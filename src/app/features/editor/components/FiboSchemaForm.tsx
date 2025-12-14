'use client';

/**
 * FiboSchemaForm - Schema-driven form for FIBO parameters
 *
 * Automatically generates UI controls from the FIBO schema definition.
 * Adding a new parameter to the schema automatically creates its UI control.
 */

import { memo, useCallback, useMemo } from 'react';
import {
  Camera,
  Sun,
  Palette,
  Paintbrush,
  FileText,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Panel } from '@/components/ui';
import type { FIBOStructuredPrompt } from '@/lib/types';
import { useFiboBinding } from '../hooks/useFiboBinding';
import { SchemaFormField } from './SchemaFormField';
import type { SchemaSection, SchemaField } from '../lib/fiboSchema';

// Icon mapping for schema sections
const SECTION_ICONS: Record<string, LucideIcon> = {
  Camera,
  Sun,
  Palette,
  Paintbrush,
  FileText,
};

export type ThemeVariant = 'dark' | 'light';

const themeStyles = {
  dark: {
    emptyIcon: 'text-white/30',
    emptyText: 'text-white/50',
    divider: 'divide-white/10',
  },
  light: {
    emptyIcon: 'text-gray-300',
    emptyText: 'text-gray-500',
    divider: 'divide-gray-200',
  },
};

export interface FiboSchemaFormProps {
  structuredPrompt: FIBOStructuredPrompt | null;
  onChange: (prompt: FIBOStructuredPrompt) => void;
  disabled?: boolean;
  className?: string;
  /** Sections to display (show all if not specified) */
  sections?: string[];
  /** Compact mode - collapses sections by default */
  compact?: boolean;
  /** Theme variant */
  variant?: ThemeVariant;
}

function FiboSchemaFormComponent({
  structuredPrompt,
  onChange,
  disabled = false,
  className,
  sections: visibleSections,
  compact = false,
  variant = 'dark',
}: FiboSchemaFormProps) {
  const styles = themeStyles[variant];
  const { state, schema, getFieldValue, updateField } = useFiboBinding({
    initialPrompt: structuredPrompt,
    onChange,
  });

  // Filter sections if specified
  const filteredSchema = useMemo(() => {
    if (!visibleSections || visibleSections.length === 0) {
      return schema;
    }
    return schema.filter((section) => visibleSections.includes(section.id));
  }, [schema, visibleSections]);

  // Handle field change
  const handleFieldChange = useCallback(
    (sectionId: string, fieldKey: string) => (value: unknown) => {
      updateField(sectionId, fieldKey, value);
    },
    [updateField]
  );

  // Get icon for section
  const getSectionIcon = useCallback((iconName: string) => {
    const Icon = SECTION_ICONS[iconName];
    return Icon ? <Icon className="w-4 h-4" /> : null;
  }, []);

  if (!structuredPrompt) {
    return (
      <div className={cn('p-4 text-center', className)}>
        <FileText className={cn('w-8 h-8 mx-auto mb-2', styles.emptyIcon)} />
        <p className={cn('text-sm', styles.emptyText)}>
          Upload an image and click "Analyze" to extract FIBO parameters
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn('space-y-1 divide-y', styles.divider, className)}
      data-testid="fibo-schema-form"
    >
      {filteredSchema.map((section) => (
        <SectionPanel
          key={section.id}
          section={section}
          getIcon={getSectionIcon}
          getFieldValue={getFieldValue}
          onFieldChange={handleFieldChange}
          disabled={disabled}
          defaultOpen={!compact}
          variant={variant}
        />
      ))}
    </div>
  );
}

// Separate component for section panels to optimize rendering
interface SectionPanelProps {
  section: SchemaSection;
  getIcon: (iconName: string) => React.ReactNode;
  getFieldValue: (section: SchemaSection, field: SchemaField) => unknown;
  onFieldChange: (sectionId: string, fieldKey: string) => (value: unknown) => void;
  disabled: boolean;
  defaultOpen: boolean;
  variant: ThemeVariant;
}

const SectionPanel = memo(function SectionPanel({
  section,
  getIcon,
  getFieldValue,
  onFieldChange,
  disabled,
  defaultOpen,
  variant,
}: SectionPanelProps) {
  return (
    <Panel
      title={section.title}
      icon={getIcon(section.icon)}
      defaultOpen={defaultOpen}
      variant={variant}
      data-testid={`fibo-section-${section.id}`}
    >
      <div className="space-y-3">
        {section.fields.map((field) => (
          <SchemaFormField
            key={field.key}
            field={field}
            value={getFieldValue(section, field)}
            onChange={onFieldChange(section.id, field.key)}
            disabled={disabled}
            variant={variant}
          />
        ))}
      </div>
    </Panel>
  );
});

export const FiboSchemaForm = memo(FiboSchemaFormComponent);
