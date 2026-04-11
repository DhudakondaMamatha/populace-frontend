import { useState, useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import {
  Staff,
  UnifiedStaffCreateRequest,
  StaffUpdateRequest,
  SkillLevel,
  RoleAssignment,
} from '../../models/staff.types';
import { useRolesStore, useSitesStore } from '../../stores';
import { staffApi } from '../../api/staff.api';
import { getFieldLabel } from '../../config/staffFieldConfig';
import styles from './StaffFormModal.module.css';

const EMPLOYMENT_TYPES: { value: string; label: string }[] = [
  { value: 'permanent', label: 'Permanent' },
  { value: 'contract', label: 'Contract' },
];

const COMPENSATION_TYPES: { value: 'hourly' | 'monthly'; label: string }[] = [
  { value: 'hourly', label: 'Hourly' },
  { value: 'monthly', label: 'Monthly' },
];

const SKILL_LEVELS: { value: SkillLevel; label: string }[] = [
  { value: 'L1', label: 'L1 - Entry' },
  { value: 'L2', label: 'L2 - Competent' },
  { value: 'L3', label: 'L3 - Expert' },
];

const PHONE_PATTERN = /^\+?[\d\s\-()]{7,20}$/;

/** Derive label and required marker from the shared staff field config. */
function fieldLabel(apiField: string): string {
  return getFieldLabel(apiField);
}


interface StaffFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: UnifiedStaffCreateRequest | StaffUpdateRequest) => Promise<void>;
  staff?: Staff | null;
  isLoading?: boolean;
}

export function StaffFormModal({
  isOpen,
  onClose,
  onSave,
  staff,
  isLoading = false,
}: StaffFormModalProps) {
  const { roles, fetchRoles } = useRolesStore();
  const { sites, fetchSites } = useSitesStore();

  // Core identity fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [employeeCode, setEmployeeCode] = useState('');
  const [employmentType, setEmploymentType] = useState('permanent');

  // Multi-select assignments
  const [roleAssignments, setRoleAssignments] = useState<Map<number, SkillLevel | undefined>>(new Map());
  const [primaryRoleIds, setPrimaryRoleIds] = useState<Set<number>>(new Set());
  const [selectedSiteIds, setSelectedSiteIds] = useState<number[]>([]);

  // Compensation fields
  const [compensationType, setCompensationType] = useState<'hourly' | 'monthly' | ''>('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [monthlySalary, setMonthlySalary] = useState('');

  // Work rule parameters — pre-filled with visible defaults for new staff
  const [minHoursPerDay, setMinHoursPerDay] = useState('');
  const [maxHoursPerDay, setMaxHoursPerDay] = useState('');
  const [minHoursPerMonth, setMinHoursPerMonth] = useState('');
  const [maxHoursPerMonth, setMaxHoursPerMonth] = useState('');
  const [minDaysOffPerWeek, setMinDaysOffPerWeek] = useState('');
  const [maxSitesPerDay, setMaxSitesPerDay] = useState('');

  // Mandatory leave enforcement
  const [mustGoOnLeaveAfterDays, setMustGoOnLeaveAfterDays] = useState('');
  const [accruesOneDayLeaveAfterDays, setAccruesOneDayLeaveAfterDays] = useState('');

  // Weekly hours
  const [minHoursPerWeek, setMinHoursPerWeek] = useState('');
  const [maxHoursPerWeek, setMaxHoursPerWeek] = useState('');

  // UI state
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    compensation: false,
    workRules: true,
  });

  const isEditMode = !!staff;
  const title = isEditMode ? 'Edit Staff Member' : 'Add Staff Member';

  useEffect(() => {
    if (isOpen) {
      fetchRoles({ status: 'active' });
      fetchSites({ status: 'active' });
    }
  }, [isOpen, fetchRoles, fetchSites]);

  useEffect(() => {
    if (staff) {
      setFirstName(staff.firstName);
      setLastName(staff.lastName);
      setEmail(staff.email || '');
      setPhone(staff.phone || '');
      setEmployeeCode(staff.employeeCode || '');
      setEmploymentType(staff.employmentType?.toLowerCase() || 'permanent');

      // Set role assignments from staff (roles contain id, name, skillLevel, primary)
      const newRoleAssignments = new Map<number, SkillLevel | undefined>();
      const newPrimaryRoleIds = new Set<number>();
      staff.roles.forEach(r => {
        newRoleAssignments.set(r.id, r.skillLevel || undefined);
        if (r.primary) {
          newPrimaryRoleIds.add(r.id);
        }
      });
      setRoleAssignments(newRoleAssignments);
      setPrimaryRoleIds(newPrimaryRoleIds);

      // Set site IDs directly from staff (sites contain id + name)
      const siteIds = staff.sites.map(s => s.id);
      setSelectedSiteIds(siteIds);

      // Pre-populate work rule fields from existing staff values
      setMinHoursPerDay(staff.minHoursPerDay != null ? String(staff.minHoursPerDay) : '');
      setMaxHoursPerDay(staff.maxHoursPerDay != null ? String(staff.maxHoursPerDay) : '');
      setMinHoursPerWeek(staff.minHoursPerWeek != null ? String(staff.minHoursPerWeek) : '');
      setMaxHoursPerWeek(staff.maxHoursPerWeek != null ? String(staff.maxHoursPerWeek) : '');
      setMinHoursPerMonth(staff.minHoursPerMonth != null ? String(staff.minHoursPerMonth) : '');
      setMaxHoursPerMonth(staff.maxHoursPerMonth != null ? String(staff.maxHoursPerMonth) : '');
      setMinDaysOffPerWeek(staff.minDaysOffPerWeek != null ? String(staff.minDaysOffPerWeek) : '');
      setMaxSitesPerDay(staff.maxSitesPerDay != null ? String(staff.maxSitesPerDay) : '');
      setMustGoOnLeaveAfterDays(staff.mustGoOnLeaveAfterDays != null ? String(staff.mustGoOnLeaveAfterDays) : '');
      setAccruesOneDayLeaveAfterDays(staff.accruesOneDayLeaveAfterDays != null ? String(staff.accruesOneDayLeaveAfterDays) : '');
      setExpandedSections({ compensation: false, workRules: false });
    } else {
      resetForm();
    }
    setError('');
    setFieldErrors({});
  }, [staff, isOpen, roles, sites]);

  function resetForm() {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setEmployeeCode('');
    setEmploymentType('permanent');
    setRoleAssignments(new Map());
    setPrimaryRoleIds(new Set());
    setSelectedSiteIds([]);
    setCompensationType('');
    setHourlyRate('');
    setMonthlySalary('');
    // Pre-fill work parameters with suggested visible defaults
    setMinHoursPerDay('4');
    setMaxHoursPerDay('12');
    setMinHoursPerMonth('80');
    setMaxHoursPerMonth('208');
    setMinDaysOffPerWeek('1');
    setMaxSitesPerDay('1');
    setMustGoOnLeaveAfterDays('');
    setAccruesOneDayLeaveAfterDays('');
    setMinHoursPerWeek('20');
    setMaxHoursPerWeek('48');
    setExpandedSections({ compensation: false, workRules: true });
  }

  function handleRoleToggle(roleId: number) {
    setRoleAssignments(prev => {
      const newMap = new Map(prev);
      if (newMap.has(roleId)) {
        newMap.delete(roleId);
        setPrimaryRoleIds(prev => {
          const next = new Set(prev);
          next.delete(roleId);
          return next;
        });
      } else {
        newMap.set(roleId, undefined);
      }
      return newMap;
    });
  }

  function handleRoleSkillLevelChange(roleId: number, level: SkillLevel | '') {
    setRoleAssignments(prev => {
      const newMap = new Map(prev);
      newMap.set(roleId, level === '' ? undefined : level);
      return newMap;
    });
  }

  function handleSiteToggle(siteId: number) {
    setSelectedSiteIds(prev =>
      prev.includes(siteId)
        ? prev.filter(id => id !== siteId)
        : [...prev, siteId]
    );
  }

  function toggleSection(section: 'compensation' | 'workRules') {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  }

  function validateForm(): boolean {
    const errors: Record<string, string> = {};

    if (!firstName.trim()) {
      errors.firstName = 'First name is required';
    }
    if (!lastName.trim()) {
      errors.lastName = 'Last name is required';
    }

    // Validate email format if provided
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Invalid email format';
    }

    // Validate phone format if provided
    if (phone.trim() && !PHONE_PATTERN.test(phone.trim())) {
      errors.phone = 'Invalid phone format';
    }

    // Validate compensation if type is selected
    if (compensationType) {
      if (compensationType === 'hourly') {
        if (!hourlyRate || parseFloat(hourlyRate) <= 0) {
          errors.hourlyRate = 'Hourly rate must be greater than zero';
        }
      } else if (compensationType === 'monthly') {
        if (!monthlySalary || parseFloat(monthlySalary) <= 0) {
          errors.monthlySalary = 'Monthly salary must be greater than zero';
        }
      }
    }

    // For new staff, all work parameter fields are required
    if (!isEditMode) {
      if (!minHoursPerDay) errors.minHoursPerDay = 'Required';
      if (!maxHoursPerDay) errors.maxHoursPerDay = 'Required';
      if (!minHoursPerWeek) errors.minHoursPerWeek = 'Required';
      if (!maxHoursPerWeek) errors.maxHoursPerWeek = 'Required';
      if (!minHoursPerMonth) errors.minHoursPerMonth = 'Required';
      if (!maxHoursPerMonth) errors.maxHoursPerMonth = 'Required';
      if (!minDaysOffPerWeek) errors.minDaysOffPerWeek = 'Required';
      if (!maxSitesPerDay) errors.maxSitesPerDay = 'Required';
    }
    // In edit mode, at least one of min/max daily hours must be set if either is provided
    // (range checks below apply regardless of mode)

    // Daily hours must be between 0 and 24
    const minDay = parseFloat(minHoursPerDay);
    const maxDay = parseFloat(maxHoursPerDay);
    if (minHoursPerDay && !isNaN(minDay)) {
      if (minDay < 0 || minDay > 24) {
        errors.minHoursPerDay = 'Must be between 0 and 24';
      }
    }
    if (maxHoursPerDay && !isNaN(maxDay)) {
      if (maxDay < 0 || maxDay > 24) {
        errors.maxHoursPerDay = 'Must be between 0 and 24';
      }
    }

    // Validate ranges
    if (minHoursPerDay && maxHoursPerDay && !isNaN(minDay) && !isNaN(maxDay) && minDay > maxDay) {
      errors.minHoursPerDay = 'Min cannot exceed max hours per day';
    }

    const minMonth = parseFloat(minHoursPerMonth);
    const maxMonth = parseFloat(maxHoursPerMonth);
    if (minHoursPerMonth && maxHoursPerMonth && !isNaN(minMonth) && !isNaN(maxMonth) && minMonth > maxMonth) {
      errors.minHoursPerMonth = 'Min cannot exceed max hours per month';
    }

    const daysOff = parseInt(minDaysOffPerWeek);
    if (minDaysOffPerWeek && !isNaN(daysOff) && (daysOff < 0 || daysOff > 7)) {
      errors.minDaysOffPerWeek = 'Must be between 0 and 7';
    }

    const sitesPerDay = parseInt(maxSitesPerDay);
    if (maxSitesPerDay && !isNaN(sitesPerDay) && sitesPerDay < 1) {
      errors.maxSitesPerDay = 'Must be at least 1';
    }

    // Validate weekly hours range
    const minWeek = parseFloat(minHoursPerWeek);
    const maxWeek = parseFloat(maxHoursPerWeek);
    if (minHoursPerWeek && maxHoursPerWeek && !isNaN(minWeek) && !isNaN(maxWeek) && minWeek > maxWeek) {
      errors.minHoursPerWeek = 'Min cannot exceed max hours per week';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setIsSaving(true);
    try {
      // Convert roleAssignments map to array
      const roleAssignmentsArray: RoleAssignment[] = Array.from(roleAssignments.entries()).map(
        ([roleId, skillLevel]) => ({
          roleId,
          skillLevel,
          isPrimary: primaryRoleIds.has(roleId),
        })
      );
      const selectedRoleIds = Array.from(roleAssignments.keys());

      if (isEditMode && staff) {
        // Update roles (with primary selections) and sites first
        const selectedPrimaryIds = Array.from(primaryRoleIds);
        await staffApi.assignRoles(staff.id, selectedRoleIds, selectedPrimaryIds);
        await staffApi.assignSites(staff.id, selectedSiteIds);

        // Update work parameters if any are provided
        const workParamsPayload: Record<string, number> = {};
        if (minHoursPerDay) workParamsPayload.minHoursPerDay = parseFloat(minHoursPerDay);
        if (maxHoursPerDay) workParamsPayload.maxHoursPerDay = parseFloat(maxHoursPerDay);
        if (minHoursPerWeek) workParamsPayload.minHoursPerWeek = parseFloat(minHoursPerWeek);
        if (maxHoursPerWeek) workParamsPayload.maxHoursPerWeek = parseFloat(maxHoursPerWeek);
        if (minHoursPerMonth) workParamsPayload.minHoursPerMonth = parseFloat(minHoursPerMonth);
        if (maxHoursPerMonth) workParamsPayload.maxHoursPerMonth = parseFloat(maxHoursPerMonth);
        if (minDaysOffPerWeek) workParamsPayload.minDaysOffPerWeek = parseInt(minDaysOffPerWeek);
        if (maxSitesPerDay) workParamsPayload.maxSitesPerDay = parseInt(maxSitesPerDay);
        if (mustGoOnLeaveAfterDays) workParamsPayload.mustGoOnLeaveAfterDays = parseInt(mustGoOnLeaveAfterDays);
        if (accruesOneDayLeaveAfterDays) workParamsPayload.accruesOneDayLeaveAfterDays = parseInt(accruesOneDayLeaveAfterDays);
        if (Object.keys(workParamsPayload).length > 0) {
          await staffApi.updateWorkParameters(staff.id, workParamsPayload);
        }

        // Update basic info last - this triggers the data refresh in parent
        await onSave({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim() || undefined,
          phone: phone.trim() || undefined,
          employeeCode: employeeCode.trim() || undefined,
          employmentType,
        });
      } else {
        // Create new staff with full provisioning using roleAssignments
        const request: UnifiedStaffCreateRequest = {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim() || undefined,
          phone: phone.trim() || undefined,
          employeeCode: employeeCode.trim() || undefined,
          employmentType,
          roleAssignments: roleAssignmentsArray.length > 0 ? roleAssignmentsArray : undefined,
          siteIds: selectedSiteIds.length > 0 ? selectedSiteIds : undefined,
        };

        // Add compensation if configured
        if (compensationType) {
          request.compensationType = compensationType;
          if (compensationType === 'hourly') {
            request.hourlyRate = parseFloat(hourlyRate) || undefined;
          } else {
            request.monthlySalary = parseFloat(monthlySalary) || undefined;
            // Optional hourly rate for estimation
            if (hourlyRate) {
              request.hourlyRate = parseFloat(hourlyRate) || undefined;
            }
          }
        }

        // All work parameters are required for new staff
        request.minHoursPerDay = parseFloat(minHoursPerDay);
        request.maxHoursPerDay = parseFloat(maxHoursPerDay);
        request.minHoursPerMonth = parseFloat(minHoursPerMonth);
        request.maxHoursPerMonth = parseFloat(maxHoursPerMonth);
        request.minDaysOffPerWeek = parseInt(minDaysOffPerWeek);
        request.maxSitesPerDay = parseInt(maxSitesPerDay);
        request.minHoursPerWeek = parseFloat(minHoursPerWeek);
        request.maxHoursPerWeek = parseFloat(maxHoursPerWeek);

        // Add mandatory leave enforcement parameters (optional)
        if (mustGoOnLeaveAfterDays) request.mustGoOnLeaveAfterDays = parseInt(mustGoOnLeaveAfterDays);
        if (accruesOneDayLeaveAfterDays) request.accruesOneDayLeaveAfterDays = parseInt(accruesOneDayLeaveAfterDays);

        await onSave(request);
      }
      onClose();
    } catch (err: unknown) {
      handleApiError(err);
    } finally {
      setIsSaving(false);
    }
  }

  function handleApiError(err: unknown) {
    if (err && typeof err === 'object' && 'response' in err) {
      const response = (err as { response?: { data?: { message?: string } } }).response;
      const message = response?.data?.message;
      if (message) {
        setError(message);
      } else {
        setError('Failed to save staff member');
      }
    } else {
      setError(err instanceof Error ? err.message : 'Failed to save staff member');
    }
  }

  const activeRoles = roles.filter(r => r.active);
  const activeSites = sites.filter(s => s.active);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="lg" closeOnOverlayClick={false}>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}

        {/* Core Identity Section */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Basic Information</h3>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="firstName" className={styles.label}>
                First Name <span className={styles.required}>*</span>
              </label>
              <input
                id="firstName"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className={`${styles.input} ${fieldErrors.firstName ? styles.inputError : ''}`}
                placeholder="Enter first name"
                autoFocus
              />
              {fieldErrors.firstName && <span className={styles.fieldError}>{fieldErrors.firstName}</span>}
            </div>
            <div className={styles.field}>
              <label htmlFor="lastName" className={styles.label}>
                Last Name <span className={styles.required}>*</span>
              </label>
              <input
                id="lastName"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className={`${styles.input} ${fieldErrors.lastName ? styles.inputError : ''}`}
                placeholder="Enter last name"
              />
              {fieldErrors.lastName && <span className={styles.fieldError}>{fieldErrors.lastName}</span>}
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${styles.input} ${fieldErrors.email ? styles.inputError : ''}`}
              placeholder="Enter email address"
            />
            {fieldErrors.email && <span className={styles.fieldError}>{fieldErrors.email}</span>}
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="phone" className={styles.label}>Phone</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`${styles.input} ${fieldErrors.phone ? styles.inputError : ''}`}
                placeholder="Enter phone number"
              />
              {fieldErrors.phone && <span className={styles.fieldError}>{fieldErrors.phone}</span>}
            </div>
            <div className={styles.field}>
              <label htmlFor="employeeCode" className={styles.label}>Employee Code</label>
              <input
                id="employeeCode"
                type="text"
                value={employeeCode}
                onChange={(e) => setEmployeeCode(e.target.value)}
                className={styles.input}
                placeholder="Enter employee code"
              />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="employmentType" className={styles.label}>Employment Type</label>
            <select
              id="employmentType"
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
              className={styles.select}
            >
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Assignments Section */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Assignments</h3>

          <div className={styles.field}>
            <label className={styles.label}>Assigned Roles</label>
            <p className={styles.helperText}>
              Select roles and set skill level for each. Mark roles as primary for allocation priority.
            </p>
            <div className={styles.roleAssignmentList}>
              {activeRoles.length === 0 ? (
                <span className={styles.emptyMessage}>No roles available</span>
              ) : (
                activeRoles.map((role) => {
                  const isSelected = roleAssignments.has(role.id);
                  const skillLevel = roleAssignments.get(role.id);
                  return (
                    <div key={role.id} className={styles.roleAssignmentRow}>
                      <label className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleRoleToggle(role.id)}
                          className={styles.checkbox}
                        />
                        <span>{role.name}</span>
                      </label>
                      {isSelected && (
                        <>
                          <label className={styles.primaryCheckbox}>
                            <input
                              type="checkbox"
                              checked={primaryRoleIds.has(role.id)}
                              onChange={() => {
                                setPrimaryRoleIds(prev => {
                                  const next = new Set(prev);
                                  if (next.has(role.id)) {
                                    next.delete(role.id);
                                  } else {
                                    next.add(role.id);
                                  }
                                  return next;
                                });
                              }}
                            />
                            <span>Primary</span>
                          </label>
                          <select
                            value={skillLevel || ''}
                            onChange={(e) => handleRoleSkillLevelChange(role.id, e.target.value as SkillLevel | '')}
                            className={styles.competenceSelect}
                          >
                            <option value="">-- Skill Level --</option>
                            {SKILL_LEVELS.map((level) => (
                              <option key={level.value} value={level.value}>{level.label}</option>
                            ))}
                          </select>
                        </>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Assigned Sites</label>
            <div className={styles.checkboxGroup}>
              {activeSites.length === 0 ? (
                <span className={styles.emptyMessage}>No sites available</span>
              ) : (
                activeSites.map((site) => (
                  <label key={site.id} className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={selectedSiteIds.includes(site.id)}
                      onChange={() => handleSiteToggle(site.id)}
                      className={styles.checkbox}
                    />
                    <span>{site.name}</span>
                  </label>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Compensation Section - Only show for new staff */}
        {!isEditMode && (
          <div className={styles.collapsibleSection}>
            <button
              type="button"
              className={styles.sectionToggle}
              onClick={() => toggleSection('compensation')}
            >
              <span>Compensation</span>
              <span className={styles.toggleIcon}>{expandedSections.compensation ? '-' : '+'}</span>
            </button>

            {expandedSections.compensation && (
              <div className={styles.sectionContent}>
                <div className={styles.field}>
                  <label htmlFor="compensationType" className={styles.label}>Compensation Type</label>
                  <select
                    id="compensationType"
                    value={compensationType}
                    onChange={(e) => setCompensationType(e.target.value as 'hourly' | 'monthly' | '')}
                    className={styles.select}
                  >
                    <option value="">-- Select Type --</option>
                    {COMPENSATION_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {compensationType === 'hourly' && (
                  <div className={styles.field}>
                    <label htmlFor="hourlyRate" className={styles.label}>
                      Hourly Rate <span className={styles.required}>*</span>
                    </label>
                    <input
                      id="hourlyRate"
                      type="number"
                      step="0.01"
                      min="0"
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value)}
                      className={`${styles.input} ${fieldErrors.hourlyRate ? styles.inputError : ''}`}
                      placeholder="25.00"
                    />
                    {fieldErrors.hourlyRate && <span className={styles.fieldError}>{fieldErrors.hourlyRate}</span>}
                  </div>
                )}

                {compensationType === 'monthly' && (
                  <>
                    <div className={styles.field}>
                      <label htmlFor="monthlySalary" className={styles.label}>
                        Monthly Salary <span className={styles.required}>*</span>
                      </label>
                      <input
                        id="monthlySalary"
                        type="number"
                        step="0.01"
                        min="0"
                        value={monthlySalary}
                        onChange={(e) => setMonthlySalary(e.target.value)}
                        className={`${styles.input} ${fieldErrors.monthlySalary ? styles.inputError : ''}`}
                        placeholder="5000.00"
                      />
                      {fieldErrors.monthlySalary && <span className={styles.fieldError}>{fieldErrors.monthlySalary}</span>}
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="hourlyRateEstimate" className={styles.label}>
                        Hourly Rate (for estimation)
                      </label>
                      <input
                        id="hourlyRateEstimate"
                        type="number"
                        step="0.01"
                        min="0"
                        value={hourlyRate}
                        onChange={(e) => setHourlyRate(e.target.value)}
                        className={styles.input}
                        placeholder="Optional - auto-calculated if blank"
                      />
                      <span className={styles.helperText}>Used for scheduling cost estimation only</span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Work Rules Section */}
        <div className={styles.collapsibleSection}>
          <button
            type="button"
            className={styles.sectionToggle}
            onClick={() => toggleSection('workRules')}
          >
            <span>Work Rules {!isEditMode && <span className={styles.required}>*</span>}</span>
            <span className={styles.toggleIcon}>{expandedSections.workRules ? '-' : '+'}</span>
          </button>

          {expandedSections.workRules && (
            <div className={styles.sectionContent}>
              <p className={styles.helperText}>
                {isEditMode
                  ? 'Update work rule parameters for this staff member. Leave fields blank to keep existing values.'
                  : 'All work parameter fields are required. Pre-filled values are editable suggestions.'}
              </p>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="minHoursPerDay" className={styles.label}>
                    {fieldLabel('minHoursPerDay')} {!isEditMode && <span className={styles.required}>*</span>}
                  </label>
                  <input
                    id="minHoursPerDay"
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    value={minHoursPerDay}
                    onChange={(e) => setMinHoursPerDay(e.target.value)}
                    className={`${styles.input} ${fieldErrors.minHoursPerDay ? styles.inputError : ''}`}
                  />
                  {fieldErrors.minHoursPerDay && <span className={styles.fieldError}>{fieldErrors.minHoursPerDay}</span>}
                </div>
                <div className={styles.field}>
                  <label htmlFor="maxHoursPerDay" className={styles.label}>
                    {fieldLabel('maxHoursPerDay')} {!isEditMode && <span className={styles.required}>*</span>}
                  </label>
                  <input
                    id="maxHoursPerDay"
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    value={maxHoursPerDay}
                    onChange={(e) => setMaxHoursPerDay(e.target.value)}
                    className={`${styles.input} ${fieldErrors.maxHoursPerDay ? styles.inputError : ''}`}
                  />
                  {fieldErrors.maxHoursPerDay && <span className={styles.fieldError}>{fieldErrors.maxHoursPerDay}</span>}
                </div>
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="minHoursPerWeek" className={styles.label}>
                    {fieldLabel('minHoursPerWeek')} {!isEditMode && <span className={styles.required}>*</span>}
                  </label>
                  <input
                    id="minHoursPerWeek"
                    type="number"
                    step="1"
                    min="0"
                    max="168"
                    value={minHoursPerWeek}
                    onChange={(e) => setMinHoursPerWeek(e.target.value)}
                    className={`${styles.input} ${fieldErrors.minHoursPerWeek ? styles.inputError : ''}`}
                  />
                  {fieldErrors.minHoursPerWeek && <span className={styles.fieldError}>{fieldErrors.minHoursPerWeek}</span>}
                </div>
                <div className={styles.field}>
                  <label htmlFor="maxHoursPerWeek" className={styles.label}>
                    {fieldLabel('maxHoursPerWeek')} {!isEditMode && <span className={styles.required}>*</span>}
                  </label>
                  <input
                    id="maxHoursPerWeek"
                    type="number"
                    step="1"
                    min="0"
                    max="168"
                    value={maxHoursPerWeek}
                    onChange={(e) => setMaxHoursPerWeek(e.target.value)}
                    className={`${styles.input} ${fieldErrors.maxHoursPerWeek ? styles.inputError : ''}`}
                  />
                  {fieldErrors.maxHoursPerWeek && <span className={styles.fieldError}>{fieldErrors.maxHoursPerWeek}</span>}
                </div>
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="minHoursPerMonth" className={styles.label}>
                    {fieldLabel('minHoursPerMonth')} {!isEditMode && <span className={styles.required}>*</span>}
                  </label>
                  <input
                    id="minHoursPerMonth"
                    type="number"
                    step="1"
                    min="0"
                    value={minHoursPerMonth}
                    onChange={(e) => setMinHoursPerMonth(e.target.value)}
                    className={`${styles.input} ${fieldErrors.minHoursPerMonth ? styles.inputError : ''}`}
                  />
                  {fieldErrors.minHoursPerMonth && <span className={styles.fieldError}>{fieldErrors.minHoursPerMonth}</span>}
                </div>
                <div className={styles.field}>
                  <label htmlFor="maxHoursPerMonth" className={styles.label}>
                    {fieldLabel('maxHoursPerMonth')} {!isEditMode && <span className={styles.required}>*</span>}
                  </label>
                  <input
                    id="maxHoursPerMonth"
                    type="number"
                    step="1"
                    min="0"
                    value={maxHoursPerMonth}
                    onChange={(e) => setMaxHoursPerMonth(e.target.value)}
                    className={`${styles.input} ${fieldErrors.maxHoursPerMonth ? styles.inputError : ''}`}
                  />
                  {fieldErrors.maxHoursPerMonth && <span className={styles.fieldError}>{fieldErrors.maxHoursPerMonth}</span>}
                </div>
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="minDaysOffPerWeek" className={styles.label}>
                    {fieldLabel('minDaysOffPerWeek')} {!isEditMode && <span className={styles.required}>*</span>}
                  </label>
                  <input
                    id="minDaysOffPerWeek"
                    type="number"
                    step="1"
                    min="0"
                    max="7"
                    value={minDaysOffPerWeek}
                    onChange={(e) => setMinDaysOffPerWeek(e.target.value)}
                    className={`${styles.input} ${fieldErrors.minDaysOffPerWeek ? styles.inputError : ''}`}
                  />
                  {fieldErrors.minDaysOffPerWeek && <span className={styles.fieldError}>{fieldErrors.minDaysOffPerWeek}</span>}
                </div>
                <div className={styles.field}>
                  <label htmlFor="maxSitesPerDay" className={styles.label}>
                    {fieldLabel('maxSitesPerDay')} {!isEditMode && <span className={styles.required}>*</span>}
                  </label>
                  <input
                    id="maxSitesPerDay"
                    type="number"
                    step="1"
                    min="1"
                    value={maxSitesPerDay}
                    onChange={(e) => setMaxSitesPerDay(e.target.value)}
                    className={`${styles.input} ${fieldErrors.maxSitesPerDay ? styles.inputError : ''}`}
                  />
                  {fieldErrors.maxSitesPerDay && <span className={styles.fieldError}>{fieldErrors.maxSitesPerDay}</span>}
                </div>
              </div>

              <h4 className={styles.subSectionTitle}>Mandatory Leave Enforcement</h4>
              <p className={styles.helperText}>
                Configure fatigue leave requirements. Leave blank to disable.
              </p>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="mustGoOnLeaveAfterDays" className={styles.label}>{fieldLabel('mustGoOnLeaveAfterDays')}</label>
                  <input
                    id="mustGoOnLeaveAfterDays"
                    type="number"
                    step="1"
                    min="1"
                    value={mustGoOnLeaveAfterDays}
                    onChange={(e) => setMustGoOnLeaveAfterDays(e.target.value)}
                    className={styles.input}
                    placeholder="e.g. 30"
                  />
                  <span className={styles.helperText}>Consecutive work days before mandatory leave</span>
                </div>
                <div className={styles.field}>
                  <label htmlFor="accruesOneDayLeaveAfterDays" className={styles.label}>{fieldLabel('accruesOneDayLeaveAfterDays')}</label>
                  <input
                    id="accruesOneDayLeaveAfterDays"
                    type="number"
                    step="1"
                    min="1"
                    value={accruesOneDayLeaveAfterDays}
                    onChange={(e) => setAccruesOneDayLeaveAfterDays(e.target.value)}
                    className={styles.input}
                    placeholder="e.g. 7"
                  />
                  <span className={styles.helperText}>Work days to earn 1 day of leave</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={isLoading || isSaving}>
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
