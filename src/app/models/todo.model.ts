export interface Todo {
  id: number;
  text: string;
  color: string;
  date: string;
  completed: boolean;
}

export interface CreateTodoPayload {
  text: string;
  color: string;
  completed: boolean;
  date?: string;
}

export interface UpdateTodoPayload {
  text: string;
  color: string;
  completed: boolean;
  date?: string;
}

export type TodoFilter = 'all' | 'active' | 'completed';

export interface TodoColorOption {
  /** Short identifier stored in DB (max 10 chars per Todo entity constraint). */
  value: string;
  label: string;
  hex: string;
  soft: string;
}

export const TODO_COLORS: readonly TodoColorOption[] = [
  { value: 'slate', label: 'Neutre', hex: '#64748b', soft: '#f1f5f9' },
  { value: 'blue', label: 'Bleu', hex: '#2563eb', soft: '#eff6ff' },
  { value: 'green', label: 'Vert', hex: '#16a34a', soft: '#f0fdf4' },
  { value: 'yellow', label: 'Jaune', hex: '#d97706', soft: '#fffbeb' },
  { value: 'purple', label: 'Violet', hex: '#7c3aed', soft: '#f5f3ff' },
  { value: 'red', label: 'Rouge', hex: '#dc2626', soft: '#fef2f2' },
] as const;

const EXTRA_COLOR_MAP: Record<string, { hex: string; soft: string; label: string }> = {
  gray: { hex: '#64748b', soft: '#f1f5f9', label: 'Gris' },
  grey: { hex: '#64748b', soft: '#f1f5f9', label: 'Gris' },
  orange: { hex: '#ea580c', soft: '#fff7ed', label: 'Orange' },
  pink: { hex: '#db2777', soft: '#fdf2f8', label: 'Rose' },
  teal: { hex: '#0d9488', soft: '#f0fdfa', label: 'Sarcelle' },
};

const DEFAULT_COLOR = TODO_COLORS[0];

/**
 * Resolves any color string returned by the API (named color or hex code)
 * into a safe display palette entry.
 */
export function resolveTodoColor(color: string | null | undefined): TodoColorOption {
  const normalized = color?.trim().toLowerCase() ?? '';
  if (!normalized) {
    return DEFAULT_COLOR;
  }

  const preset = TODO_COLORS.find((c) => c.value === normalized);
  if (preset) {
    return preset;
  }

  const extra = EXTRA_COLOR_MAP[normalized];
  if (extra) {
    return { value: normalized, ...extra };
  }

  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(normalized)) {
    return {
      value: normalized,
      label: normalized,
      hex: normalized,
      soft: '#f8fafc',
    };
  }

  return DEFAULT_COLOR;
}
