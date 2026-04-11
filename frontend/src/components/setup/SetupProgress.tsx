import { useLocation } from 'react-router-dom';
import { StageStatus } from '../../api/onboarding.api';
import styles from './SetupProgress.module.css';

interface SetupProgressProps {
  stages: StageStatus[];
}

// Must match frontend step order: Sites -> Roles -> Staff
const STEP_ORDER = ['SITES', 'ROLES', 'STAFF'];

// Map stage codes to their URL path segments
const CODE_TO_PATH: Record<string, string> = {
  SITES: 'sites',
  ROLES: 'roles',
  STAFF: 'staff',
};

export function SetupProgress({ stages }: SetupProgressProps) {
  const location = useLocation();
  const currentPath = location.pathname;

  const orderedStages = STEP_ORDER.map(code =>
    stages.find(s => s.code === code)
  ).filter(Boolean) as StageStatus[];

  // Check if all stages are complete
  const allComplete = orderedStages.every(s => s.completed);

  return (
    <div className={styles.progress}>
      <div className={styles.steps}>
        {orderedStages.map((stage, index) => {
          const pathSegment = CODE_TO_PATH[stage.code];
          const isActive = currentPath.includes(pathSegment);
          const stepNumber = index + 1;

          return (
            <div key={stage.code} className={styles.step}>
              {index > 0 && (
                <div
                  className={`${styles.connector} ${
                    orderedStages[index - 1]?.completed ? styles.completedConnector : ''
                  }`}
                />
              )}
              <div
                className={`${styles.stepIndicator} ${
                  stage.completed ? styles.completed : ''
                } ${isActive && !stage.completed ? styles.active : ''}`}
              >
                {stage.completed ? (
                  <CheckIcon />
                ) : (
                  <span>{stepNumber}</span>
                )}
              </div>
              <span
                className={`${styles.stepName} ${
                  isActive ? styles.stepNameActive : ''
                } ${stage.completed ? styles.stepNameCompleted : ''}`}
              >
                {stage.name}
              </span>
            </div>
          );
        })}
      </div>
      {allComplete && (
        <div className={styles.completeMessage}>
          <CheckIcon /> Setup Complete
        </div>
      )}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
