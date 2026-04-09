import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { operatingHoursApi } from '../../api/operatingHours.api';
import { sitesApi } from '../../api/sites.api';
import { OperatingHours, DAY_NAMES, OperatingHoursRequest } from '../../models/operatingHours.types';
import { Site } from '../../models/site.types';
import { PageLoading } from '../../components/feedback/PageLoading';
import { ErrorMessage } from '../../components/feedback/ErrorMessage';
import { AdminOnly } from '../../components/permissions/AdminOnly';
import { useToastStore } from '../../stores';
import { OperatingHoursFormModal } from './OperatingHoursFormModal';
import styles from './SiteOperatingHoursPage.module.css';

export function SiteOperatingHoursPage() {
  const { siteId } = useParams<{ siteId: string }>();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToastStore();

  const [site, setSite] = useState<Site | null>(null);
  const [hours, setHours] = useState<OperatingHours[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const fetchData = useCallback(async () => {
    if (!siteId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [siteData, hoursData] = await Promise.all([
        sitesApi.getById(Number(siteId)),
        operatingHoursApi.getAll(Number(siteId)),
      ]);
      setSite(siteData);
      setHours(hoursData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load operating hours');
    } finally {
      setIsLoading(false);
    }
  }, [siteId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function handleEditClick(dayOfWeek: number) {
    setSelectedDay(dayOfWeek);
    setIsFormOpen(true);
  }

  async function handleSave(request: OperatingHoursRequest) {
    if (!siteId || selectedDay === null) return;
    setIsSaving(true);
    try {
      await operatingHoursApi.setDay(Number(siteId), selectedDay, request);
      showSuccess('Operating hours updated');
      setIsFormOpen(false);
      fetchData();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to save operating hours');
      throw err;
    } finally {
      setIsSaving(false);
    }
  }

  function getHoursForDay(dayOfWeek: number): OperatingHours | undefined {
    return hours.find(h => h.dayOfWeek === dayOfWeek);
  }

  function formatTime(time: string | null): string {
    if (!time) return '-';
    // Convert HH:mm:ss or HH:mm to 12-hour format
    const [hourStr, minuteStr] = time.split(':');
    const hour = parseInt(hourStr, 10);
    const minute = minuteStr || '00';
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minute} ${ampm}`;
  }

  if (isLoading) return <PageLoading />;
  if (error) return <ErrorMessage message={error} onRetry={fetchData} />;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <button
            className={styles.backButton}
            onClick={() => navigate('/sites')}
            title="Back to Sites"
          >
            <BackIcon />
          </button>
          <div className={styles.titleGroup}>
            <h1 className={styles.title}>Operating Hours</h1>
            <p className={styles.subtitle}>{site?.name}</p>
          </div>
        </div>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Day</th>
              <th>Status</th>
              <th>Open</th>
              <th>Close</th>
              <AdminOnly><th className={styles.editCell}>Edit</th></AdminOnly>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5, 6, 0].map((dayOfWeek) => {
              const dayName = DAY_NAMES[dayOfWeek];
              const dayHours = getHoursForDay(dayOfWeek);
              const isClosed = dayHours?.isClosed ?? false;

              return (
                <tr key={dayOfWeek}>
                  <td>{dayName}</td>
                  <td>
                    {isClosed ? (
                      <span className={styles.closedBadge}>Closed</span>
                    ) : dayHours ? (
                      'Open'
                    ) : (
                      '-'
                    )}
                  </td>
                  <td>
                    <span className={styles.timeText}>
                      {isClosed ? '-' : formatTime(dayHours?.openTime ?? null)}
                    </span>
                  </td>
                  <td>
                    <span className={styles.timeText}>
                      {isClosed ? '-' : formatTime(dayHours?.closeTime ?? null)}
                    </span>
                  </td>
                  <AdminOnly>
                    <td className={styles.editCell}>
                      <button
                        className={styles.editButton}
                        onClick={() => handleEditClick(dayOfWeek)}
                        title={`Edit ${dayName}`}
                      >
                        <EditIcon />
                      </button>
                    </td>
                  </AdminOnly>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <OperatingHoursFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSave}
        dayOfWeek={selectedDay ?? 0}
        currentHours={selectedDay !== null ? getHoursForDay(selectedDay) : undefined}
        isLoading={isSaving}
      />
    </div>
  );
}

function BackIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}
