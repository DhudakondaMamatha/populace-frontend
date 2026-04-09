import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useShiftTemplateStore, GRID_START_HOUR, TOTAL_HOURS, slotToTime } from '../../../stores/shiftTemplate.store';
import { useSitesStore, useRolesStore, useRoleComboStore } from '../../../stores';
import { Role } from '../../../models/role.types';
import { RoleCombo } from '../../../models/roleCombo.types';
import { GenerateShiftsModal } from './GenerateShiftsModal';
import styles from './ShiftTemplateGrid.module.css';

const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon–Sun
const DAY_NAMES: Record<number, string> = {
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
};
const HOURS = Array.from({ length: TOTAL_HOURS }, (_, i) => GRID_START_HOUR + i);

function formatHourLabel(hour: number): string {
  if (hour === 0) return '12AM';
  if (hour === 12) return '12PM';
  if (hour > 12) return `${hour - 12}PM`;
  return `${hour}AM`;
}

interface ShiftTemplateGridProps {
  onEntryCountChange?: (count: number) => void;
}

export function ShiftTemplateGrid({ onEntryCountChange }: ShiftTemplateGridProps) {
  const { sites, fetchSites } = useSitesStore();
  const { roles, fetchRoles } = useRolesStore();
  const { combos, fetchCombos } = useRoleComboStore();
  const {
    template,
    selections,
    isLoading,
    isSaving,
    error,
    isDirty,
    fetchTemplate,
    toggleSlot,
    setSlotRange,
    toggleSlotByKey,
    setSlotRangeByKey,
    saveTemplate,
    getEntryCount,
    copyDayToAll,
    clearError,
  } = useShiftTemplateStore();

  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [collapsedDays, setCollapsedDays] = useState<Set<number>>(new Set());
  const [filterDay, setFilterDay] = useState<number | null>(null);
  const [filterRoleId, setFilterRoleId] = useState<number | null>(null);

  // Drag state — includes day to scope dragging to one day
  const dragRef = useRef<{
    roleId: number;
    day: number;
    startSlot: number;
    selecting: boolean;
    key?: string; // generic key for combo support
  } | null>(null);
  const [, setDragCurrentSlot] = useState<number | null>(null);

  // Auto-save debounce
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetchSites({ status: 'active' });
    fetchRoles({ status: 'active' });
    fetchCombos();
  }, [fetchSites, fetchRoles, fetchCombos]);

  useEffect(() => {
    if (sites.length > 0 && selectedSiteId === null) {
      setSelectedSiteId(sites[0].id);
    }
  }, [sites, selectedSiteId]);

  useEffect(() => {
    if (selectedSiteId !== null) {
      fetchTemplate(selectedSiteId);
    }
  }, [selectedSiteId, fetchTemplate]);

  useEffect(() => {
    if (onEntryCountChange) {
      onEntryCountChange(getEntryCount());
    }
  }, [selections, onEntryCountChange, getEntryCount]);

  useEffect(() => {
    if (isDirty && selectedSiteId !== null) {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        saveTemplate(selectedSiteId).catch(() => {});
      }, 1000);
    }
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [isDirty, selections, selectedSiteId, saveTemplate]);

  const activeRoles = useMemo(() => roles.filter((r) => r.active), [roles]);
  const activeCombos = useMemo(() => combos.filter((c) => c.active), [combos]);

  const visibleRoles = useMemo(
    () => filterRoleId !== null ? activeRoles.filter((r) => r.id === filterRoleId) : activeRoles,
    [activeRoles, filterRoleId]
  );

  // First day (in DAY_ORDER) that has any entries
  const firstDayWithEntries = useMemo(() => {
    for (const day of DAY_ORDER) {
      for (const [key, slots] of Object.entries(selections)) {
        if (key.endsWith(`-${day}`) && slots.size > 0) return day;
      }
    }
    return null;
  }, [selections]);

  // Hours per role per day
  const getDayRoleHours = useCallback(
    (roleId: number, day: number) => {
      const key = `${roleId}-${day}`;
      const slots = selections[key];
      if (!slots) return 0;
      return slots.size * 0.5;
    },
    [selections]
  );

  // Hours per combo per day
  const getDayComboHours = useCallback(
    (comboId: number, day: number) => {
      const key = `c${comboId}-${day}`;
      const slots = selections[key];
      if (!slots) return 0;
      return slots.size * 0.5;
    },
    [selections]
  );

  // Total hours for a day across all roles and combos
  const getDayTotalHours = useCallback(
    (day: number) => {
      const roleHours = visibleRoles.reduce((sum, r) => sum + getDayRoleHours(r.id, day), 0);
      const comboHours = activeCombos.reduce((sum, c) => sum + getDayComboHours(c.id, day), 0);
      return roleHours + comboHours;
    },
    [visibleRoles, activeCombos, getDayRoleHours, getDayComboHours]
  );

  const visibleDays = useMemo(
    () => filterDay !== null ? DAY_ORDER.filter((d) => d === filterDay) : DAY_ORDER,
    [filterDay]
  );

  // Total across visible days
  const visibleTotalHours = useMemo(
    () => visibleDays.reduce((sum, day) => sum + getDayTotalHours(day), 0),
    [visibleDays, getDayTotalHours]
  );

  const isSlotSelected = useCallback(
    (roleId: number, day: number, slotIndex: number) => {
      const key = `${roleId}-${day}`;
      return selections[key]?.has(slotIndex) ?? false;
    },
    [selections]
  );

  const isComboSlotSelected = useCallback(
    (comboId: number, day: number, slotIndex: number) => {
      const key = `c${comboId}-${day}`;
      return selections[key]?.has(slotIndex) ?? false;
    },
    [selections]
  );

  // Drag handlers
  const handleMouseDown = useCallback(
    (roleId: number, day: number, slotIndex: number) => {
      const selected = isSlotSelected(roleId, day, slotIndex);
      dragRef.current = { roleId, day, startSlot: slotIndex, selecting: !selected };
      setDragCurrentSlot(slotIndex);
      toggleSlot(roleId, day, slotIndex);
    },
    [isSlotSelected, toggleSlot]
  );

  const handleMouseEnter = useCallback(
    (roleId: number, day: number, slotIndex: number) => {
      if (!dragRef.current || dragRef.current.roleId !== roleId || dragRef.current.day !== day) return;
      setDragCurrentSlot(slotIndex);
      setSlotRange(roleId, day, dragRef.current.startSlot, slotIndex, dragRef.current.selecting);
    },
    [setSlotRange]
  );

  // Combo drag handlers
  const handleComboMouseDown = useCallback(
    (comboId: number, day: number, slotIndex: number) => {
      const key = `c${comboId}-${day}`;
      const selected = isComboSlotSelected(comboId, day, slotIndex);
      dragRef.current = { roleId: -comboId, day, startSlot: slotIndex, selecting: !selected, key };
      setDragCurrentSlot(slotIndex);
      toggleSlotByKey(key, slotIndex);
    },
    [isComboSlotSelected, toggleSlotByKey]
  );

  const handleComboMouseEnter = useCallback(
    (comboId: number, day: number, slotIndex: number) => {
      const key = `c${comboId}-${day}`;
      if (!dragRef.current || dragRef.current.key !== key) return;
      setDragCurrentSlot(slotIndex);
      setSlotRangeByKey(key, dragRef.current.startSlot, slotIndex, dragRef.current.selecting);
    },
    [setSlotRangeByKey]
  );

  const handleMouseUp = useCallback(() => {
    dragRef.current = null;
    setDragCurrentSlot(null);
  }, []);

  useEffect(() => {
    window.addEventListener('mouseup', handleMouseUp);
    return () => window.removeEventListener('mouseup', handleMouseUp);
  }, [handleMouseUp]);

  const handleSiteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSiteId(Number(e.target.value));
  };

  const handleSave = async () => {
    if (selectedSiteId === null) return;
    try {
      await saveTemplate(selectedSiteId);
    } catch {
      // error handled in store
    }
  };

  const toggleCollapse = (day: number) => {
    setCollapsedDays((prev) => {
      const next = new Set(prev);
      if (next.has(day)) {
        next.delete(day);
      } else {
        next.add(day);
      }
      return next;
    });
  };

  if (isLoading && !template) {
    return <div className={styles.loadingState}>Loading template...</div>;
  }

  if (error && !template) {
    return (
      <div className={styles.errorState}>
        {error}
        <button className={styles.btnSecondary} onClick={clearError}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Toolbar: Site selector + Day filter */}
      <div className={styles.toolbar}>
        <select
          className={styles.siteSelect}
          value={selectedSiteId ?? ''}
          onChange={handleSiteChange}
        >
          {sites.filter((s) => s.active).map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>
        <select
          className={styles.siteSelect}
          value={filterDay ?? ''}
          onChange={(e) => setFilterDay(e.target.value === '' ? null : Number(e.target.value))}
        >
          <option value="">All Days</option>
          {DAY_ORDER.map((day) => (
            <option key={day} value={day}>{DAY_NAMES[day]}</option>
          ))}
        </select>
        <select
          className={styles.siteSelect}
          value={filterRoleId ?? ''}
          onChange={(e) => setFilterRoleId(e.target.value === '' ? null : Number(e.target.value))}
        >
          <option value="">All Roles</option>
          {activeRoles.map((role) => (
            <option key={role.id} value={role.id}>{role.name}</option>
          ))}
        </select>
        <button
          className={styles.btnSecondary}
          disabled={firstDayWithEntries === null}
          onClick={() => firstDayWithEntries !== null && copyDayToAll(firstDayWithEntries)}
          title={firstDayWithEntries !== null ? `Copy ${DAY_NAMES[firstDayWithEntries]}'s schedule to all days` : 'No entries to copy'}
        >
          Copy to All Days
        </button>
      </div>

      {visibleRoles.length === 0 && activeCombos.length === 0 ? (
        <div className={styles.emptyState}>
          <span>No active roles or combos found.</span>
          <span>Please create roles first.</span>
        </div>
      ) : (
        visibleDays.map((day) => {
          const dayHours = getDayTotalHours(day);
          const isCollapsed = collapsedDays.has(day);

          return (
            <div key={day} className={styles.daySection}>
              <button
                className={styles.daySectionHeader}
                onClick={() => toggleCollapse(day)}
              >
                <span className={styles.daySectionChevron}>
                  {isCollapsed ? '▸' : '▾'}
                </span>
                <span className={styles.daySectionName}>{DAY_NAMES[day]}</span>
                {dayHours > 0 && (
                  <span className={styles.daySectionBadge}>{dayHours}h</span>
                )}
              </button>

              {!isCollapsed && (
                <div className={styles.gridWrapper}>
                  <div className={styles.grid}>
                    {/* Header row */}
                    <div className={`${styles.headerCell} ${styles.headerLabel}`}>Role</div>
                    {HOURS.map((hour) => (
                      <div key={hour} className={`${styles.headerCell} ${styles.hourHeader}`}>
                        {formatHourLabel(hour)}
                      </div>
                    ))}
                    <div className={`${styles.headerCell} ${styles.headerTotal}`}>Hours</div>

                    {/* Role rows */}
                    {visibleRoles.map((role: Role) => (
                      <RoleRow
                        key={role.id}
                        role={role}
                        day={day}
                        roleHours={getDayRoleHours(role.id, day)}
                        isSlotSelected={isSlotSelected}
                        onMouseDown={handleMouseDown}
                        onMouseEnter={handleMouseEnter}
                      />
                    ))}

                    {/* Combo rows */}
                    {activeCombos.map((combo: RoleCombo) => (
                      <ComboRow
                        key={`combo-${combo.id}`}
                        combo={combo}
                        day={day}
                        comboHours={getDayComboHours(combo.id, day)}
                        isSlotSelected={isComboSlotSelected}
                        onMouseDown={handleComboMouseDown}
                        onMouseEnter={handleComboMouseEnter}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Summary & Actions */}
      <div className={styles.summary}>
        <div className={styles.summaryLeft}>
          <span>{visibleRoles.length} roles{activeCombos.length > 0 ? `, ${activeCombos.length} combos` : ''}</span>
          <span>{visibleTotalHours} total hours ({filterDay !== null ? DAY_NAMES[filterDay] : 'week'})</span>
          <span>{getEntryCount()} shift blocks</span>
        </div>
        <div className={styles.actions}>
          <button
            className={styles.btnSecondary}
            onClick={handleSave}
            disabled={isSaving || !isDirty}
          >
            {isSaving ? 'Saving...' : 'Save Template'}
          </button>
          <button
            className={styles.btnPrimary}
            onClick={() => setShowGenerateModal(true)}
            disabled={getEntryCount() === 0 || !template}
          >
            Generate Shifts
          </button>
        </div>
      </div>

      {showGenerateModal && (
        <GenerateShiftsModal onClose={() => setShowGenerateModal(false)} />
      )}
    </div>
  );
}

interface RoleRowProps {
  role: Role;
  day: number;
  roleHours: number;
  isSlotSelected: (roleId: number, day: number, slotIndex: number) => boolean;
  onMouseDown: (roleId: number, day: number, slotIndex: number) => void;
  onMouseEnter: (roleId: number, day: number, slotIndex: number) => void;
}

function RoleRow({ role, day, roleHours, isSlotSelected, onMouseDown, onMouseEnter }: RoleRowProps) {
  const roleColor = role.color || '#6b7280';

  return (
    <>
      <div className={styles.roleLabel}>
        <span className={styles.roleColorDot} style={{ backgroundColor: roleColor }} />
        {role.name}
      </div>
      {HOURS.map((_, hourIndex) => (
        <HourCell
          key={hourIndex}
          roleId={role.id}
          day={day}
          hourIndex={hourIndex}
          roleColor={roleColor}
          isSlotSelected={isSlotSelected}
          onMouseDown={onMouseDown}
          onMouseEnter={onMouseEnter}
        />
      ))}
      <div className={styles.totalCell}>
        {roleHours > 0 ? `${roleHours}h` : '-'}
      </div>
    </>
  );
}

interface ComboRowProps {
  combo: RoleCombo;
  day: number;
  comboHours: number;
  isSlotSelected: (comboId: number, day: number, slotIndex: number) => boolean;
  onMouseDown: (comboId: number, day: number, slotIndex: number) => void;
  onMouseEnter: (comboId: number, day: number, slotIndex: number) => void;
}

function ComboRow({ combo, day, comboHours, isSlotSelected, onMouseDown, onMouseEnter }: ComboRowProps) {
  const comboColor = combo.color || '#8B5CF6';

  return (
    <>
      <div className={styles.roleLabel}>
        <span className={styles.roleColorDot} style={{ backgroundColor: comboColor }} />
        {combo.name}
      </div>
      {HOURS.map((_, hourIndex) => (
        <ComboHourCell
          key={hourIndex}
          comboId={combo.id}
          day={day}
          hourIndex={hourIndex}
          comboColor={comboColor}
          isSlotSelected={isSlotSelected}
          onMouseDown={onMouseDown}
          onMouseEnter={onMouseEnter}
        />
      ))}
      <div className={styles.totalCell}>
        {comboHours > 0 ? `${comboHours}h` : '-'}
      </div>
    </>
  );
}

interface ComboHourCellProps {
  comboId: number;
  day: number;
  hourIndex: number;
  comboColor: string;
  isSlotSelected: (comboId: number, day: number, slotIndex: number) => boolean;
  onMouseDown: (comboId: number, day: number, slotIndex: number) => void;
  onMouseEnter: (comboId: number, day: number, slotIndex: number) => void;
}

function ComboHourCell({ comboId, day, hourIndex, comboColor, isSlotSelected, onMouseDown, onMouseEnter }: ComboHourCellProps) {
  const firstHalfSlot = hourIndex * 2;
  const secondHalfSlot = hourIndex * 2 + 1;
  const firstHalfSelected = isSlotSelected(comboId, day, firstHalfSlot);
  const secondHalfSelected = isSlotSelected(comboId, day, secondHalfSlot);

  const background = getCellBackground(firstHalfSelected, secondHalfSelected, comboColor);
  const tooltip = `${slotToTime(firstHalfSlot)} - ${slotToTime(secondHalfSlot + 1)}`;

  function getClickedSlot(event: React.MouseEvent<HTMLDivElement>): number {
    const rect = event.currentTarget.getBoundingClientRect();
    const clickedLeftHalf = event.clientX < rect.left + rect.width / 2;
    return clickedLeftHalf ? firstHalfSlot : secondHalfSlot;
  }

  return (
    <div
      className={styles.hourCell}
      style={{ background }}
      title={tooltip}
      onMouseDown={(e) => {
        e.preventDefault();
        onMouseDown(comboId, day, getClickedSlot(e));
      }}
      onMouseEnter={(e) => onMouseEnter(comboId, day, getClickedSlot(e))}
    />
  );
}

interface HourCellProps {
  roleId: number;
  day: number;
  hourIndex: number;
  roleColor: string;
  isSlotSelected: (roleId: number, day: number, slotIndex: number) => boolean;
  onMouseDown: (roleId: number, day: number, slotIndex: number) => void;
  onMouseEnter: (roleId: number, day: number, slotIndex: number) => void;
}

function HourCell({ roleId, day, hourIndex, roleColor, isSlotSelected, onMouseDown, onMouseEnter }: HourCellProps) {
  const firstHalfSlot = hourIndex * 2;
  const secondHalfSlot = hourIndex * 2 + 1;
  const firstHalfSelected = isSlotSelected(roleId, day, firstHalfSlot);
  const secondHalfSelected = isSlotSelected(roleId, day, secondHalfSlot);

  const background = getCellBackground(firstHalfSelected, secondHalfSelected, roleColor);
  const tooltip = `${slotToTime(firstHalfSlot)} - ${slotToTime(secondHalfSlot + 1)}`;

  function getClickedSlot(event: React.MouseEvent<HTMLDivElement>): number {
    const rect = event.currentTarget.getBoundingClientRect();
    const clickedLeftHalf = event.clientX < rect.left + rect.width / 2;
    return clickedLeftHalf ? firstHalfSlot : secondHalfSlot;
  }

  return (
    <div
      className={styles.hourCell}
      style={{ background }}
      title={tooltip}
      onMouseDown={(e) => {
        e.preventDefault();
        onMouseDown(roleId, day, getClickedSlot(e));
      }}
      onMouseEnter={(e) => onMouseEnter(roleId, day, getClickedSlot(e))}
    />
  );
}

function getCellBackground(firstHalf: boolean, secondHalf: boolean, color: string): string {
  if (firstHalf && secondHalf) return color;
  if (firstHalf) return `linear-gradient(to right, ${color} 50%, #f9fafb 50%)`;
  if (secondHalf) return `linear-gradient(to right, #f9fafb 50%, ${color} 50%)`;
  return '#f9fafb';
}
