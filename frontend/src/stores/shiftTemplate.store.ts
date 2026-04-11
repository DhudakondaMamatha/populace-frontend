import { create } from 'zustand';
import { shiftTemplateApi } from '../api/shiftTemplate.api';
import {
  ScheduleTemplate,
  ScheduleTemplateSaveEntry,
  GenerateShiftsResponse,
} from '../models/shiftTemplate.types';

const GRID_START_HOUR = 0;
const GRID_END_HOUR = 24;
const TOTAL_HOURS = GRID_END_HOUR - GRID_START_HOUR;
const TOTAL_SLOTS = TOTAL_HOURS * 2; // 48 half-hour slots

export function timeToSlot(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return (hours - GRID_START_HOUR) * 2 + (minutes >= 30 ? 1 : 0);
}

export function slotToTime(slot: number): string {
  const hours = (GRID_START_HOUR + Math.floor(slot / 2)) % 24;
  const minutes = (slot % 2) * 30;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

// Key: "roleId-dayOfWeek" for roles, "c{comboId}-{dayOfWeek}" for combos
export type SlotSelections = Record<string, Set<number>>;

function makeKey(roleId: number, dayOfWeek: number): string {
  return `${roleId}-${dayOfWeek}`;
}

export function makeComboKey(comboId: number, dayOfWeek: number): string {
  return `c${comboId}-${dayOfWeek}`;
}

function isComboKey(key: string): boolean {
  return key.startsWith('c');
}

function parseKey(key: string): { roleId?: number; comboId?: number; dayOfWeek: number } {
  if (isComboKey(key)) {
    const [comboStr, dayStr] = key.split('-');
    return { comboId: Number(comboStr.slice(1)), dayOfWeek: Number(dayStr) };
  }
  const [roleIdStr, dayStr] = key.split('-');
  return { roleId: Number(roleIdStr), dayOfWeek: Number(dayStr) };
}

// Convert entries from API → slot selections + staffRequiredMap
function entriesToSlots(entries: ScheduleTemplate['entries']): { selections: SlotSelections; staffRequiredMap: Record<string, number> } {
  const selections: SlotSelections = {};
  const staffRequiredMap: Record<string, number> = {};
  for (const entry of entries) {
    const key = entry.roleComboId
      ? makeComboKey(entry.roleComboId, entry.dayOfWeek)
      : makeKey(entry.roleId!, entry.dayOfWeek);
    if (!selections[key]) selections[key] = new Set();
    const start = timeToSlot(entry.startTime);
    const end = timeToSlot(entry.endTime);
    for (let i = start; i < end; i++) {
      selections[key].add(i);
    }
    if (entry.staffRequired && entry.staffRequired > 0) {
      staffRequiredMap[key] = entry.staffRequired;
    }
  }
  return { selections, staffRequiredMap };
}

// Convert slot selections → save entries (merge contiguous slots)
function slotsToEntries(selections: SlotSelections, staffRequiredMap: Record<string, number>): ScheduleTemplateSaveEntry[] {
  const entries: ScheduleTemplateSaveEntry[] = [];
  for (const [key, slots] of Object.entries(selections)) {
    if (slots.size === 0) continue;
    const parsed = parseKey(key);
    const staffRequired = staffRequiredMap[key] ?? 1;

    const sorted = Array.from(slots).sort((a, b) => a - b);
    let runStart = sorted[0];
    let prev = sorted[0];

    for (let i = 1; i <= sorted.length; i++) {
      if (i < sorted.length && sorted[i] === prev + 1) {
        prev = sorted[i];
      } else {
        const entry: ScheduleTemplateSaveEntry = {
          dayOfWeek: parsed.dayOfWeek,
          startTime: slotToTime(runStart),
          endTime: slotToTime(prev + 1),
          staffRequired,
        };
        if (parsed.comboId) {
          entry.roleComboId = parsed.comboId;
        } else {
          entry.roleId = parsed.roleId;
        }
        entries.push(entry);
        if (i < sorted.length) {
          runStart = sorted[i];
          prev = sorted[i];
        }
      }
    }
  }
  return entries;
}

function countTotalEntries(selections: SlotSelections): number {
  return slotsToEntries(selections, {}).length;
}

interface ShiftTemplateState {
  template: ScheduleTemplate | null;
  selections: SlotSelections;
  staffRequiredMap: Record<string, number>;
  selectedDay: number; // 0=Sun, 1=Mon, ..., 6=Sat
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  isDirty: boolean;

  fetchTemplate: (siteId: number) => Promise<void>;
  toggleSlot: (roleId: number, dayOfWeek: number, slotIndex: number) => void;
  setSlotRange: (roleId: number, dayOfWeek: number, startSlot: number, endSlot: number, selected: boolean) => void;
  toggleSlotByKey: (key: string, slotIndex: number) => void;
  setSlotRangeByKey: (key: string, startSlot: number, endSlot: number, selected: boolean) => void;
  setSelectedDay: (day: number) => void;
  setStaffRequired: (key: string, count: number) => void;
  saveTemplate: (siteId: number) => Promise<void>;
  generateShifts: (startDate: string, endDate: string) => Promise<GenerateShiftsResponse>;
  getEntryCount: () => number;
  copyDayToAll: (sourceDay: number) => void;
  clearError: () => void;
}

export const useShiftTemplateStore = create<ShiftTemplateState>((set, get) => ({
  template: null,
  selections: {},
  staffRequiredMap: {},
  selectedDay: 1, // Default to Monday
  isLoading: false,
  isSaving: false,
  error: null,
  isDirty: false,

  fetchTemplate: async (siteId: number) => {
    set({ isLoading: true, error: null });
    try {
      const template = await shiftTemplateApi.getForSite(siteId);
      const { selections, staffRequiredMap } = entriesToSlots(template.entries);
      set({ template, selections, staffRequiredMap, isLoading: false, isDirty: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load template';
      set({ error: message, isLoading: false });
    }
  },

  toggleSlot: (roleId: number, dayOfWeek: number, slotIndex: number) => {
    set((state) => {
      const key = makeKey(roleId, dayOfWeek);
      const newSelections = { ...state.selections };
      const slots = new Set(newSelections[key] || []);
      if (slots.has(slotIndex)) {
        slots.delete(slotIndex);
      } else {
        slots.add(slotIndex);
      }
      newSelections[key] = slots;
      return { selections: newSelections, isDirty: true };
    });
  },

  setSlotRange: (roleId: number, dayOfWeek: number, startSlot: number, endSlot: number, selected: boolean) => {
    set((state) => {
      const key = makeKey(roleId, dayOfWeek);
      const newSelections = { ...state.selections };
      const slots = new Set(newSelections[key] || []);
      const lo = Math.min(startSlot, endSlot);
      const hi = Math.max(startSlot, endSlot);
      for (let i = lo; i <= hi; i++) {
        if (selected) {
          slots.add(i);
        } else {
          slots.delete(i);
        }
      }
      newSelections[key] = slots;
      return { selections: newSelections, isDirty: true };
    });
  },

  toggleSlotByKey: (key: string, slotIndex: number) => {
    set((state) => {
      const newSelections = { ...state.selections };
      const slots = new Set(newSelections[key] || []);
      if (slots.has(slotIndex)) {
        slots.delete(slotIndex);
      } else {
        slots.add(slotIndex);
      }
      newSelections[key] = slots;
      return { selections: newSelections, isDirty: true };
    });
  },

  setSlotRangeByKey: (key: string, startSlot: number, endSlot: number, selected: boolean) => {
    set((state) => {
      const newSelections = { ...state.selections };
      const slots = new Set(newSelections[key] || []);
      const lo = Math.min(startSlot, endSlot);
      const hi = Math.max(startSlot, endSlot);
      for (let i = lo; i <= hi; i++) {
        if (selected) {
          slots.add(i);
        } else {
          slots.delete(i);
        }
      }
      newSelections[key] = slots;
      return { selections: newSelections, isDirty: true };
    });
  },

  setSelectedDay: (day: number) => set({ selectedDay: day }),

  setStaffRequired: (key: string, count: number) => {
    set((state) => ({
      staffRequiredMap: { ...state.staffRequiredMap, [key]: count },
      isDirty: true,
    }));
  },

  saveTemplate: async (siteId: number) => {
    const { template, selections, staffRequiredMap } = get();
    set({ isSaving: true, error: null });
    try {
      const entries = slotsToEntries(selections, staffRequiredMap);
      const saved = await shiftTemplateApi.save({
        siteId,
        name: template?.name,
        entries,
      });
      set({ template: saved, isSaving: false, isDirty: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save template';
      set({ error: message, isSaving: false });
      throw err;
    }
  },

  generateShifts: async (startDate: string, endDate: string) => {
    const { template } = get();
    if (!template) throw new Error('No template loaded');
    const response = await shiftTemplateApi.generate(template.id, { startDate, endDate });
    return response;
  },

  getEntryCount: () => {
    return countTotalEntries(get().selections);
  },

  copyDayToAll: (sourceDay: number) => {
    set((state) => {
      const newSelections: SlotSelections = { ...state.selections };
      // Find all roleIds that have entries on sourceDay
      const sourceKeys = Object.keys(state.selections).filter(
        (key) => key.endsWith(`-${sourceDay}`) && state.selections[key].size > 0
      );
      // Clear all days first, then copy source to all 7 days
      for (const key of Object.keys(newSelections)) {
        const day = Number(key.split('-')[1]);
        if (day !== sourceDay) {
          newSelections[key] = new Set();
        }
      }
      for (const srcKey of sourceKeys) {
        const roleId = srcKey.split('-')[0];
        const srcSlots = state.selections[srcKey];
        for (let day = 0; day <= 6; day++) {
          newSelections[`${roleId}-${day}`] = new Set(srcSlots);
        }
      }
      return { selections: newSelections, isDirty: true };
    });
  },

  clearError: () => set({ error: null }),
}));

export { GRID_START_HOUR, GRID_END_HOUR, TOTAL_HOURS, TOTAL_SLOTS };
