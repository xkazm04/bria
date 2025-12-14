// Editor Feature Components
export { CollapsibleSection } from './CollapsibleSection';
export { LayersTab } from './LayersTab';
export { AIAssistantTab } from './AIAssistantTab';
export { GenerationTab, type GenerationSettings } from './GenerationTab';
export { BottomToolbar, type ToolId, type BottomToolbarProps } from './BottomToolbar';
export { RightSidebar, type Output } from '../sub_Artifacts/RightSidebar';
export { EditorHeader } from './EditorHeader';
export { LeftSidebar, type SidebarTab } from './LeftSidebar';
export { StatusBar } from './StatusBar';
export { MaskPainter } from './MaskPainter';
export { SmartMaskDetector } from './SmartMaskDetector';
export { ComparisonSlider } from './ComparisonSlider';
export { StylePresetPreviewPopup, type StylePresetPreviewPopupProps } from './StylePresetPreviewPopup';
export { ToolButton, type ToolButtonProps } from './ToolButton';
export { StylePresetList, type StylePresetListProps } from './StylePresetList';

// New FIBO Feature Components
export { FiboToolbar, type FiboToolbarSettings } from './FiboToolbar';
export { CanvasContextMenu } from './CanvasContextMenu';
export { InspireModal } from './InspireModal';
export { TrainingTab, type TrainingProject, type IPType, type TrainingStatus } from './TrainingTab';
export { ToolbarModeSwitch, type ToolbarMode } from './ToolbarModeSwitch';
export { CombinedToolbar } from './CombinedToolbar';

// Experimental Components
export { ControlNetPanel, type ControlNetOptions, type ControlNetType } from './experimental/ControlNetPanel';

// AI Magic Components
export { AIMagicPanel } from './ai-magic/AIMagicPanel';
export { SceneDirectorCard } from './ai-magic/SceneDirectorCard';
export { ProductPhotographerCard } from './ai-magic/ProductPhotographerCard';
export { CleanupWizardCard } from './ai-magic/CleanupWizardCard';
export { MoodTransformerCard } from './ai-magic/MoodTransformerCard';
export { VariationsCard } from './ai-magic/VariationsCard';

// FIBO Bidirectional Binding Components
export { SchemaFormField, type SchemaFormFieldProps } from './SchemaFormField';
export { FiboSchemaForm, type FiboSchemaFormProps } from './FiboSchemaForm';
export { JsonEditorPanel, type JsonEditorPanelProps } from './JsonEditorPanel';
export { FiboBidirectionalEditor, type FiboBidirectionalEditorProps, type ViewMode } from './FiboBidirectionalEditor';

// Visual Camera Controls
export { CameraControls, type CameraControlsProps, type CameraControlsVariant } from './CameraControls';
export { MatchCameraButton, type MatchCameraButtonProps } from './MatchCameraButton';

// Brand Kit Components
export { BrandKitPanel, ColorPaletteEditor, StyleLockToggle, BrandKitPresetSelector } from './brand-kit';

// Keyboard Shortcuts Overlay
export { KeyboardShortcutsOverlay } from './KeyboardShortcutsOverlay';

// Artifact Components
export {
  ArtifactCard,
  ArtifactGallery,
  ArtifactPreviewModal,
  ArtifactProvenanceViewer,
} from './artifact';

// Error Handling Components
export { InlineErrorState, useErrorState, ErrorIndicator, type InlineErrorStateProps } from './InlineErrorState';
export { OperationErrorBoundary, withOperationErrorBoundary } from './OperationErrorBoundary';

// Pipeline Components
export { PipelineBuilder } from './pipeline';

// Before/After Split View Component
export { BeforeAfterSplitView } from './BeforeAfterSplitView';

// Intelligent Operation Recommendations
export { NextStepsToast, type NextStepsToastProps } from './NextStepsToast';

// Adaptive UI Density Components
export { AdaptiveSidebar, type AdaptiveSidebarProps } from './AdaptiveSidebar';
export { AdaptiveToolbar, type AdaptiveToolbarProps, type ToolId as AdaptiveToolId } from './AdaptiveToolbar';
export { DensitySettings, type DensitySettingsProps } from './DensitySettings';
export { type ToolButtonSize } from './ToolButton';

// Focus Mode Components
export { FocusModeOverlay, getFocusModeCanvasClasses, getFocusModeToolbarClasses, getFocusModeSidebarClasses, getBreathingTransform } from './FocusModeOverlay';
export { FocusModeToggle } from './FocusModeToggle';
