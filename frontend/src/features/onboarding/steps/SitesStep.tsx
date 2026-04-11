import { useState } from 'react';
import { useStepGuard } from '../../../hooks/useStepGuard';
import { SetupStepContainer } from '../components/SetupStepContainer';
import { SitesContent } from '../../sites/components/SitesContent';

export function SitesStep() {
  useStepGuard('SITES');

  const [siteCount, setSiteCount] = useState(0);

  return (
    <SetupStepContainer
      stepCode="SITES"
      title="Add Your Sites"
      description="Sites are the locations where your staff will work. Add at least one site to continue."
      canProceed={siteCount > 0}
    >
      <SitesContent
        showAdvancedActions={false}
        onSiteCountChange={setSiteCount}
      />
    </SetupStepContainer>
  );
}
