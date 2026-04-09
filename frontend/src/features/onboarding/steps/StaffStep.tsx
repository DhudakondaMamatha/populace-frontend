import { useState } from 'react';
import { useStepGuard } from '../../../hooks/useStepGuard';
import { SetupStepContainer } from '../components/SetupStepContainer';
import { StaffPage } from '../../../pages/StaffPage/StaffPage';

export function StaffStep() {
  useStepGuard('STAFF');

  const [staffCount, setStaffCount] = useState(0);

  return (
    <SetupStepContainer
      stepCode="STAFF"
      title="Add Your Staff"
      description="Add staff members who will be assigned to shifts. You can add them individually or use bulk upload."
      canProceed={staffCount > 0}
      isLastStep={true}
    >
      <StaffPage
        mode="onboarding"
        onStaffCountChange={setStaffCount}
      />
    </SetupStepContainer>
  );
}
