'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Plus,
  X,
  Edit2,
  Trash2,
  Link,
  Unlink,
  ChevronDown,
  ChevronRight,
  Image as ImageIcon,
  Palette,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fileToDataUrl } from '@/lib/utils';
import {
  useInfiniteCanvasStore,
  useCharacterRefsArray,
  useArtboardsArray,
} from '../lib/store';
import type { CharacterReference, Artboard } from '../lib/types';
import { ARTBOARD_ROLE_COLORS } from '../lib/types';

interface CharacterPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CharacterPanel({ isOpen, onClose }: CharacterPanelProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [newCharacter, setNewCharacter] = useState({
    name: '',
    description: '',
    faceDescription: '',
    clothingDescription: '',
    distinctiveFeatures: '',
    colorPalette: '',
  });

  const {
    addCharacterRef,
    updateCharacterRef,
    removeCharacterRef,
    linkArtboardToCharacter,
    unlinkArtboardFromCharacter,
    activeArtboardId,
    artboards,
  } = useInfiniteCanvasStore();

  const characterRefs = useCharacterRefsArray();
  const artboardsList = useArtboardsArray();

  // Handle creating a new character
  const handleCreateCharacter = useCallback(() => {
    if (!newCharacter.name.trim()) return;

    const id = addCharacterRef(
      newCharacter.name.trim(),
      newCharacter.description.trim()
    );

    // Update with additional features
    updateCharacterRef(id, {
      consistencyFeatures: {
        faceDescription: newCharacter.faceDescription.trim() || undefined,
        clothingDescription: newCharacter.clothingDescription.trim() || undefined,
        distinctiveFeatures: newCharacter.distinctiveFeatures
          .split(',')
          .map((f) => f.trim())
          .filter(Boolean),
        colorPalette: newCharacter.colorPalette
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
      },
    });

    setNewCharacter({
      name: '',
      description: '',
      faceDescription: '',
      clothingDescription: '',
      distinctiveFeatures: '',
      colorPalette: '',
    });
    setIsCreating(false);
  }, [newCharacter, addCharacterRef, updateCharacterRef]);

  // Handle adding reference image
  const handleAddReferenceImage = useCallback(
    async (characterId: string, file: File) => {
      const dataUrl = await fileToDataUrl(file);
      const character = characterRefs.find((c) => c.id === characterId);
      if (character) {
        updateCharacterRef(characterId, {
          referenceImages: [...character.referenceImages, dataUrl],
        });
      }
    },
    [characterRefs, updateCharacterRef]
  );

  // Handle linking current artboard to character
  const handleLinkCurrentArtboard = useCallback(
    (characterId: string) => {
      if (activeArtboardId) {
        linkArtboardToCharacter(activeArtboardId, characterId);
      }
    },
    [activeArtboardId, linkArtboardToCharacter]
  );

  // Get artboards linked to a character
  const getLinkedArtboards = useCallback(
    (character: CharacterReference): Artboard[] => {
      return character.artboardIds
        .map((id) => artboards[id])
        .filter(Boolean);
    },
    [artboards]
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          className={cn(
            'fixed right-0 top-0 bottom-0 z-30',
            'w-80 bg-white shadow-2xl border-l border-gray-200',
            'flex flex-col'
          )}
          data-testid="character-panel"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-500" />
              <h2 className="font-semibold text-gray-800">Characters</h2>
              <span className="px-1.5 py-0.5 text-xs bg-gray-100 rounded text-gray-600">
                {characterRefs.length}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              data-testid="character-panel-close-btn"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* Create New Character Button */}
            {!isCreating && (
              <button
                onClick={() => setIsCreating(true)}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 border-dashed border-gray-300',
                  'flex items-center justify-center gap-2',
                  'text-gray-600 hover:border-purple-400 hover:text-purple-600',
                  'transition-colors mb-4'
                )}
                data-testid="create-character-btn"
              >
                <Plus className="w-5 h-5" />
                <span>Create Character</span>
              </button>
            )}

            {/* Create Character Form */}
            {isCreating && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-50 rounded-xl p-4 mb-4"
                data-testid="create-character-form"
              >
                <h3 className="font-medium text-gray-700 mb-3">New Character</h3>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">Name *</label>
                    <input
                      type="text"
                      value={newCharacter.name}
                      onChange={(e) =>
                        setNewCharacter({ ...newCharacter, name: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="e.g., Hero, Villain, Sidekick"
                      data-testid="character-name-input"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-500 block mb-1">
                      Description
                    </label>
                    <textarea
                      value={newCharacter.description}
                      onChange={(e) =>
                        setNewCharacter({ ...newCharacter, description: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                      rows={2}
                      placeholder="General character description..."
                      data-testid="character-description-input"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-500 block mb-1">
                      Face Description
                    </label>
                    <input
                      type="text"
                      value={newCharacter.faceDescription}
                      onChange={(e) =>
                        setNewCharacter({
                          ...newCharacter,
                          faceDescription: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="e.g., oval face, green eyes, curly hair"
                      data-testid="character-face-input"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-500 block mb-1">Clothing</label>
                    <input
                      type="text"
                      value={newCharacter.clothingDescription}
                      onChange={(e) =>
                        setNewCharacter({
                          ...newCharacter,
                          clothingDescription: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="e.g., red cape, blue armor"
                      data-testid="character-clothing-input"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-500 block mb-1">
                      Distinctive Features (comma separated)
                    </label>
                    <input
                      type="text"
                      value={newCharacter.distinctiveFeatures}
                      onChange={(e) =>
                        setNewCharacter({
                          ...newCharacter,
                          distinctiveFeatures: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="e.g., scar on cheek, missing finger"
                      data-testid="character-features-input"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-500 block mb-1">
                      Color Palette (comma separated)
                    </label>
                    <input
                      type="text"
                      value={newCharacter.colorPalette}
                      onChange={(e) =>
                        setNewCharacter({
                          ...newCharacter,
                          colorPalette: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="e.g., #FF0000, #0000FF, gold"
                      data-testid="character-colors-input"
                    />
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => setIsCreating(false)}
                    className="flex-1 px-3 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                    data-testid="cancel-create-character-btn"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateCharacter}
                    disabled={!newCharacter.name.trim()}
                    className={cn(
                      'flex-1 px-3 py-2 text-sm text-white rounded-lg transition-colors',
                      'bg-purple-500 hover:bg-purple-600',
                      'disabled:opacity-50 disabled:cursor-not-allowed'
                    )}
                    data-testid="save-character-btn"
                  >
                    Create
                  </button>
                </div>
              </motion.div>
            )}

            {/* Character List */}
            <div className="space-y-3">
              {characterRefs.map((character) => {
                const isExpanded = expandedId === character.id;
                const linkedArtboards = getLinkedArtboards(character);
                const isLinkedToCurrent = activeArtboardId
                  ? character.artboardIds.includes(activeArtboardId)
                  : false;

                return (
                  <motion.div
                    key={character.id}
                    layout
                    className="bg-white rounded-xl border border-gray-200 overflow-hidden"
                    data-testid={`character-card-${character.id}`}
                  >
                    {/* Character Header */}
                    <div
                      className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : character.id)
                      }
                    >
                      {/* Avatar/Reference Image */}
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center overflow-hidden">
                        {character.referenceImages[0] ? (
                          <img
                            src={character.referenceImages[0]}
                            alt={character.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Users className="w-5 h-5 text-purple-500" />
                        )}
                      </div>

                      {/* Name & Info */}
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-800 truncate">
                          {character.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {linkedArtboards.length} linked frame
                          {linkedArtboards.length !== 1 ? 's' : ''}
                        </div>
                      </div>

                      {/* Expand Arrow */}
                      {isExpanded ? (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      )}
                    </div>

                    {/* Expanded Content */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-gray-100"
                        >
                          <div className="px-4 py-3 space-y-3">
                            {/* Description */}
                            {character.description && (
                              <p className="text-sm text-gray-600">
                                {character.description}
                              </p>
                            )}

                            {/* Consistency Features */}
                            <div className="space-y-2">
                              {character.consistencyFeatures.faceDescription && (
                                <div className="flex items-start gap-2">
                                  <span className="text-xs font-medium text-gray-500">
                                    Face:
                                  </span>
                                  <span className="text-xs text-gray-700">
                                    {character.consistencyFeatures.faceDescription}
                                  </span>
                                </div>
                              )}
                              {character.consistencyFeatures.clothingDescription && (
                                <div className="flex items-start gap-2">
                                  <span className="text-xs font-medium text-gray-500">
                                    Clothing:
                                  </span>
                                  <span className="text-xs text-gray-700">
                                    {character.consistencyFeatures.clothingDescription}
                                  </span>
                                </div>
                              )}
                              {character.consistencyFeatures.distinctiveFeatures &&
                                character.consistencyFeatures.distinctiveFeatures.length >
                                  0 && (
                                  <div className="flex items-start gap-2">
                                    <span className="text-xs font-medium text-gray-500">
                                      Features:
                                    </span>
                                    <span className="text-xs text-gray-700">
                                      {character.consistencyFeatures.distinctiveFeatures.join(
                                        ', '
                                      )}
                                    </span>
                                  </div>
                                )}
                            </div>

                            {/* Reference Images */}
                            {character.referenceImages.length > 0 && (
                              <div>
                                <div className="text-xs font-medium text-gray-500 mb-2">
                                  Reference Images
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {character.referenceImages.map((img, idx) => (
                                    <div
                                      key={idx}
                                      className="w-12 h-12 rounded-lg overflow-hidden border border-gray-200"
                                    >
                                      <img
                                        src={img}
                                        alt={`Reference ${idx + 1}`}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                  ))}
                                  <label className="w-12 h-12 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-purple-400 transition-colors">
                                    <Plus className="w-4 h-4 text-gray-400" />
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          handleAddReferenceImage(character.id, file);
                                        }
                                      }}
                                      data-testid={`add-reference-image-${character.id}`}
                                    />
                                  </label>
                                </div>
                              </div>
                            )}

                            {/* Linked Artboards */}
                            {linkedArtboards.length > 0 && (
                              <div>
                                <div className="text-xs font-medium text-gray-500 mb-2">
                                  Linked Frames
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {linkedArtboards.map((ab) => (
                                    <span
                                      key={ab.id}
                                      className="px-2 py-0.5 text-xs rounded-full"
                                      style={{
                                        backgroundColor: `${ARTBOARD_ROLE_COLORS[ab.metadata.role]}20`,
                                        color: ARTBOARD_ROLE_COLORS[ab.metadata.role],
                                      }}
                                    >
                                      {ab.metadata.label}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Actions */}
                            <div className="flex gap-2 pt-2 border-t border-gray-100">
                              {activeArtboardId && (
                                <button
                                  onClick={() =>
                                    isLinkedToCurrent
                                      ? unlinkArtboardFromCharacter(
                                          activeArtboardId,
                                          character.id
                                        )
                                      : handleLinkCurrentArtboard(character.id)
                                  }
                                  className={cn(
                                    'flex-1 px-3 py-1.5 text-xs rounded-lg',
                                    'flex items-center justify-center gap-1.5',
                                    'transition-colors',
                                    isLinkedToCurrent
                                      ? 'bg-purple-100 text-purple-600 hover:bg-purple-200'
                                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                  )}
                                  data-testid={`link-artboard-${character.id}`}
                                >
                                  {isLinkedToCurrent ? (
                                    <>
                                      <Unlink className="w-3.5 h-3.5" />
                                      Unlink Current
                                    </>
                                  ) : (
                                    <>
                                      <Link className="w-3.5 h-3.5" />
                                      Link Current
                                    </>
                                  )}
                                </button>
                              )}
                              <button
                                onClick={() => removeCharacterRef(character.id)}
                                className="px-3 py-1.5 text-xs rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                                data-testid={`delete-character-${character.id}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}

              {characterRefs.length === 0 && !isCreating && (
                <div className="text-center py-8 text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm">No characters yet</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Create a character to track consistency across frames
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <span>AI will maintain character consistency across linked frames</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
