import { useState, useEffect, FormEvent } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { OperatingHours, OperatingHoursRequest, DAY_NAMES } from '../../models/operatingHours.types';

interface OperatingHoursFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: OperatingHoursRequest) => Promise<void>;
  dayOfWeek: number;
  currentHours?: OperatingHours;
  isLoading: boolean;
}

export function OperatingHoursFormModal({
  isOpen,
  onClose,
  onSave,
  dayOfWeek,
  currentHours,
  isLoading,
}: OperatingHoursFormModalProps) {
  const [isClosed, setIsClosed] = useState(false);
  const [openTime, setOpenTime] = useState('09:00');
  const [closeTime, setCloseTime] = useState('17:00');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (currentHours) {
        setIsClosed(currentHours.isClosed);
        setOpenTime(currentHours.openTime?.substring(0, 5) || '09:00');
        setCloseTime(currentHours.closeTime?.substring(0, 5) || '17:00');
      } else {
        setIsClosed(false);
        setOpenTime('09:00');
        setCloseTime('17:00');
      }
      setError(null);
    }
  }, [isOpen, currentHours]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isClosed && (!openTime || !closeTime)) {
      setError('Open and close times are required when not closed');
      return;
    }

    try {
      await onSave({
        dayOfWeek,
        isClosed,
        openTime: isClosed ? null : openTime,
        closeTime: isClosed ? null : closeTime,
      });
    } catch {
      // Error handled in parent
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${DAY_NAMES[dayOfWeek]} Hours`}
    >
      <form onSubmit={handleSubmit}>
        {error && (
          <div style={{ color: '#DC2626', marginBottom: '16px', fontSize: '14px' }}>
            {error}
          </div>
        )}

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={isClosed}
              onChange={(e) => setIsClosed(e.target.checked)}
              style={{ width: '16px', height: '16px' }}
            />
            <span>Closed on this day</span>
          </label>
        </div>

        {!isClosed && (
          <>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
                Open Time
              </label>
              <input
                type="time"
                value={openTime}
                onChange={(e) => setOpenTime(e.target.value)}
                required={!isClosed}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #E5E7EB',
                  borderRadius: '6px',
                  fontSize: '14px',
                }}
              />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
                Close Time
              </label>
              <input
                type="time"
                value={closeTime}
                onChange={(e) => setCloseTime(e.target.value)}
                required={!isClosed}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #E5E7EB',
                  borderRadius: '6px',
                  fontSize: '14px',
                }}
              />
            </div>
          </>
        )}

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
