'use client';

import { Image as ImageIcon, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LayersTabProps {
  canvasA: { image: string | null };
  canvasB: { image: string | null };
  activeCanvas: 'A' | 'B';
  onSelect: (canvas: 'A' | 'B') => void;
}

export function LayersTab({ canvasA, canvasB, activeCanvas, onSelect }: LayersTabProps) {
  const layers = [
    { id: 'A', name: 'Canvas A', hasImage: !!canvasA.image },
    { id: 'B', name: 'Canvas B', hasImage: !!canvasB.image },
  ];

  return (
    <div className="space-y-2">
      {layers.map((layer) => (
        <button
          key={layer.id}
          onClick={() => onSelect(layer.id as 'A' | 'B')}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all',
            activeCanvas === layer.id
              ? 'bg-blue-50 border border-blue-200'
              : 'bg-gray-50 border border-transparent hover:bg-gray-100'
          )}
        >
          <div className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center',
            layer.hasImage ? 'bg-gray-200' : 'bg-gray-100 border-2 border-dashed border-gray-300'
          )}>
            {layer.hasImage ? (
              <ImageIcon className="w-4 h-4 text-gray-500" />
            ) : (
              <Plus className="w-4 h-4 text-gray-400" />
            )}
          </div>
          <div className="flex-1 text-left">
            <div className={cn(
              'text-sm font-medium',
              activeCanvas === layer.id ? 'text-blue-700' : 'text-gray-700'
            )}>
              {layer.name}
            </div>
            <div className="text-xs text-gray-400">
              {layer.hasImage ? 'Image loaded' : 'Empty'}
            </div>
          </div>
          {activeCanvas === layer.id && (
            <div className="w-2 h-2 rounded-full bg-blue-500" />
          )}
        </button>
      ))}
    </div>
  );
}
