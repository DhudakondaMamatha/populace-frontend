import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AdminOnly } from '../AdminOnly';

let mockUser: { permissionLevel: string } | null = null;

vi.mock('../../../stores/auth.store', () => ({
  useAuthStore: () => ({
    user: mockUser,
  }),
}));

vi.mock('../../../utils/permissions', () => ({
  isAdmin: (user: { permissionLevel: string } | null) =>
    user?.permissionLevel === 'ADMIN',
}));

describe('AdminOnly', () => {
  beforeEach(() => {
    mockUser = null;
  });

  it('renders children for ADMIN users', () => {
    mockUser = { permissionLevel: 'ADMIN' };
    render(
      <AdminOnly>
        <div>Admin Content</div>
      </AdminOnly>
    );

    expect(screen.getByText('Admin Content')).toBeInTheDocument();
  });

  it('hides children for non-admin users', () => {
    mockUser = { permissionLevel: 'VIEWER' };
    render(
      <AdminOnly>
        <div>Admin Content</div>
      </AdminOnly>
    );

    expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
  });

  it('hides children when no user logged in', () => {
    mockUser = null;
    render(
      <AdminOnly>
        <div>Admin Content</div>
      </AdminOnly>
    );

    expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
  });

  it('renders fallback for non-admin users', () => {
    mockUser = { permissionLevel: 'MANAGER' };
    render(
      <AdminOnly fallback={<div>No Access</div>}>
        <div>Admin Content</div>
      </AdminOnly>
    );

    expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
    expect(screen.getByText('No Access')).toBeInTheDocument();
  });

  it('renders fallback for null user', () => {
    mockUser = null;
    render(
      <AdminOnly fallback={<div>Please Login</div>}>
        <div>Secret</div>
      </AdminOnly>
    );

    expect(screen.queryByText('Secret')).not.toBeInTheDocument();
    expect(screen.getByText('Please Login')).toBeInTheDocument();
  });

  it('does not render fallback for admin users', () => {
    mockUser = { permissionLevel: 'ADMIN' };
    render(
      <AdminOnly fallback={<div>No Access</div>}>
        <div>Admin Content</div>
      </AdminOnly>
    );

    expect(screen.getByText('Admin Content')).toBeInTheDocument();
    expect(screen.queryByText('No Access')).not.toBeInTheDocument();
  });

  it('renders null fallback by default for non-admin', () => {
    mockUser = { permissionLevel: 'EXECUTOR' };
    const { container } = render(
      <AdminOnly>
        <div>Hidden</div>
      </AdminOnly>
    );

    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
    expect(container.innerHTML).toBe('');
  });
});
