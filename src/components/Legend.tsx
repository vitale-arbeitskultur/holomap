'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCircleStore, LegendEntry } from '@/store/useCircleStore';

export function Legend() {
  const { showLegend, getLegendEntries, setColorLabel } = useCircleStore();
  const [editingId, setEditingId] = useState<string | null>(null);

  if (!showLegend) return null;

  const legend = getLegendEntries();

  return (
    <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3 min-w-[200px] max-w-[300px] z-40">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-medium text-sm text-gray-700">Legende</h3>
      </div>

      <div className="space-y-2">
        {legend.map((entry) => (
          <LegendItem
            key={entry.id}
            entry={entry}
            isEditing={editingId === entry.id}
            onStartEdit={() => setEditingId(entry.id)}
            onEndEdit={() => setEditingId(null)}
            onUpdate={(label) => setColorLabel(entry.color, label)}
          />
        ))}

        {legend.length === 0 && (
          <p className="text-xs text-gray-400 italic">
            Keine Farben verwendet.
          </p>
        )}
      </div>
    </div>
  );
}

interface LegendItemProps {
  entry: LegendEntry;
  isEditing: boolean;
  onStartEdit: () => void;
  onEndEdit: () => void;
  onUpdate: (label: string) => void;
}

function LegendItem({
  entry,
  isEditing,
  onStartEdit,
  onEndEdit,
  onUpdate,
}: LegendItemProps) {
  const [editLabel, setEditLabel] = useState(entry.label);

  const handleSave = () => {
    onUpdate(editLabel);
    onEndEdit();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setEditLabel(entry.label);
      onEndEdit();
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-2">
        <div
          className="w-4 h-4 rounded flex-shrink-0"
          style={{ backgroundColor: entry.color }}
        />
        <Input
          value={editLabel}
          onChange={(e) => setEditLabel(e.target.value)}
          onKeyDown={handleKeyDown}
          className="h-7 text-sm flex-1"
          autoFocus
        />
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0"
          onClick={handleSave}
        >
          OK
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 group">
      <div
        className="w-4 h-4 rounded flex-shrink-0"
        style={{ backgroundColor: entry.color }}
      />
      <span
        className="text-sm text-gray-700 flex-1 cursor-pointer hover:text-gray-900"
        onClick={onStartEdit}
      >
        {entry.label}
      </span>
    </div>
  );
}
