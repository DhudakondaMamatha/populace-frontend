import { useState } from 'react';
import {
  reportsApi,
  AllocationSummaryReport,
  StaffHoursReport,
} from '../api/reports.api';
import styles from './ReportsPage.module.css';

type ReportType = 'allocation-summary' | 'staff-hours';

export function ReportsPage() {
  const [activeReport, setActiveReport] = useState<ReportType | null>(null);
  const [allocationData, setAllocationData] = useState<AllocationSummaryReport | null>(null);
  const [staffHoursData, setStaffHoursData] = useState<StaffHoursReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerateReport(reportType: ReportType) {
    setIsLoading(true);
    setError(null);
    setActiveReport(reportType);

    try {
      if (reportType === 'allocation-summary') {
        const data = await reportsApi.getAllocationSummary();
        setAllocationData(data);
        setStaffHoursData(null);
      } else if (reportType === 'staff-hours') {
        const data = await reportsApi.getStaffHours();
        setStaffHoursData(data);
        setAllocationData(null);
      }
    } catch (err) {
      setError('Failed to generate report');
      console.error('Report generation error:', err);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Reports</h1>
      </div>

      <div className={styles.grid}>
        <ReportCard
          name="Allocation Summary"
          description="Overview of shift allocations by site (last 30 days)"
          isActive={activeReport === 'allocation-summary'}
          isLoading={isLoading && activeReport === 'allocation-summary'}
          onGenerate={() => handleGenerateReport('allocation-summary')}
        />
        <ReportCard
          name="Staff Hours"
          description="Hours worked per staff member (last 30 days)"
          isActive={activeReport === 'staff-hours'}
          isLoading={isLoading && activeReport === 'staff-hours'}
          onGenerate={() => handleGenerateReport('staff-hours')}
        />
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {allocationData && <AllocationSummaryView data={allocationData} />}
      {staffHoursData && <StaffHoursView data={staffHoursData} />}
    </div>
  );
}

interface ReportCardProps {
  name: string;
  description: string;
  isActive: boolean;
  isLoading: boolean;
  onGenerate: () => void;
}

function ReportCard({ name, description, isActive, isLoading, onGenerate }: ReportCardProps) {
  return (
    <div className={`${styles.card} ${isActive ? styles.cardActive : ''}`}>
      <h3>{name}</h3>
      <p>{description}</p>
      <button
        onClick={onGenerate}
        className={styles.generateButton}
        disabled={isLoading}
      >
        {isLoading ? 'Generating...' : 'Generate'}
      </button>
    </div>
  );
}

function AllocationSummaryView({ data }: { data: AllocationSummaryReport }) {
  return (
    <div className={styles.reportView}>
      <h2>Allocation Summary</h2>
      <div className={styles.summaryGrid}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{data.totalShifts}</span>
          <span className={styles.summaryLabel}>Total Shifts</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{data.filledShifts}</span>
          <span className={styles.summaryLabel}>Filled</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{data.partiallyFilledShifts}</span>
          <span className={styles.summaryLabel}>Partially Filled</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{data.unfilledShifts}</span>
          <span className={styles.summaryLabel}>Unfilled</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{data.fillRate}%</span>
          <span className={styles.summaryLabel}>Fill Rate</span>
        </div>
      </div>

      {data.bySite.length > 0 && (
        <>
          <h3 className={styles.sectionTitle}>By Site</h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Site</th>
                <th>Total Shifts</th>
                <th>Filled</th>
                <th>Fill Rate</th>
              </tr>
            </thead>
            <tbody>
              {data.bySite.map((site) => (
                <tr key={site.siteId}>
                  <td>{site.siteName}</td>
                  <td>{site.totalShifts}</td>
                  <td>{site.filledShifts}</td>
                  <td>{site.fillRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

function StaffHoursView({ data }: { data: StaffHoursReport }) {
  return (
    <div className={styles.reportView}>
      <h2>Staff Hours Summary</h2>
      <div className={styles.summaryGrid}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{data.totalStaffWithHours}</span>
          <span className={styles.summaryLabel}>Staff with Hours</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{data.totalWorkedHours}</span>
          <span className={styles.summaryLabel}>Total Hours</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{data.totalOvertimeHours}</span>
          <span className={styles.summaryLabel}>Overtime Hours</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{data.averageHoursPerStaff}</span>
          <span className={styles.summaryLabel}>Avg Hours/Staff</span>
        </div>
      </div>

      {data.staffEntries.length > 0 && (
        <>
          <h3 className={styles.sectionTitle}>Staff Details</h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Code</th>
                <th>Worked Hours</th>
                <th>Overtime</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {data.staffEntries.map((entry) => (
                <tr key={entry.staffId}>
                  <td>{entry.staffName}</td>
                  <td>{entry.employeeCode}</td>
                  <td>{entry.workedHours}</td>
                  <td>{entry.overtimeHours}</td>
                  <td>{entry.totalHours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {data.staffEntries.length === 0 && (
        <p className={styles.noData}>No staff hours data available for the selected period.</p>
      )}
    </div>
  );
}
