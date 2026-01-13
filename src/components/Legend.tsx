'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCircleStore, LegendEntry } from '@/store/useCircleStore';
import { PRESET_COLORS } from '@/types/circle';

export function Legend() {
  const { legend, showLegend, addLegendEntry, updateLegendEntry, deleteLegendEntry } =
    useCircleStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);
  const [newLabel, setNewLabel] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  if (!showLegend) return null;

  const handleAdd = () => {
    if (newLabel.trim()) {
      addLegendEntry(newColor, newLabel.trim());
      setNewLabel('');
      setNewColor(PRESET_COLORS[0]);
      setIsAdding(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAdd();
    } else if (e.key === 'Escape') {
      setIsAdding(false);
      setNewLabel('');
    }
  };

  return (
    <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3 min-w-[200px] max-w-[300px] z-40">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-medium text-sm text-gray-700">Legende</h3>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
          onClick={() => setIsAdding(true)}
        >
          +
        </Button>
      </div>

      <div className="space-y-2">
        {legend.map((entry) => (
          <LegendItem
            key={entry.id}
            entry={entry}
            isEditing={editingId === entry.id}
            onStartEdit={() => setEditingId(entry.id)}
            onEndEdit={() => setEditingId(null)}
            onUpdate={(updates) => updateLegendEntry(entry.id, updates)}
            onDelete={() => deleteLegendEntry(entry.id)}
          />
        ))}

        {isAdding && (
          <div className="flex items-center gap-2">
            <ColorPicker value={newColor} onChange={setNewColor} />
            <Input
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Bezeichnung..."
              className="h-7 text-sm flex-1"
              autoFocus
            />
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={handleAdd}
            >
              OK
            </Button>
          </div>
        )}

        {legend.length === 0 && !isAdding && (
          <p className="text-xs text-gray-400 italic">
            Noch keine Einträge. Klicke + zum Hinzufügen.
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
  onUpdate: (updates: Partial<Omit<LegendEntry, 'id'>>) => void;
  onDelete: () => void;
}

function LegendItem({
  entry,
  isEditing,
  onStartEdit,
  onEndEdit,
  onUpdate,
  onDelete,
}: LegendItemProps) {
  const [editLabel, setEditLabel] = useState(entry.label);
  const [editColor, setEditColor] = useState(entry.color);

  const handleSave = () => {
    onUpdate({ label: editLabel, color: editColor });
    onEndEdit();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setEditLabel(entry.label);
      setEditColor(entry.color);
      onEndEdit();
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-2">
        <ColorPicker value={editColor} onChange={setEditColor} />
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
      <Button
        variant="ghost"
        size="sm"
        className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500"
        onClick={onDelete}
      >
        x
      </Button>
    </div>
  );
}

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

function ColorPicker({ value, onChange }: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        className="w-6 h-6 rounded border border-gray-300 flex-shrink-0"
        style={{ backgroundColor: value }}
        onClick={() => setIsOpen(!isOpen)}
      />
      {isOpen && (
        <div className="absolute bottom-full left-0 mb-1 bg-white rounded shadow-lg p-2 grid grid-cols-5 gap-1 z-50">
          {PRESET_COLORS.map((color) => (
            <button
              key={color}
              className="w-5 h-5 rounded border border-gray-200 hover:scale-110 transition-transform"
              style={{ backgroundColor: color }}
              onClick={() => {
                onChange(color);
                setIsOpen(false);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
