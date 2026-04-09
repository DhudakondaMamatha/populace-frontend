import { useState } from 'react';
import { useStepGuard } from '../../../hooks/useStepGuard';
import { SetupStepContainer } from '../components/SetupStepContainer';
import { RolesContent } from '../../roles/components/RolesContent';

export function RolesStep() {
  useStepGuard('ROLES');

  const [roleCount, setRoleCount] = useState(0);

  return (
    <SetupStepContainer
      stepCode="ROLES"
      title="Define Your Roles"
      description="Roles define the types of positions in your organization. Add at least one role to continue."
      canProceed={roleCount > 0}
    >
      <RolesContent onRoleCountChange={setRoleCount} />
    </SetupStepContainer>
  );
}
