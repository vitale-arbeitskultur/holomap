'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Circle, DEFAULT_COLOR, PRESET_COLORS } from '@/types/circle';

interface CircleEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  circle?: Circle | null;
  mode: 'create' | 'edit';
  onSave: (name: string, color: string) => void;
}

export function CircleEditor({
  open,
  onOpenChange,
  circle,
  mode,
  onSave,
}: CircleEditorProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(DEFAULT_COLOR);

  // Initialize state when dialog opens - this is intentional for form reset
  useEffect(() => {
    if (open) {
      if (mode === 'edit' && circle) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setName(circle.name);
        setColor(circle.color);
      } else {
        setName('');
        setColor(DEFAULT_COLOR);
      }
    }
  }, [open, mode, circle]);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave(name.trim(), color);
    onOpenChange(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && name.trim()) {
      handleSave();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Neuer Kreis' : 'Kreis bearbeiten'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Name des Kreises"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label>Farbe</Label>
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map((presetColor) => (
                <button
                  key={presetColor}
                  type="button"
                  onClick={() => setColor(presetColor)}
                  className={`w-8 h-8 rounded-full border-2 transition-transform ${
                    color === presetColor
                      ? 'border-gray-800 scale-110'
                      : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: presetColor }}
                />
              ))}
              <button
                type="button"
                onClick={() => setColor(DEFAULT_COLOR)}
                className={`w-8 h-8 rounded-full border-2 transition-transform ${
                  color === DEFAULT_COLOR
                    ? 'border-gray-800 scale-110'
                    : 'border-transparent hover:scale-105'
                }`}
                style={{ backgroundColor: DEFAULT_COLOR }}
                title="Standardfarbe"
              />
            </div>

            <div className="flex items-center gap-2 mt-2">
              <Label htmlFor="custom-color" className="text-sm text-gray-500">
                Eigene:
              </Label>
              <input
                id="custom-color"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-8 h-8 rounded cursor-pointer"
              />
              <span className="text-sm text-gray-500">{color}</span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Abbrechen
          </Button>
          <Button onClick={handleSave} disabled={!name.trim()}>
            {mode === 'create' ? 'Erstellen' : 'Speichern'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
