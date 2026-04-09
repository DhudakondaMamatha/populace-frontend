import { useState, useEffect } from 'react';
import { Staff, WorkParameters, LeaveSummary, StaffRole } from '../../models/staff.types';
import { Compensation } from '../../models/compensation.types';
import { LeaveRequest, LeaveType, LeaveRequestCreate } from '../../models/leave.types';
import { staffApi } from '../../api/staff.api';
import { compensationApi } from '../../api/compensation.api';
import { leaveApi } from '../../api/leave.api';
import { useAuthStore, useToastStore } from '../../stores';
import { isAdmin } from '../../utils/permissions';
import { StaffLeaveSection } from './StaffLeaveSection';
import { AddLeaveModal } from './AddLeaveModal';
import styles from './StaffDetailPanel.module.css';

interface StaffDetailPanelProps {
  staff: Staff;
  isOpen: boolean;
  onClose: () => void;
  onEditCompensation: () => void;
  onEditWorkRules: () => void;
  onEditBreakRules: () => void;
}

export function StaffDetailPanel({
  staff,
  isOpen,
  onClose,
  onEditCompensation,
  onEditWorkRules,
  onEditBreakRules,
}: StaffDetailPanelProps) {
  const { user } = useAuthStore();
  const { showError, showSuccess } = useToastStore();

  const [compensations, setCompensations] = useState<Compensation[]>([]);
  const [workParams, setWorkParams] = useState<WorkParameters | null>(null);
  const [leaveSummary, setLeaveSummary] = useState<LeaveSummary | null>(null);
  const [staffRoles, setStaffRoles] = useState<StaffRole[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddLeaveModal, setShowAddLeaveModal] = useState(false);
  const [isProcessingLeave, setIsProcessingLeave] = useState(false);

  useEffect(() => {
    if (isOpen && staff) {
      loadDetails();
    }
  }, [isOpen, staff?.id]);

  async function loadDetails() {
    setIsLoading(true);
    try {
      const [comps, params, leave, roles, requests, types] = await Promise.all([
        compensationApi.getByStaffId(staff.id).catch(() => []),
        staffApi.getWorkParameters(staff.id).catch(() => null),
        staffApi.getLeaveSummary(staff.id).catch(() => null),
        staffApi.getStaffRoles(staff.id).catch(() => []),
        leaveApi.getByStaff(staff.id).catch(() => []),
        leaveApi.getTypes().catch(() => []),
      ]);
      // Filter to only active compensations
      const activeComps = comps.filter((c: Compensation) => c.isActive);
      setCompensations(activeComps);
      setWorkParams(params);
      setLeaveSummary(leave);
      setStaffRoles(roles);
      setLeaveRequests(requests);
      setLeaveTypes(types);
    } catch (err) {
      showError('Failed to load staff details');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateLeave(request: LeaveRequestCreate) {
    const newRequest = await leaveApi.create(request);
    setLeaveRequests((prev) => [newRequest, ...prev]);
    showSuccess('Leave request created');
  }

  async function handleApproveLeave(id: number) {
    setIsProcessingLeave(true);
    try {
      const updated = await leaveApi.approve(id);
      setLeaveRequests((prev) =>
        prev.map((r) => (r.id === id ? updated : r))
      );
      showSuccess('Leave request approved');
    } catch (err) {
      showError('Failed to approve leave request');
    } finally {
      setIsProcessingLeave(false);
    }
  }

  async function handleRejectLeave(id: number) {
    setIsProcessingLeave(true);
    try {
      const updated = await leaveApi.reject(id);
      setLeaveRequests((prev) =>
        prev.map((r) => (r.id === id ? updated : r))
      );
      showSuccess('Leave request rejected');
    } catch (err) {
      showError('Failed to reject leave request');
    } finally {
      setIsProcessingLeave(false);
    }
  }

  async function handleCancelLeave(id: number) {
    setIsProcessingLeave(true);
    try {
      const updated = await leaveApi.cancel(id);
      setLeaveRequests((prev) =>
        prev.map((r) => (r.id === id ? updated : r))
      );
      showSuccess('Leave request cancelled');
    } catch (err) {
      showError('Failed to cancel leave request');
    } finally {
      setIsProcessingLeave(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>
            {staff.firstName} {staff.lastName}
          </h2>
          <button className={styles.closeButton} onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className={styles.content}>
          {isLoading ? (
            <div className={styles.loading}>Loading...</div>
          ) : (
            <>
              <AllocationReadinessSection staff={staff} />
              <IdentitySection staff={staff} />
              <SkillLevelsSection
                staff={staff}
                staffRoles={staffRoles}
                showEdit={isAdmin(user)}
              />
              <CompensationSection
                compensations={compensations}
                onEdit={onEditCompensation}
                showEdit={isAdmin(user)}
              />
              <WorkRulesSection
                workParams={workParams}
                staff={staff}
                onEdit={onEditWorkRules}
                showEdit={isAdmin(user)}
              />
              <BreakRulesSection
                staffRoles={staffRoles}
                onEdit={onEditBreakRules}
                showEdit={isAdmin(user)}
              />
              <StaffLeaveSection
                leaveRequests={leaveRequests}
                leaveTypes={leaveTypes}
                onAddLeave={() => setShowAddLeaveModal(true)}
                onApprove={handleApproveLeave}
                onReject={handleRejectLeave}
                onCancel={handleCancelLeave}
                showEdit={isAdmin(user)}
                isProcessing={isProcessingLeave}
              />
              <LeaveAccrualSection leaveSummary={leaveSummary} />
            </>
          )}
        </div>
      </div>
      <AddLeaveModal
        staffId={staff.id}
        staffName={`${staff.firstName} ${staff.lastName}`}
        leaveTypes={leaveTypes}
        isOpen={showAddLeaveModal}
        onClose={() => setShowAddLeaveModal(false)}
        onSubmit={handleCreateLeave}
      />
    </div>
  );
}

function IdentitySection({ staff }: { staff: Staff }) {
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>Identity</h3>
      <div className={styles.grid}>
        <DetailRow label="Employee Code" value={staff.employeeCode || '-'} />
        <DetailRow label="Email" value={staff.email || '-'} />
        <DetailRow label="Phone" value={staff.phone || '-'} />
        <DetailRow label="Employment Type" value={formatText(staff.employmentType)} />
        <DetailRow label="Status" value={formatText(staff.employmentStatus)} />
      </div>
    </section>
  );
}

interface SkillLevelsSectionProps {
  staff: Staff;
  staffRoles: StaffRole[];
  showEdit: boolean;
}

function SkillLevelsSection({ staff, staffRoles }: SkillLevelsSectionProps) {
  const skillLevelLabels: Record<string, string> = {
    'L1': 'L1 - Entry',
    'L2': 'L2 - Competent',
    'L3': 'L3 - Expert',
  };

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>Skill Levels</h3>
      </div>
      {staff.roles.length > 0 ? (
        <div className={styles.skillLevelsList}>
          {staff.roles.map((role) => {
            const staffRole = staffRoles.find((sr) => sr.roleId === role.id);
            const isPrimary = staffRole?.primary === true;
            return (
              <div key={role.id} className={styles.skillLevelRow}>
                <span className={styles.roleName}>
                  {role.name}
                  {isPrimary && <span className={styles.primaryBadge}>PRIMARY</span>}
                </span>
                <span className={styles.skillLevelBadge}>
                  {skillLevelLabels[role.skillLevel] || role.skillLevel || 'L2'}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <p className={styles.emptyText}>No roles assigned</p>
      )}
    </section>
  );
}

interface CompensationSectionProps {
  compensations: Compensation[];
  onEdit: () => void;
  showEdit: boolean;
}

function CompensationSection({ compensations, onEdit, showEdit }: CompensationSectionProps) {
  if (compensations.length === 0) {
    return (
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>Compensation</h3>
          {showEdit && (
            <button className={styles.editButton} onClick={onEdit}>
              Add
            </button>
          )}
        </div>
        <p className={styles.emptyText}>No compensation record configured</p>
      </section>
    );
  }

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>Compensation by Role</h3>
        {showEdit && (
          <button className={styles.editButton} onClick={onEdit}>
            Edit
          </button>
        )}
      </div>
      <div className={styles.compensationList}>
        {compensations.map((comp) => {
          const isHourly = comp.compensationType === 'hourly';
          return (
            <div key={comp.id} className={styles.compensationItem}>
              <div className={styles.compensationRole}>
                {comp.roleName || 'General'}
              </div>
              <div className={styles.compensationRate}>
                {isHourly ? (
                  <span>{formatCurrency(comp.hourlyRate)}/hr</span>
                ) : (
                  <span>{formatCurrency(comp.monthlySalary)}/mo</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface WorkRulesSectionProps {
  workParams: WorkParameters | null;
  onEdit: () => void;
  showEdit: boolean;
}

function WorkRulesSection({ workParams, staff, onEdit, showEdit }: WorkRulesSectionProps & { staff: Staff }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>Work Rules</h3>
        {showEdit && (
          <button className={styles.editButton} onClick={onEdit}>
            Edit
          </button>
        )}
      </div>
      {workParams ? (
        <>
          <div className={styles.grid}>
            <DetailRow
              label="Daily Hours"
              value={`${workParams.minHoursPerDay || '-'} - ${workParams.maxHoursPerDay || '-'} hrs`}
            />
            <DetailRow
              label="Weekly Hours"
              value={`${workParams.minHoursPerWeek || '-'} - ${workParams.maxHoursPerWeek || '-'} hrs`}
            />
            <DetailRow
              label="Monthly Hours"
              value={`${workParams.minHoursPerMonth || '-'} - ${workParams.maxHoursPerMonth || '-'} hrs`}
            />
            <DetailRow
              label="Days Off / Week"
              value={`Min ${workParams.minDaysOffPerWeek ?? 1}`}
            />
            <DetailRow
              label="Max Sites / Day"
              value={workParams.maxSitesPerDay ? `${workParams.maxSitesPerDay}` : '-'}
            />
          </div>
          {(staff.mustGoOnLeaveAfterDays != null || staff.accruesOneDayLeaveAfterDays != null) && (
            <>
              <DetailRow
                label="Must Leave After"
                value={staff.mustGoOnLeaveAfterDays != null ? `${staff.mustGoOnLeaveAfterDays} consecutive days` : '-'}
              />
              <DetailRow
                label="Accrues Leave After"
                value={staff.accruesOneDayLeaveAfterDays != null ? `${staff.accruesOneDayLeaveAfterDays} days worked` : '-'}
              />
            </>
          )}
          <p className={styles.noteText}>
            {workParams.isOverride
              ? 'Staff-specific overrides applied'
              : 'Using business defaults'}
          </p>
        </>
      ) : (
        <p className={styles.emptyText}>Using business defaults</p>
      )}
    </section>
  );
}

interface LeaveAccrualSectionProps {
  leaveSummary: LeaveSummary | null;
}

interface BreakRulesSectionProps {
  staffRoles: StaffRole[];
  onEdit: () => void;
  showEdit: boolean;
}

function BreakRulesSection({ staffRoles, onEdit, showEdit }: BreakRulesSectionProps) {
  if (staffRoles.length === 0) {
    return (
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Break Rules</h3>
        <p className={styles.emptyText}>No roles assigned</p>
      </section>
    );
  }

  const rolesWithCustomRules = staffRoles.filter((role) => role.hasBreakOverride);
  const rolesUsingDefaults = staffRoles.filter((role) => !role.hasBreakOverride);

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>Break Rules</h3>
        {showEdit && (
          <button className={styles.editButton} onClick={onEdit}>
            Edit
          </button>
        )}
      </div>
      {rolesWithCustomRules.length > 0 && (
        <div className={styles.breakRolesList}>
          {rolesWithCustomRules.map((role) => (
            <div key={role.id} className={styles.breakRole}>
              <div className={styles.breakRoleName}>
                {role.roleName}
                <span className={styles.customBadge}>Custom</span>
              </div>
              <div className={styles.breakRoleDetails}>
                {role.minBreakMinutes && (
                  <span>Min: {role.minBreakMinutes} mins</span>
                )}
                {role.maxBreakMinutes && (
                  <span>Max: {role.maxBreakMinutes} mins</span>
                )}
                {role.maxBreakDurationMinutes && (
                  <span>Single break max: {role.maxBreakDurationMinutes} mins</span>
                )}
                {role.minWorkMinutesBeforeBreak && (
                  <span>Work before break: {role.minWorkMinutesBeforeBreak} mins</span>
                )}
                {role.maxContinuousWorkMinutes && (
                  <span>Max continuous: {role.maxContinuousWorkMinutes} mins</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {rolesUsingDefaults.length > 0 && (
        <p className={styles.noteText}>
          {rolesUsingDefaults.map((r) => r.roleName).join(', ')} using role defaults
        </p>
      )}
    </section>
  );
}

function LeaveAccrualSection({ leaveSummary }: LeaveAccrualSectionProps) {
  if (!leaveSummary) {
    return (
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Leave Accrual</h3>
        <p className={styles.emptyText}>No leave data available</p>
      </section>
    );
  }

  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>Leave Accrual ({leaveSummary.year})</h3>
      <div className={styles.hoursWorked}>
        <span className={styles.label}>Hours Worked:</span>
        <span className={styles.value}>{leaveSummary.totalHoursWorked?.toFixed(1) || '0'} hrs</span>
      </div>
      {leaveSummary.leaveBalances.length > 0 ? (
        <div className={styles.leaveTypes}>
          {leaveSummary.leaveBalances.map((balance) => (
            <div key={balance.leaveTypeId} className={styles.leaveType}>
              <div className={styles.leaveTypeName}>
                {balance.leaveTypeName}
                {!balance.isPaid && <span className={styles.unpaidBadge}>Unpaid</span>}
              </div>
              <div className={styles.leaveRule}>{balance.accrualRule}</div>
              <div className={styles.leaveStats}>
                <span>Earned: {balance.earned} days</span>
                <span>Used: {balance.used} days</span>
                <span className={styles.leaveBalance}>Balance: {balance.balance} days</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className={styles.emptyText}>No leave types configured</p>
      )}
    </section>
  );
}

function AllocationReadinessSection({ staff }: { staff: Staff }) {
  const readiness = staff.allocationReadiness;
  if (!readiness) return null;

  const isReady = readiness === 'READY';
  const labels: Record<string, string> = {
    'READY': 'Ready for Allocation',
    'MISSING_WORK_PARAMETERS': 'Missing Work Parameters',
    'MISSING_COMPENSATION': 'Missing Compensation',
    'NO_ASSIGNED_ROLE': 'No Assigned Role',
    'NO_ASSIGNED_SITE': 'No Assigned Site',
  };

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>Allocation Readiness</h3>
      </div>
      <div className={styles.detailRow}>
        <span
          className={styles.value}
          style={{
            color: isReady ? '#16a34a' : '#dc2626',
            fontWeight: 600,
          }}
        >
          {labels[readiness] || readiness}
        </span>
      </div>
    </section>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.detailRow}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
    </div>
  );
}

function formatText(text: string): string {
  if (!text) return '-';
  return text.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatCurrency(amount: number | null | undefined): string {
  if (amount == null) return '-';
  return `$${amount.toFixed(2)}`;
}

function CloseIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
