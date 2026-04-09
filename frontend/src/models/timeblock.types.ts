export type BlockType = 'work' | 'break_period' | 'travel' | 'cover_up';

export interface TimeBlock {
  id: number;
  allocationRunId: number;
  shiftId: number;
  staffId: number;
  staffName: string;
  roleId: number;
  roleName: string;
  siteId: number;
  siteName: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  blockType: BlockType;
  coveringBlockId: number | null;
  breakBlockId: number | null;
  createdAt: string;
  createdBy: string;
}

export interface TimeBlockFilters {
  shiftId?: number;
  staffId?: number;
  date?: string;
  blockType?: BlockType;
}
