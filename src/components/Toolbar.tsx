'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCircleStore } from '@/store/useCircleStore';
import { CircleEditor } from './CircleEditor';
import { exportJSON, importJSON, exportSVG, HolomapExport } from '@/lib/export';
import { AVAILABLE_FONTS, FontName } from '@/types/circle';

interface ToolbarProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
}

export function Toolbar({ svgRef }: ToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    root,
    selectedId,
    fontFamily,
    showLegend,
    createCircle,
    updateCircle,
    deleteCircle,
    newDiagram,
    setFontFamily,
    toggleLegend,
    importData,
    getExportData,
    getLegendEntries,
    getSelectedCircle,
    getDescendantCount,
  } = useCircleStore();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<'create' | 'edit'>('create');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [newDiagramDialogOpen, setNewDiagramDialogOpen] = useState(false);
  const [importWarningOpen, setImportWarningOpen] = useState(false);
  const [pendingImportData, setPendingImportData] = useState<HolomapExport | null>(null);

  const selectedCircle = getSelectedCircle();
  const descendantCount = selectedId ? getDescendantCount(selectedId) : 0;

  const handleAddCircle = () => {
    setEditorMode('create');
    setEditorOpen(true);
  };

  const handleEditCircle = () => {
    if (!selectedCircle) return;
    setEditorMode('edit');
    setEditorOpen(true);
  };

  const handleEditorSave = (name: string, color: string) => {
    if (editorMode === 'create') {
      // If nothing selected, add to root, otherwise add as child of selected
      const parentId = selectedId || root?.id || null;
      createCircle(parentId, name, color);
    } else if (selectedId) {
      updateCircle(selectedId, { name, color });
    }
  };

  const handleDelete = () => {
    if (!selectedId) return;
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (selectedId) {
      deleteCircle(selectedId);
    }
    setDeleteDialogOpen(false);
  };

  const handleNewDiagram = () => {
    setNewDiagramDialogOpen(true);
  };

  const confirmNewDiagram = () => {
    newDiagram();
    setNewDiagramDialogOpen(false);
  };

  const handleExportJSON = () => {
    if (root) {
      exportJSON(getExportData());
    }
  };

  const handleExportSVG = () => {
    if (svgRef.current) {
      const legendEntries = showLegend ? getLegendEntries() : undefined;
      exportSVG(svgRef.current, fontFamily, legendEntries);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await importJSON(file);
      // Show warning before overwriting
      setPendingImportData(data);
      setImportWarningOpen(true);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Fehler beim Importieren der Datei'
      );
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const confirmImport = () => {
    if (pendingImportData) {
      importData(pendingImportData);
    }
    setPendingImportData(null);
    setImportWarningOpen(false);
  };

  return (
    <>
      <div className="flex items-center gap-2 p-4 border-b relative z-50" style={{ backgroundColor: '#21474d' }}>
        <Button
          variant="outline"
          onClick={handleNewDiagram}
          className="hover:opacity-90"
          style={{ color: '#21474d', backgroundColor: '#f0f0f0' }}
        >
          Neu
        </Button>

        <div className="w-px h-6 bg-white/30" />

        <Button
          onClick={handleAddCircle}
          className="hover:opacity-90"
          style={{ backgroundColor: '#efb708', color: '#21474d' }}
        >
          + Kreis
        </Button>

        <Button
          variant="outline"
          onClick={handleEditCircle}
          disabled={!selectedCircle}
          className="hover:opacity-90 disabled:opacity-50"
          style={{ color: '#21474d', backgroundColor: '#efb708' }}
        >
          Bearbeiten
        </Button>

        <Button
          variant="destructive"
          onClick={handleDelete}
          disabled={!selectedCircle}
          className="disabled:opacity-50"
          style={{ backgroundColor: '#a63634', color: '#ffffff' }}
        >
          Löschen
        </Button>

        <div className="w-px h-6 bg-white/30" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="hover:opacity-90" style={{ color: '#21474d', backgroundColor: '#5dade2' }}>
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={handleExportJSON}>
              Als JSON exportieren
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportSVG}>
              Als SVG exportieren
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="outline"
          onClick={handleImportClick}
          className="hover:opacity-90"
          style={{ color: '#21474d', backgroundColor: '#58d68d' }}
        >
          Import
        </Button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="w-px h-6 bg-white/30" />

        <div className="flex items-center gap-2">
          <span className="text-sm text-white">Schrift:</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="hover:opacity-90"
                style={{ fontFamily: `'${fontFamily}', sans-serif`, color: '#21474d', backgroundColor: '#f0f0f0' }}
              >
                {fontFamily}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {AVAILABLE_FONTS.map((font) => (
                <DropdownMenuItem
                  key={font.value}
                  onClick={() => setFontFamily(font.value as FontName)}
                  style={{ fontFamily: `'${font.value}', sans-serif` }}
                >
                  {font.name}
                  {font.value === fontFamily && ' ✓'}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="w-px h-6 bg-white/30" />

        <Button
          variant="outline"
          onClick={toggleLegend}
          className="hover:opacity-90"
          style={{
            color: showLegend ? '#21474d' : '#ffffff',
            backgroundColor: showLegend ? '#efb708' : 'transparent',
            borderColor: showLegend ? '#efb708' : 'rgba(255,255,255,0.3)'
          }}
        >
          Legende
        </Button>

        {selectedCircle && (
          <span className="ml-auto text-sm text-white/70">
            Ausgewählt: {selectedCircle.name}
          </span>
        )}
      </div>

      <CircleEditor
        open={editorOpen}
        onOpenChange={setEditorOpen}
        circle={editorMode === 'edit' ? selectedCircle : null}
        mode={editorMode}
        onSave={handleEditorSave}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Kreis löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              {descendantCount > 0
                ? `Dieser Kreis enthält ${descendantCount} Unterkreis${
                    descendantCount === 1 ? '' : 'e'
                  }. Alle werden unwiderruflich gelöscht.`
                : 'Dieser Kreis wird unwiderruflich gelöscht.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={newDiagramDialogOpen}
        onOpenChange={setNewDiagramDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Neues Diagramm erstellen?</AlertDialogTitle>
            <AlertDialogDescription>
              Das aktuelle Diagramm wird verworfen. Nicht gespeicherte Änderungen
              gehen verloren.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={confirmNewDiagram}>
              Neues Diagramm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={importWarningOpen} onOpenChange={setImportWarningOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Diagramm importieren?</AlertDialogTitle>
            <AlertDialogDescription>
              Das aktuelle Diagramm wird durch die importierte Datei ersetzt.
              Nicht gespeicherte Änderungen gehen verloren.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingImportData(null)}>
              Abbrechen
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmImport}>
              Importieren
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
