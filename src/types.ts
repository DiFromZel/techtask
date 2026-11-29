export type BoxType = 'classic-lid' | 'tuck-end' | 'pillow' | 'sleeve' | 'auto-bottom';

export interface BoxDimensions {
  width: number;   // мм
  height: number;  // мм
  depth: number;   // мм
  flapSize: number; // мм
  materialThickness: number; // мм
}

export interface BoxTemplate {
  id: BoxType;
  name: string;
  description: string;
  icon: string;
  difficulty: 'simple' | 'medium' | 'complex';
}

export const BOX_TEMPLATES: BoxTemplate[] = [
  {
    id: 'classic-lid',
    name: 'Классическая с крышкой',
    description: 'Двухчастная коробка: основа и отдельная крышка',
    icon: '🎁',
    difficulty: 'medium',
  },
  {
    id: 'tuck-end',
    name: 'С вклеиваемыми клапанами',
    description: 'Коробка с верхними и нижними клапанами',
    icon: '📦',
    difficulty: 'simple',
  },
  {
    id: 'pillow',
    name: 'Коробка-подушка',
    description: 'Изогнутая форма, элегантный вид',
    icon: '💊',
    difficulty: 'simple',
  },
  {
    id: 'sleeve',
    name: 'Коробка-рукав',
    description: 'Открытая коробка с выдвижным внутренним лотком',
    icon: '🗃️',
    difficulty: 'medium',
  },
  {
    id: 'auto-bottom',
    name: 'С автосборным дном',
    description: 'Дно собирается автоматически при складывании',
    icon: '⚡',
    difficulty: 'complex',
  },
];
