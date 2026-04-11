import { useState, useEffect } from 'react';
import { Staff } from '../../models/staff.types';
import { staffApi } from '../../api/staff.api';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { useToastStore } from '../../stores';
import styles from './CompetenceLevelModal.module.css';

interface CompetenceLevelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  staff: Staff | null;
}

const ALL_LEVELS = ['L1', 'L2', 'L3'] as const;

const LEVEL_DESCRIPTIONS: Record<string, string> = {
  L1: 'Entry level - Basic competence, can perform supervised work',
  L2: 'Intermediate - Full competence, can work independently',
  L3: 'Advanced - Expert level, can train others',
};

export function CompetenceLevelModal({ isOpen, onClose, onSave, staff }: CompetenceLevelModalProps) {
  const { showSuccess, showError } = useToastStore();
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && staff) {
      setSelectedLevels(staff.competenceLevels || []);
    }
  }, [isOpen, staff]);

  function toggleLevel(level: string) {
    setSelectedLevels((prev) =>
      prev.includes(level)
        ? prev.filter((l) => l !== level)
        : [...prev, level]
    );
  }

  async function handleSave() {
    if (!staff) return;

    setIsLoading(true);
    try {
      await staffApi.updateCompetenceLevels(staff.id, selectedLevels);
      showSuccess('Competence levels updated successfully');
      onSave();
      onClose();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to update competence levels');
    } finally {
      setIsLoading(false);
    }
  }

  if (!staff) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Competence Levels">
      <div className={styles.content}>
        <p className={styles.description}>
          Select the competence levels achieved by {staff.firstName} {staff.lastName}.
          Multiple levels can be selected to show progression.
        </p>

        <div className={styles.levels}>
          {ALL_LEVELS.map((level) => (
            <label key={level} className={styles.levelOption}>
              <input
                type="checkbox"
                checked={selectedLevels.includes(level)}
                onChange={() => toggleLevel(level)}
                className={styles.checkbox}
              />
              <div className={styles.levelInfo}>
                <span className={styles.levelName}>{level}</span>
                <span className={styles.levelDescription}>{LEVEL_DESCRIPTIONS[level]}</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSave} disabled={isLoading}>
          {isLoading ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </Modal>
  );
}
