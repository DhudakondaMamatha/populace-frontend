import { ReactNode, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOnboardingStore } from '../../../stores';
import { onboardingApi } from '../../../api/onboarding.api';
import { getNextStepPath, getPreviousStepPath } from '../../../hooks/useStepGuard';
import { Button } from '../../../components/ui/Button';
import styles from './SetupStepContainer.module.css';

interface SetupStepContainerProps {
  stepCode: string;
  title: string;
  description: string;
  children: ReactNode;
  canProceed: boolean;
  isLastStep?: boolean;
}

export function SetupStepContainer({
  stepCode,
  title,
  description,
  children,
  canProceed,
  isLastStep = false,
}: SetupStepContainerProps) {
  const navigate = useNavigate();
  const { refreshStatus } = useOnboardingStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [incompleteStages, setIncompleteStages] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<string | null>(null);

  const previousPath = getPreviousStepPath(stepCode);
  const nextPath = getNextStepPath(stepCode);

  const handleProceed = async () => {
    setIsProcessing(true);
    setIncompleteStages([]);
    setErrorMessage(null);
    setDebugInfo('Button clicked, calling API...');

    try {
      if (isLastStep) {
        // For the last step, call API directly to check completion status
        let status;
        try {
          status = await onboardingApi.refreshStatus();
          setDebugInfo(`API returned: isComplete=${status.isComplete}, stages=${status.stages.length}`);
        } catch (apiErr) {
          // API call failed
          setErrorMessage(`API Error: ${apiErr instanceof Error ? apiErr.message : 'Failed to check status'}`);
          setDebugInfo('API call failed');
          setIsProcessing(false);
          return;
        }

        if (status.isComplete) {
          // All stages complete - update store and navigate to dashboard
          setDebugInfo('Status complete, navigating to dashboard...');
          await refreshStatus();
          navigate('/dashboard', { replace: true });
        } else {
          // Extract incomplete stages and show feedback
          const incomplete = status.stages
            .filter((stage) => !stage.completed)
            .map((stage) => stage.name);

          setDebugInfo(`Incomplete stages: ${incomplete.join(', ')}`);
          setIncompleteStages(incomplete.length > 0 ? incomplete : ['Unknown incomplete stage']);
          setIsProcessing(false);
        }
        return;
      }

      // For non-last steps, refresh and navigate to next
      await refreshStatus();
      if (nextPath) {
        navigate(nextPath);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setErrorMessage(message);
      setDebugInfo(`Error: ${message}`);
      setIsProcessing(false);
    }
  };

  const handleBack = () => {
    if (previousPath) {
      navigate(previousPath);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.description}>{description}</p>
      </div>

      <div className={styles.content}>
        {children}
      </div>

      {/* Incomplete stages feedback */}
      {incompleteStages.length > 0 && (
        <div className={styles.incompleteWarning}>
          <div className={styles.warningIcon}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div className={styles.warningContent}>
            <p className={styles.warningTitle}>Setup incomplete</p>
            <p className={styles.warningText}>
              Please complete the following steps before proceeding:
            </p>
            <ul className={styles.incompleteList}>
              {incompleteStages.map((stage) => (
                <li key={stage}>{stage}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Debug info - temporary */}
      {debugInfo && (
        <div style={{ padding: '12px', margin: '0 2rem 1rem', background: '#E0E7FF', border: '1px solid #6366F1', borderRadius: '8px', fontSize: '14px', color: '#3730A3' }}>
          Debug: {debugInfo}
        </div>
      )}

      {/* Error message */}
      {errorMessage && (
        <div className={styles.errorMessage}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          <span>{errorMessage}</span>
        </div>
      )}

      <div className={styles.footer}>
        <div className={styles.footerLeft}>
          {previousPath && (
            <Button variant="secondary" onClick={handleBack} disabled={isProcessing}>
              Back
            </Button>
          )}
        </div>
        <div className={styles.footerRight}>
          <Button
            variant="primary"
            onClick={handleProceed}
            disabled={!canProceed || isProcessing}
          >
            {isProcessing ? (
              <span className={styles.buttonLoading}>
                <span className={styles.spinner} />
                {isLastStep ? 'Completing...' : 'Processing...'}
              </span>
            ) : (
              isLastStep ? 'Complete Setup' : 'Proceed to Next Step'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
