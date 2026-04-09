import { useEffect, useState, useCallback } from 'react';
import { useAuthStore, useToastStore } from '../../stores';
import { PageLoading } from '../../components/feedback/PageLoading';
import { ErrorMessage } from '../../components/feedback/ErrorMessage';
import { EmptyState } from '../../components/feedback/EmptyState';
import { PermissionBadge } from '../../components/permissions';
import { UserEditModal } from './UserEditModal';
import { usersApi, UserListItem } from '../../api/users.api';
import { isAdmin } from '../../utils/permissions';
import styles from './UsersPage.module.css';

export function UsersPage() {
  const { user: currentUser } = useAuthStore();
  const { showSuccess } = useToastStore();

  const [users, setUsers] = useState<UserListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserListItem | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await usersApi.list();
      setUsers(data);
    } catch (err) {
      setError('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  function handleEditClick(user: UserListItem) {
    setSelectedUser(user);
    setIsEditModalOpen(true);
  }

  async function handleSave() {
    showSuccess('User updated successfully');
    setIsEditModalOpen(false);
    fetchUsers();
  }

  function formatLastLogin(dateStr: string | null): string {
    if (!dateStr) return 'Never';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  if (!isAdmin(currentUser)) {
    return (
      <div className={styles.page}>
        <ErrorMessage message="You do not have permission to view this page" />
      </div>
    );
  }

  if (isLoading) return <PageLoading />;
  if (error) return <ErrorMessage message={error} onRetry={fetchUsers} />;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Users</h1>
          <p className={styles.subtitle}>Manage user permissions and access levels</p>
        </div>
      </div>

      {users.length === 0 ? (
        <EmptyState message="No users found" />
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>User</th>
                <th>Permission</th>
                <th>Status</th>
                <th>Last Login</th>
                <th className={styles.actionsHeader}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isSelf = user.id === currentUser?.id;
                return (
                  <tr key={user.id} className={isSelf ? styles.currentUser : ''}>
                    <td>
                      <div className={styles.userName}>
                        {user.firstName} {user.lastName}
                        {isSelf && <span className={styles.selfBadge}>You</span>}
                      </div>
                      <div className={styles.userEmail}>{user.email}</div>
                    </td>
                    <td>
                      <PermissionBadge level={user.permissionLevel} />
                    </td>
                    <td>
                      <span className={user.active ? styles.active : styles.inactive}>
                        {user.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className={styles.lastLogin}>
                      {formatLastLogin(user.lastLoginAt)}
                    </td>
                    <td className={styles.actions}>
                      <button
                        className={styles.actionButton}
                        onClick={() => handleEditClick(user)}
                        title="Edit user"
                        disabled={isSelf}
                      >
                        <EditIcon />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedUser && (
        <UserEditModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleSave}
          user={selectedUser}
        />
      )}
    </div>
  );
}

function EditIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}
