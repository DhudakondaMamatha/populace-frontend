import { useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { useTimeBlockStore } from '../../stores';
import { Shift } from '../../models/shift.types';
import { TimeBlocksTable } from './TimeBlocksTable';
import styles from './ShiftDetailModal.module.css';

interface ShiftDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  shift: Shift | null;
}

export function ShiftDetailModal({ isOpen, onClose, shift }: ShiftDetailModalProps) {
  const { blocks, isLoading, fetchByShift, clearBlocks } = useTimeBlockStore();

  useEffect(() => {
    if (isOpen && shift) {
      fetchByShift(shift.id);
    }
    return () => {
      clearBlocks();
    };
  }, [isOpen, shift, fetchByShift, clearBlocks]);

  if (!shift) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Shift Details" size="lg">
      <div className={styles.content}>
        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Date</span>
            <span className={styles.infoValue}>{shift.shiftDate}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Site</span>
            <span className={styles.infoValue}>{shift.siteName}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Role</span>
            <span className={styles.infoValue}>{shift.roleName}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Time</span>
            <span className={styles.infoValue}>{shift.startTime} - {shift.endTime}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Break</span>
            <span className={styles.infoValue}>{shift.breakDurationMinutes} minutes</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Staff</span>
            <span className={styles.infoValue}>
              {shift.staffAllocated} / {shift.staffRequired}
            </span>
          </div>
        </div>

        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Time Blocks</h4>
          <TimeBlocksTable blocks={blocks} isLoading={isLoading} />
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
