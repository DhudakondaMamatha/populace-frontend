import { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { PermissionSelect } from '../../components/permissions';
import { usersApi, UserListItem } from '../../api/users.api';
import { PermissionLevel } from '../../models/auth.types';
import { useToastStore } from '../../stores';

interface UserEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  user: UserListItem;
}

export function UserEditModal({ isOpen, onClose, onSave, user }: UserEditModalProps) {
  const { showError } = useToastStore();
  const [permissionLevel, setPermissionLevel] = useState<PermissionLevel>(user.permissionLevel);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    if (permissionLevel === user.permissionLevel) {
      onClose();
      return;
    }

    setIsSaving(true);
    try {
      await usersApi.updatePermission(user.id, permissionLevel);
      onSave();
    } catch (err) {
      showError('Failed to update user permission');
    } finally {
      setIsSaving(false);
    }
  }

  const hasChanges = permissionLevel !== user.permissionLevel;

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: 500,
    color: '#374151',
    marginBottom: '0.5rem',
  };

  const infoStyle: React.CSSProperties = {
    backgroundColor: '#F9FAFB',
    padding: '1rem',
    borderRadius: '0.5rem',
    marginBottom: '1.5rem',
  };

  const infoLabelStyle: React.CSSProperties = {
    fontSize: '0.75rem',
    color: '#6B7280',
    marginBottom: '0.25rem',
  };

  const infoValueStyle: React.CSSProperties = {
    fontSize: '0.875rem',
    color: '#1F2937',
    fontWeight: 500,
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit User Permission"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={isSaving || !hasChanges}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <div style={infoStyle}>
        <div style={infoLabelStyle}>User</div>
        <div style={infoValueStyle}>{user.firstName} {user.lastName}</div>
        <div style={{ ...infoLabelStyle, marginTop: '0.75rem' }}>Email</div>
        <div style={infoValueStyle}>{user.email}</div>
      </div>

      <div>
        <label style={labelStyle}>Permission Level</label>
        <PermissionSelect
          value={permissionLevel}
          onChange={setPermissionLevel}
        />
      </div>
    </Modal>
  );
}
