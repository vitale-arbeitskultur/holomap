import { create } from 'zustand';
import { Circle, DEFAULT_COLOR, FontName } from '@/types/circle';

export interface LegendEntry {
  id: string;
  color: string;
  label: string;
}

export interface DragState {
  draggingId: string;
  targetParentId: string | null;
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

function removeCircleFromParent(circle: Circle, circleId: string): Circle {
  return {
    ...circle,
    children: circle.children
      .filter((child) => child.id !== circleId)
      .map((child) => removeCircleFromParent(child, circleId)),
  };
}

function isDescendant(circle: Circle, ancestorId: string, targetId: string): boolean {
  if (circle.id === ancestorId) {
    return findCircleById(circle, targetId) !== null;
  }
  for (const child of circle.children) {
    if (isDescendant(child, ancestorId, targetId)) return true;
  }
  return false;
}

interface CircleStore {
  root: Circle | null;
  selectedId: string | null;
  fontFamily: FontName;

  // Legend
  legend: LegendEntry[];
  showLegend: boolean;

  // Drag & Drop
  dragState: DragState | null;

  // Actions
  createCircle: (parentId: string | null, name: string, color?: string) => void;
  updateCircle: (id: string, updates: Partial<Circle>) => void;
  deleteCircle: (id: string) => void;
  setSelected: (id: string | null) => void;
  setFontFamily: (font: FontName) => void;
  importJSON: (data: Circle) => void;
  newDiagram: () => void;
  getSelectedCircle: () => Circle | null;
  getCircleById: (id: string) => Circle | null;
  getDescendantCount: (id: string) => number;

  // Legend actions
  addLegendEntry: (color: string, label: string) => void;
  updateLegendEntry: (id: string, updates: Partial<Omit<LegendEntry, 'id'>>) => void;
  deleteLegendEntry: (id: string) => void;
  toggleLegend: () => void;

  // Drag & Drop actions
  startDrag: (circleId: string) => void;
  setDragTarget: (parentId: string | null) => void;
  endDrag: () => void;
  moveCircle: (circleId: string, newParentId: string) => void;
  canDropOn: (targetId: string) => boolean;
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
  legend: [],
  showLegend: false,
  dragState: null,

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

  importJSON: (data) => {
    set({ root: data, selectedId: null });
  },

  newDiagram: () => {
    set({
      root: createDefaultRoot(),
      selectedId: null,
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
  addLegendEntry: (color, label) => {
    const newEntry: LegendEntry = {
      id: generateId(),
      color,
      label,
    };
    set((state) => ({
      legend: [...state.legend, newEntry],
    }));
  },

  updateLegendEntry: (id, updates) => {
    set((state) => ({
      legend: state.legend.map((entry) =>
        entry.id === id ? { ...entry, ...updates } : entry
      ),
    }));
  },

  deleteLegendEntry: (id) => {
    set((state) => ({
      legend: state.legend.filter((entry) => entry.id !== id),
    }));
  },

  toggleLegend: () => {
    set((state) => ({ showLegend: !state.showLegend }));
  },

  // Drag & Drop actions
  startDrag: (circleId) => {
    set({ dragState: { draggingId: circleId, targetParentId: null } });
  },

  setDragTarget: (parentId) => {
    set((state) => {
      if (!state.dragState) return state;
      return {
        dragState: { ...state.dragState, targetParentId: parentId },
      };
    });
  },

  endDrag: () => {
    set({ dragState: null });
  },

  moveCircle: (circleId, newParentId) => {
    set((state) => {
      if (!state.root) return state;

      // Don't move to itself
      if (circleId === newParentId) return state;

      // Don't move root
      if (state.root.id === circleId) return state;

      // Don't move to a descendant
      if (isDescendant(state.root, circleId, newParentId)) return state;

      // Get the circle to move
      const circleToMove = findCircleById(state.root, circleId);
      if (!circleToMove) return state;

      // Remove from current parent
      let newRoot = removeCircleFromParent(state.root, circleId);

      // Add to new parent
      newRoot = addChildToCircle(newRoot, newParentId, circleToMove);

      return { root: newRoot };
    });
  },

  canDropOn: (targetId) => {
    const { dragState, root } = get();
    if (!dragState || !root) return false;

    const { draggingId } = dragState;

    // Can't drop on itself
    if (draggingId === targetId) return false;

    // Can't drop root
    if (root.id === draggingId) return false;

    // Can't drop on descendant
    if (isDescendant(root, draggingId, targetId)) return false;

    return true;
  },
}));
