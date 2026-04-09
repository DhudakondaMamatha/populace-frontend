import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useOnboardingStore } from '../../stores';
import { getStepPath } from '../../hooks/useStepGuard';
import styles from './SetupPage.module.css';

// Strict display order: Sites -> Roles -> Staff
const DISPLAY_ORDER = ['SITES', 'ROLES', 'STAFF'];

const STAGE_LABELS: Record<string, string> = {
  SITES: 'Create Sites',
  ROLES: 'Create Roles',
  STAFF: 'Add Staff',
};

export function SetupPage() {
  const navigate = useNavigate();
  const { status, isLoading, fetchStatus } = useOnboardingStore();

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    if (status?.isComplete) {
      navigate('/dashboard', { replace: true });
    }
  }, [status, navigate]);

  if (isLoading || !status) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  // Sort stages by display order
  const sortedStages = DISPLAY_ORDER.map((code) => {
    const stage = status.stages.find((s) => s.code === code);
    return {
      code,
      name: STAGE_LABELS[code] || code,
      completed: stage?.completed ?? false,
      message: stage?.message ?? '',
    };
  });

  const completedCount = sortedStages.filter((s) => s.completed).length;

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Welcome to Populace</h1>
        <p className={styles.subtitle}>
          Complete these steps to get started
        </p>

        <div className={styles.progress}>
          <span>{completedCount} of {sortedStages.length} complete</span>
        </div>

        <div className={styles.stages}>
          {sortedStages.map((stage, index) => (
            <StageItem
              key={stage.code}
              stepNumber={index + 1}
              code={stage.code}
              name={stage.name}
              completed={stage.completed}
              message={stage.message}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface StageItemProps {
  stepNumber: number;
  code: string;
  name: string;
  completed: boolean;
  message: string;
}

function StageItem({ stepNumber, code, name, completed, message }: StageItemProps) {
  const linkPath = getStepPath(code);

  return (
    <div className={styles.stage}>
      <div className={styles.stageIcon}>
        {completed ? '✓' : stepNumber}
      </div>
      <div className={styles.stageContent}>
        <div className={styles.stageName}>{name}</div>
        <div className={styles.stageMessage}>{message}</div>
      </div>
      <Link to={linkPath} className={styles.stageLink}>
        {completed ? 'View' : 'Add'}
      </Link>
    </div>
  );
}
