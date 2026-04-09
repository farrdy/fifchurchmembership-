export interface CellGroupActivity {
  id: string;
  /** CellGroup _id */
  cellGroupId: string;
  date: string;
  topic: string;
  summary: string;
  attendance: number;
  visitors: number;
  newcomers: number;
  totalOffering: number;
}
