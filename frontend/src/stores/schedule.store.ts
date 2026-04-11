import { create } from 'zustand';
import { apiClient } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import {
  ViewMode,
  StaffSchedule,
  DateRange,
  WeeklySummary,
  ScheduleFilters,
} from '../models/schedule.types';
import { format, startOfWeek, endOfWeek, addDays } from 'date-fns';

interface ScheduleState {
  viewMode: ViewMode;
  selectedDate: string;
  dateRange: DateRange;
  staffSchedules: StaffSchedule[];
  loading: boolean;
  error: string | null;
  filters: ScheduleFilters;

  setViewMode: (mode: ViewMode) => void;
  setSelectedDate: (date: string) => void;
  navigateDate: (direction: 'prev' | 'next') => void;
  fetchScheduleData: () => Promise<void>;
  fetchStaffWeeklySummary: (staffId: number) => Promise<WeeklySummary>;
  setFilters: (filters: Partial<ScheduleFilters>) => void;
  clearFilters: () => void;
  clearError: () => void;
}

const DEFAULT_FILTERS: ScheduleFilters = {
  siteId: '',
  roleId: '',
  resourceName: '',
};

function getDateRange(date: string, viewMode: ViewMode): DateRange {
  const dateObj = new Date(date);

  if (viewMode === 'day') {
    return { start: date, end: date };
  }

  if (viewMode === 'week') {
    const weekStart = startOfWeek(dateObj, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(dateObj, { weekStartsOn: 1 });
    return {
      start: format(weekStart, 'yyyy-MM-dd'),
      end: format(weekEnd, 'yyyy-MM-dd'),
    };
  }

  // Month view: first and last day of month
  const monthStart = new Date(dateObj.getFullYear(), dateObj.getMonth(), 1);
  const monthEnd = new Date(dateObj.getFullYear(), dateObj.getMonth() + 1, 0);
  return {
    start: format(monthStart, 'yyyy-MM-dd'),
    end: format(monthEnd, 'yyyy-MM-dd'),
  };
}

const today = format(new Date(), 'yyyy-MM-dd');

export const useScheduleStore = create<ScheduleState>((set, get) => ({
  viewMode: 'week',
  selectedDate: today,
  dateRange: getDateRange(today, 'week'),
  staffSchedules: [],
  loading: false,
  error: null,
  filters: DEFAULT_FILTERS,

  setViewMode: (mode: ViewMode) => {
    const { selectedDate } = get();
    set({
      viewMode: mode,
      dateRange: getDateRange(selectedDate, mode),
    });
  },

  setSelectedDate: (date: string) => {
    const { viewMode } = get();
    set({
      selectedDate: date,
      dateRange: getDateRange(date, viewMode),
    });
  },

  navigateDate: (direction: 'prev' | 'next') => {
    const { selectedDate, viewMode } = get();
    const current = new Date(selectedDate);
    const delta = direction === 'next' ? 1 : -1;

    let newDate: Date;
    if (viewMode === 'day') {
      newDate = addDays(current, delta);
    } else if (viewMode === 'week') {
      newDate = addDays(current, delta * 7);
    } else {
      newDate = new Date(current.getFullYear(), current.getMonth() + delta, 1);
    }

    const newDateStr = format(newDate, 'yyyy-MM-dd');
    set({
      selectedDate: newDateStr,
      dateRange: getDateRange(newDateStr, viewMode),
    });
  },

  fetchScheduleData: async () => {
    const { dateRange, filters } = get();
    set({ loading: true, error: null });

    try {
      const params = new URLSearchParams({
        startDate: dateRange.start,
        endDate: dateRange.end,
      });

      if (filters.siteId) {
        params.append('siteId', filters.siteId);
      }
      if (filters.roleId) {
        params.append('roleId', filters.roleId);
      }
      if (filters.resourceName) {
        params.append('resourceName', filters.resourceName);
      }

      const response = await apiClient.get<StaffSchedule[]>(
        `${ENDPOINTS.SCHEDULE.BASE}?${params}`
      );

      set({ staffSchedules: response.data, loading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load schedule';
      set({ error: message, loading: false });
    }
  },

  fetchStaffWeeklySummary: async (staffId: number) => {
    const { dateRange } = get();
    const params = new URLSearchParams({
      startDate: dateRange.start,
      endDate: dateRange.end,
    });

    const response = await apiClient.get<WeeklySummary>(
      `${ENDPOINTS.STAFF.WEEKLY_SUMMARY(staffId)}?${params}`
    );
    return response.data;
  },

  setFilters: (newFilters: Partial<ScheduleFilters>) => {
    const { filters } = get();
    set({ filters: { ...filters, ...newFilters } });
  },

  clearFilters: () => {
    set({ filters: DEFAULT_FILTERS });
  },

  clearError: () => set({ error: null }),
}));
