export type KanbanItem = {
  id: string;
  title: string;
  columnId: string;
  period?: number;  // 第N期
  month?: number;   // 1-12月
};

export type KanbanColumn = {
  id: string;
  label: string;
  color: string;  // hex color for status indicator
  items: KanbanItem[];
};

export type KanbanSection = {
  id: string;
  title: string;
  titleEn: string;
  columns: KanbanColumn[];
};
