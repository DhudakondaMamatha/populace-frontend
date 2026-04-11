import { ScheduleFilters } from '../../../models/schedule.types';
import { Site } from '../../../models/site.types';
import { Role } from '../../../models/role.types';
import { FilterBar } from '../../../components/filters/FilterBar';
import { FilterSelect, FilterOption } from '../../../components/filters/FilterSelect';
import { FilterInput } from '../../../components/filters/FilterInput';
import { ClearFiltersButton } from '../../../components/filters/ClearFiltersButton';

interface ScheduleFilterBarProps {
  filters: ScheduleFilters;
  sites: Site[];
  roles: Role[];
  onFilterChange: (filters: Partial<ScheduleFilters>) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export function ScheduleFilterBar({
  filters,
  sites,
  roles,
  onFilterChange,
  onClearFilters,
  hasActiveFilters,
}: ScheduleFilterBarProps) {
  const siteOptions: FilterOption[] = sites.map((site) => ({
    value: String(site.id),
    label: site.name,
  }));

  const roleOptions: FilterOption[] = roles.map((role) => ({
    value: String(role.id),
    label: role.name,
  }));

  return (
    <FilterBar>
      <FilterSelect
        label="Site"
        value={filters.siteId}
        options={siteOptions}
        onChange={(value) => onFilterChange({ siteId: value })}
        placeholder="All Sites"
      />
      <FilterInput
        label="Resource Name"
        value={filters.resourceName}
        onChange={(value) => onFilterChange({ resourceName: value })}
        placeholder="Search by name..."
      />
      <FilterSelect
        label="Role"
        value={filters.roleId}
        options={roleOptions}
        onChange={(value) => onFilterChange({ roleId: value })}
        placeholder="All Roles"
      />
      <ClearFiltersButton onClick={onClearFilters} disabled={!hasActiveFilters} />
    </FilterBar>
  );
}
