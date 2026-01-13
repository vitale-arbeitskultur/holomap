import { create } from 'zustand';
import { Circle, DEFAULT_COLOR, FontName } from '@/types/circle';
import { HolomapExport } from '@/lib/export';

export interface LegendEntry {
  id: string;
  color: string;
  label: string;
}

export interface ColorLabel {
  color: string;
  label: string;
}

function collectUniqueColors(circle: Circle | null): Set<string> {
  const colors = new Set<string>();
  if (!circle) return colors;

  colors.add(circle.color);
  for (const child of circle.children) {
    const childColors = collectUniqueColors(child);
    childColors.forEach(c => colors.add(c));
  }
  return colors;
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

function findCircleById(circle: Circle | null, id: string): Circle | null {
  if (!circle) return null;
  if (circle.id === id) return circle;
  for (const child of circle.children) {
    const found = findCircleById(child, id);
    if (found) return found;
  }
  return null;
}

function countDescendants(circle: Circle): number {
  let count = 0;
  for (const child of circle.children) {
    count += 1 + countDescendants(child);
  }
  return count;
}

function deleteCircleFromTree(circle: Circle, id: string): Circle {
  return {
    ...circle,
    children: circle.children
      .filter((child) => child.id !== id)
      .map((child) => deleteCircleFromTree(child, id)),
  };
}

function updateCircleInTree(
  circle: Circle,
  id: string,
  updates: Partial<Circle>
): Circle {
  if (circle.id === id) {
    return { ...circle, ...updates, id: circle.id };
  }
  return {
    ...circle,
    children: circle.children.map((child) =>
      updateCircleInTree(child, id, updates)
    ),
  };
}

function addChildToCircle(circle: Circle, parentId: string, newChild: Circle): Circle {
  if (circle.id === parentId) {
    return {
      ...circle,
      children: [...circle.children, newChild],
    };
  }
  return {
    ...circle,
    children: circle.children.map((child) =>
      addChildToCircle(child, parentId, newChild)
    ),
  };
}

interface CircleStore {
  root: Circle | null;
  selectedId: string | null;
  fontFamily: FontName;

  // Legend
  colorLabels: Record<string, string>; // Maps color -> label
  showLegend: boolean;

  // Actions
  createCircle: (parentId: string | null, name: string, color?: string) => void;
  updateCircle: (id: string, updates: Partial<Circle>) => void;
  deleteCircle: (id: string) => void;
  setSelected: (id: string | null) => void;
  setFontFamily: (font: FontName) => void;
  importData: (data: HolomapExport) => void;
  getExportData: () => HolomapExport;
  newDiagram: () => void;
  getSelectedCircle: () => Circle | null;
  getCircleById: (id: string) => Circle | null;
  getDescendantCount: (id: string) => number;

  // Legend actions
  getLegendEntries: () => LegendEntry[];
  setColorLabel: (color: string, label: string) => void;
  toggleLegend: () => void;
}

const createDefaultRoot = (): Circle => ({
  id: generateId(),
  name: 'Organisation',
  color: DEFAULT_COLOR,
  children: [],
});

export const useCircleStore = create<CircleStore>((set, get) => ({
  root: createDefaultRoot(),
  selectedId: null,
  fontFamily: 'Inter',
  colorLabels: {},
  showLegend: false,

  createCircle: (parentId, name, color = DEFAULT_COLOR) => {
    const newCircle: Circle = {
      id: generateId(),
      name,
      color,
      children: [],
    };

    set((state) => {
      if (parentId === null) {
        // Create as root
        return { root: newCircle };
      }

      if (!state.root) {
        return { root: newCircle };
      }

      return {
        root: addChildToCircle(state.root, parentId, newCircle),
      };
    });
  },

  updateCircle: (id, updates) => {
    set((state) => {
      if (!state.root) return state;
      return {
        root: updateCircleInTree(state.root, id, updates),
      };
    });
  },

  deleteCircle: (id) => {
    set((state) => {
      if (!state.root) return state;

      // If deleting root, create new default root
      if (state.root.id === id) {
        return {
          root: createDefaultRoot(),
          selectedId: null,
        };
      }

      return {
        root: deleteCircleFromTree(state.root, id),
        selectedId: state.selectedId === id ? null : state.selectedId,
      };
    });
  },

  setSelected: (id) => {
    set({ selectedId: id });
  },

  setFontFamily: (font) => {
    set({ fontFamily: font });
  },

  importData: (data) => {
    set({
      root: data.root,
      colorLabels: data.colorLabels,
      showLegend: data.showLegend,
      selectedId: null,
    });
  },

  getExportData: () => {
    const { root, colorLabels, showLegend } = get();
    return {
      root: root!,
      colorLabels,
      showLegend,
    };
  },

  newDiagram: () => {
    set({
      root: createDefaultRoot(),
      selectedId: null,
      colorLabels: {},
      showLegend: false,
    });
  },

  getSelectedCircle: () => {
    const { root, selectedId } = get();
    if (!selectedId) return null;
    return findCircleById(root, selectedId);
  },

  getCircleById: (id) => {
    return findCircleById(get().root, id);
  },

  getDescendantCount: (id) => {
    const circle = findCircleById(get().root, id);
    if (!circle) return 0;
    return countDescendants(circle);
  },

  // Legend actions
  getLegendEntries: () => {
    const { root, colorLabels } = get();
    const uniqueColors = collectUniqueColors(root);
    const entries: LegendEntry[] = [];

    uniqueColors.forEach((color) => {
      entries.push({
        id: color, // Use color as ID since it's unique
        color,
        label: colorLabels[color] || 'Nicht gesetzt',
      });
    });

    return entries;
  },

  setColorLabel: (color, label) => {
    set((state) => ({
      colorLabels: { ...state.colorLabels, [color]: label },
    }));
  },

  toggleLegend: () => {
    set((state) => ({ showLegend: !state.showLegend }));
  },
}));
