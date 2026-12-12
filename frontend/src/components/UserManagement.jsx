import { useState, useEffect, useCallback } from 'react';
import apiClient from '../services/api';
import { useAuth } from '../context/useAuth';
import useDebounce from '../hooks/useDebounce';
import { TableSkeletonRows } from './SkeletonUI';
import ResetUserPasswordModal from './ResetUserPasswordModal';
import ActionMenu from './ActionMenu';
import PermissionSelector from './PermissionSelector';
import {
  validateHumanName,
  validatePhoneNumber,
  validateEmailAddress,
  validatePassword,
  extractApiErrors,
  FieldError,
} from '../utils/validation';

const Icons = {
  Search: ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Shield: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  Check: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Clock: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  AlertTriangle: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  Key: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="7.5" cy="15.5" r="5.5" />
      <path d="m21 2-9.6 9.6" />
      <path d="m15.5 7.5 3 3L22 7l-3-3" />
    </svg>
  ),
  Trash: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  ),
};

export default function UserManagement() {
  const { user: currentUser, hasRole, hasPermission } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissionCatalog, setPermissionCatalog] = useState([]);
  const [roleDefaults, setRoleDefaults] = useState({});
  const [grantableKeys, setGrantableKeys] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Status/Error notification
  const [notification, setNotification] = useState(null);

  // Create User Modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: 'Password123!',
    role: 'receptionist',
    status: 'active',
    permissions: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Granular Permissions Edit Modal state
  const [permModalUser, setPermModalUser] = useState(null);
  const [permSelection, setPermSelection] = useState(null);
  const [isSavingPerms, setIsSavingPerms] = useState(false);

  // Role Assignment Modal state
  const [roleModalUser, setRoleModalUser] = useState(null);
  const [roleToAssign, setRoleToAssign] = useState('');

  // Suspension Reason Modal state
  const [suspendModalUser, setSuspendModalUser] = useState(null);
  const [suspensionReason, setSuspensionReason] = useState('');
  const [isSuspending, setIsSuspending] = useState(false);

  // Admin Password Reset Modal state
  const [passwordResetTarget, setPasswordResetTarget] = useState(null);

  const PRESET_SUSPENSION_REASONS = [
    'Facility Rule Violation',
    'Payment Dispute / Outstanding Fees',
    'Misconduct / Conduct Incident',
    'Equipment Misuse or Damage',
    'Gym Safety Policy Breach',
    'Temporary Medical Hold',
  ];

  const fetchUsers = useCallback(async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    try {
      const res = await apiClient.getUsers({
        search: debouncedSearch,
        role: selectedRole,
        status: selectedStatus,
        page,
        per_page: 10,
      });

      if (res?.data) {
        setUsers(res.data);
        setTotalPages(res.last_page || 1);
        setTotalCount(res.total || 0);
      }
    } catch (err) {
      setNotification({ type: 'danger', message: err.message || 'Failed to load users' });
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, selectedRole, selectedStatus, page]);

  // Load roles and permission catalog metadata once on mount
  useEffect(() => {
    let ignore = false;
    apiClient.getRoles()
      .then((rolesRes) => {
        if (!ignore && rolesRes) {
          if (rolesRes.roles) setRoles(rolesRes.roles);
          if (Array.isArray(rolesRes.permission_catalog)) setPermissionCatalog(rolesRes.permission_catalog);
          if (rolesRes.role_defaults) setRoleDefaults(rolesRes.role_defaults);
          if (Array.isArray(rolesRes.grantable_permissions)) setGrantableKeys(rolesRes.grantable_permissions);
        }
      })
      .catch((err) => console.warn('Could not fetch roles list:', err.message));

    return () => {
      ignore = true;
    };
  }, []);

  // Load users when search, role, status, or page changes
  useEffect(() => {
    let ignore = false;
    setTimeout(() => {
      if (!ignore) setIsLoading(true);
    }, 0);

    apiClient.getUsers({
      search: debouncedSearch,
      role: selectedRole,
      status: selectedStatus,
      page,
      per_page: 10,
    })
      .then((usersRes) => {
        if (!ignore && usersRes?.data) {
          setUsers(usersRes.data);
          setTotalPages(usersRes.last_page || 1);
          setTotalCount(usersRes.total || 0);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setNotification({ type: 'danger', message: err.message || 'Failed to load users' });
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [debouncedSearch, selectedRole, selectedStatus, page]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormErrors({});

    // Client-side domain validation
    const errors = {};
    const nameErr = validateHumanName(createForm.name, 'Full name');
    if (nameErr) errors.name = nameErr;

    const emailErr = validateEmailAddress(createForm.email, { required: true });
    if (emailErr) errors.email = emailErr;

    const phoneErr = validatePhoneNumber(createForm.phone, { required: false });
    if (phoneErr) errors.phone = phoneErr;

    const passwordErr = validatePassword(createForm.password, { required: true, isNew: true });
    if (passwordErr) errors.password = passwordErr;

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = { ...createForm };
      if (!canConfigurePermissions || ['owner', 'member'].includes(payload.role) || payload.permissions === null) {
        delete payload.permissions;
      }

      await apiClient.createUser(payload);
      setNotification({ type: 'success', message: `User "${createForm.name}" created successfully.` });
      setIsCreateOpen(false);
      setCreateForm({
        name: '',
        email: '',
        phone: '',
        password: 'Password123!',
        role: 'receptionist',
        status: 'active',
        permissions: null,
      });
      setFormErrors({});
      fetchUsers();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      const apiErrors = extractApiErrors(err);
      if (Object.keys(apiErrors).length > 0) {
        setFormErrors(apiErrors);
      }
      setNotification({ type: 'danger', message: err.message || 'Failed to create user.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (targetUser, newStatus) => {
    if (newStatus === 'suspended') {
      setSuspendModalUser(targetUser);
      setSuspensionReason(targetUser.suspension_reason || '');
      return;
    }

    try {
      await apiClient.updateUser(targetUser.id, { status: newStatus });
      setNotification({
        type: 'success',
        message: newStatus === 'active'
          ? `Account for "${targetUser.name}" reactivated successfully.`
          : `Account status for "${targetUser.name}" changed to ${newStatus}.`,
      });
      fetchUsers();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      setNotification({ type: 'danger', message: err.message || 'Status change rejected.' });
    }
  };

  const handleConfirmSuspension = async (e) => {
    e?.preventDefault();
    if (!suspendModalUser) return;
    if (!suspensionReason.trim()) {
      setNotification({
        type: 'danger',
        message: 'Please provide a clear reason for suspension so the front desk can explain it to the user.',
      });
      return;
    }

    setIsSuspending(true);
    try {
      await apiClient.updateUser(suspendModalUser.id, {
        status: 'suspended',
        suspension_reason: suspensionReason.trim(),
      });
      setNotification({
        type: 'success',
        message: `Account for "${suspendModalUser.name}" suspended. Reason logged for Reception dashboard.`,
      });
      setSuspendModalUser(null);
      setSuspensionReason('');
      fetchUsers();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      setNotification({ type: 'danger', message: err.message || 'Failed to suspend user.' });
    } finally {
      setIsSuspending(false);
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (!window.confirm(`Are you sure you want to delete account for "${targetUser.name}"?`)) {
      return;
    }
    try {
      await apiClient.deleteUser(targetUser.id);
      setNotification({ type: 'success', message: `Account "${targetUser.name}" deleted.` });
      fetchUsers();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      setNotification({ type: 'danger', message: err.message || 'Could not delete user.' });
    }
  };

  const handleAssignRole = async (e) => {
    e.preventDefault();
    if (!roleModalUser || !roleToAssign) return;

    try {
      await apiClient.assignRole(roleModalUser.id, roleToAssign);
      setNotification({
        type: 'success',
        message: `Role "${roleToAssign}" granted to ${roleModalUser.name}.`,
      });
      setRoleModalUser(null);
      setRoleToAssign('');
      fetchUsers();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      setNotification({ type: 'danger', message: err.message || 'Role assignment failed.' });
    }
  };

  const handleRemoveRole = async (targetUser, roleName) => {
    if (!window.confirm(`Revoke role "${roleName}" from ${targetUser.name}?`)) {
      return;
    }
    try {
      await apiClient.removeRole(targetUser.id, roleName);
      setNotification({
        type: 'success',
        message: `Role "${roleName}" revoked from ${targetUser.name}.`,
      });
      fetchUsers();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      setNotification({ type: 'danger', message: err.message || 'Role removal failed.' });
    }
  };

  const isOwner = hasRole('owner');
  const isAdmin = hasRole('admin');
  const canManageUsers = isOwner || hasPermission('users.manage');
  const canConfigurePermissions = isOwner || (isAdmin && hasPermission('users.permissions'));

  const handleOpenPermissionsModal = (targetUser) => {
    const primaryTargetRole = targetUser?.roles?.[0]?.name || targetUser?.primary_role || 'receptionist';
    const currentPerms = Array.isArray(targetUser?.permissions)
      ? targetUser.permissions
      : (roleDefaults[primaryTargetRole] || []);
    setPermModalUser(targetUser);
    setPermSelection(currentPerms);
  };

  const handleSaveUserPermissions = async (nextPermissions = permSelection) => {
    if (!permModalUser) return;
    setIsSavingPerms(true);
    try {
      const res = await apiClient.updateUserPermissions(permModalUser.id, nextPermissions);
      setNotification({
        type: 'success',
        message: res?.message || `Permissions updated for ${permModalUser.name}.`,
      });
      setPermModalUser(null);
      setPermSelection(null);
      fetchUsers();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      setNotification({ type: 'danger', message: err.message || 'Failed to update permissions.' });
    } finally {
      setIsSavingPerms(false);
    }
  };

  return (
    <div className="user-management-section">
      <div className="section-toolbar">
        <div>
          <h3>User & Staff Directory</h3>
          <span className="text-muted">Total accounts registered: {totalCount}</span>
        </div>

        {canManageUsers && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setIsCreateOpen(true)}
          >
            + Add New User
          </button>
        )}
      </div>

      {notification && (
        <div className={`alert alert-${notification.type}`} role="alert">
          <span>{notification.type === 'danger' ? '⚠️' : '✓'} {notification.message}</span>
          <button
            type="button"
            className="btn-dismiss"
            onClick={() => setNotification(null)}
          >
            ×
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        <div className="search-bar-wrapper" style={{ flex: '1 1 240px', position: 'relative' }}>
          <input
            type="text"
            className="form-input search-input-field"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            style={{
              paddingLeft: 36,
              paddingRight: search ? 34 : 14,
              width: '100%',
              height: 42,
              minHeight: 42,
              boxSizing: 'border-box',
              fontSize: 13.5,
              borderRadius: 8,
            }}
          />
          {search && (
            <button
              type="button"
              onClick={() => { setSearch(''); setPage(1); }}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--gym-text-muted, #94a3b8)',
                fontSize: 15,
                padding: '4px 6px',
                borderRadius: 4,
                lineHeight: 1,
              }}
              title="Clear search"
            >
              ✕
            </button>
          )}
          <span
            className="search-bar-icon"
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              display: 'flex',
              alignItems: 'center',
              pointerEvents: 'none',
            }}
          >
            <Icons.Search size={15} />
          </span>
        </div>

        <select
          className="form-control filter-select"
          value={selectedRole}
          onChange={(e) => {
            setSelectedRole(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Roles</option>
          {roles.map((r) => (
            <option key={r.id} value={r.name}>
              {r.display_name}
            </option>
          ))}
        </select>

        <select
          className="form-control filter-select"
          value={selectedStatus}
          onChange={(e) => {
            setSelectedStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="table-wrapper">
        <table className="gym-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Contact</th>
              <th>Assigned Roles</th>
              <th>Account Status</th>
              <th>Registered</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <TableSkeletonRows rows={7} columns={6} />
            ) : users.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-4 text-muted">
                  No users found matching current filters.
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const userRoles = u.roles || [];
                const roleNames = userRoles.map((r) => r.name);
                const isTargetOwner = roleNames.includes('owner');
                const isTargetAdmin = roleNames.includes('admin');
                const canModifyTarget = isOwner || (canManageUsers && isAdmin && !isTargetOwner && !isTargetAdmin);
                const canEditTargetPermissions = canConfigurePermissions
                  && u.id !== currentUser?.id
                  && (isOwner || (!isTargetOwner && !isTargetAdmin));

                return (
                  <tr key={u.id} className={u.id === currentUser?.id ? 'row-current-user' : ''}>
                    <td>
                      <div className="user-info-cell">
                        <div className="user-avatar-sm">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{u.name}</strong>
                          {u.id === currentUser?.id && (
                            <span className="badge badge-you">You</span>
                          )}
                          <div className="text-muted text-sm">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{u.phone || '—'}</td>
                    <td>
                      <div className="roles-pill-group">
                        {userRoles.map((r) => (
                          <span key={r.id} className={`role-pill role-pill-${r.name}`}>
                            {r.display_name}
                            {canModifyTarget && userRoles.length > 1 && (
                              <button
                                type="button"
                                className="btn-remove-role"
                                onClick={() => handleRemoveRole(u, r.name)}
                                title={`Revoke ${r.display_name}`}
                              >
                                ×
                              </button>
                            )}
                          </span>
                        ))}
                        {u.has_custom_permissions && !isTargetOwner && (
                          <span
                            className="perm-tag tag-amber"
                            title="This user has customized granular permissions"
                          >
                            Custom Access ({Array.isArray(u.permissions) ? u.permissions.length : 0})
                          </span>
                        )}
                        {canModifyTarget && (
                          <button
                            type="button"
                            className="btn-add-role-tiny"
                            onClick={() => {
                              setRoleModalUser(u);
                              setRoleToAssign('');
                            }}
                            title="Assign additional role"
                          >
                            + Role
                          </button>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`status-tag status-${u.status}`}>
                        {u.status}
                      </span>
                      {u.status === 'suspended' && u.suspension_reason && (
                        <span
                          style={{
                            display: 'block',
                            fontSize: 11,
                            color: '#ef4444',
                            fontWeight: 600,
                            marginTop: 3,
                            maxWidth: 160,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                          title={`Reason: ${u.suspension_reason}`}
                        >
                          ⚠️ {u.suspension_reason}
                        </span>
                      )}
                    </td>
                    <td className="text-sm text-muted">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="text-right">
                      <ActionMenu
                        ariaLabel={`Actions for ${u.name}`}
                        title="Account Actions"
                        items={[
                          canEditTargetPermissions && {
                            id: 'edit-permissions',
                            label: 'Configure Permissions',
                            icon: <Icons.Shield size={14} />,
                            onClick: () => handleOpenPermissionsModal(u),
                          },
                          canModifyTarget && u.id !== currentUser?.id && u.status !== 'active' && {
                            id: 'set-active',
                            label: 'Set Status: Active',
                            icon: <Icons.Check size={14} />,
                            tone: 'success',
                            dividerBefore: canEditTargetPermissions,
                            onClick: () => handleStatusChange(u, 'active'),
                          },
                          canModifyTarget && u.id !== currentUser?.id && u.status !== 'inactive' && {
                            id: 'set-inactive',
                            label: 'Set Status: Inactive',
                            icon: <Icons.Clock size={14} />,
                            tone: 'warning',
                            onClick: () => handleStatusChange(u, 'inactive'),
                          },
                          canModifyTarget && u.id !== currentUser?.id && u.status !== 'suspended' && {
                            id: 'set-suspended',
                            label: 'Suspend Account',
                            icon: <Icons.AlertTriangle size={14} />,
                            tone: 'warning',
                            onClick: () => handleStatusChange(u, 'suspended'),
                          },
                          (isOwner || (canManageUsers && isAdmin && !isTargetOwner && (!isTargetAdmin || u.id === currentUser?.id))) && {
                            id: 'reset-password',
                            label: 'Reset Password',
                            icon: <Icons.Key size={14} />,
                            dividerBefore: u.id !== currentUser?.id,
                            onClick: () =>
                              setPasswordResetTarget({
                                userId: u.id,
                                name: u.name,
                                email: u.email,
                                subtitle: u.email,
                              }),
                          },
                          canModifyTarget && u.id !== currentUser?.id && {
                            id: 'delete-user',
                            label: 'Delete User',
                            icon: <Icons.Trash size={14} />,
                            tone: 'danger',
                            dividerBefore: true,
                            onClick: () => handleDeleteUser(u),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination-controls">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next →
          </button>
        </div>
      )}

      {/* Create User Modal */}
      {isCreateOpen && (
        <div className="modal-backdrop" onClick={() => setIsCreateOpen(false)}>
          <div
            className={`modal-card ${canConfigurePermissions && !['owner', 'member'].includes(createForm.role) ? 'modal-wide-xl' : 'modal-wide-lg'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div className="renew-header-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <line x1="19" y1="8" x2="19" y2="14" />
                    <line x1="22" y1="11" x2="16" y2="11" />
                  </svg>
                </div>
                <div>
                  <h3 className="renew-header-title">Create New User Account</h3>
                  <div className="renew-header-sub">
                    Provision staff credentials and select exact module permissions
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsCreateOpen(false)}
                aria-label="Close modal"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="modal-form">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns:
                    canConfigurePermissions && !['owner', 'member'].includes(createForm.role)
                      ? 'minmax(300px, 370px) minmax(0, 1fr)'
                      : '1fr 1fr',
                  gap: 18,
                  alignItems: 'start',
                }}
              >
                <div className="modal-col">
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Full Name *</label>
                    <input
                      type="text"
                      required
                      className={`form-control ${formErrors.name ? 'input-has-error' : ''}`}
                      placeholder="Enter staff full name"
                      value={createForm.name}
                      onChange={(e) => {
                        setCreateForm({ ...createForm, name: e.target.value });
                        if (formErrors.name) setFormErrors({ ...formErrors, name: null });
                      }}
                    />
                    <FieldError error={formErrors.name} />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Email Address *</label>
                    <input
                      type="email"
                      required
                      className={`form-control ${formErrors.email ? 'input-has-error' : ''}`}
                      placeholder="Enter staff email address"
                      value={createForm.email}
                      onChange={(e) => {
                        setCreateForm({ ...createForm, email: e.target.value });
                        if (formErrors.email) setFormErrors({ ...formErrors, email: null });
                      }}
                    />
                    <FieldError error={formErrors.email} />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Phone Number (Optional)</label>
                    <input
                      type="text"
                      className={`form-control ${formErrors.phone ? 'input-has-error' : ''}`}
                      placeholder="e.g. 0911223344 or +251911223344"
                      value={createForm.phone}
                      onChange={(e) => {
                        setCreateForm({ ...createForm, phone: e.target.value });
                        if (formErrors.phone) setFormErrors({ ...formErrors, phone: null });
                      }}
                    />
                    <FieldError error={formErrors.phone} />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Temporary Password *</label>
                    <input
                      type="text"
                      required
                      minLength={8}
                      className={`form-control ${formErrors.password ? 'input-has-error' : ''}`}
                      value={createForm.password}
                      onChange={(e) => {
                        setCreateForm({ ...createForm, password: e.target.value });
                        if (formErrors.password) setFormErrors({ ...formErrors, password: null });
                      }}
                    />
                    <FieldError error={formErrors.password} />
                  </div>

                  <div className="form-row-2">
                    <div className="form-group" style={{ margin: 0 }}>
                      <label>Assign Role</label>
                      <select
                        className="form-control"
                        value={createForm.role}
                        onChange={(e) =>
                          setCreateForm({
                            ...createForm,
                            role: e.target.value,
                            permissions: null,
                          })
                        }
                      >
                        {roles
                          .filter((r) => isOwner || !['owner', 'admin'].includes(r.name))
                          .map((r) => (
                            <option key={r.id} value={r.name}>
                              {r.display_name}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="form-group" style={{ margin: 0 }}>
                      <label>Status</label>
                      <select
                        className="form-control"
                        value={createForm.status}
                        onChange={(e) => setCreateForm({ ...createForm, status: e.target.value })}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </div>
                  </div>
                </div>

                {canConfigurePermissions && !['owner', 'member'].includes(createForm.role) ? (
                  <div className="modal-col" style={{ gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label style={{ fontSize: 12, fontWeight: 700, margin: 0 }}>
                        Module Permissions ({createForm.role === 'admin' ? 'Admin Scope' : createForm.role === 'trainer' ? 'Coach Scope' : 'Front Desk Scope'})
                      </label>
                    </div>
                    <PermissionSelector
                      catalog={permissionCatalog}
                      roleDefaults={roleDefaults}
                      grantableKeys={grantableKeys}
                      targetRole={createForm.role}
                      value={createForm.permissions}
                      onChange={(nextKeys, meta) =>
                        setCreateForm((prev) => ({
                          ...prev,
                          permissions: meta?.resetToDefault ? null : nextKeys,
                        }))
                      }
                      compact
                      isActorOwner={isOwner}
                    />
                  </div>
                ) : (
                  <div className="modal-col">
                    <PermissionSelector
                      catalog={permissionCatalog}
                      roleDefaults={roleDefaults}
                      grantableKeys={grantableKeys}
                      targetRole={createForm.role}
                      value={null}
                      onChange={() => {}}
                      isActorOwner={isOwner}
                    />
                  </div>
                )}
              </div>

              <div className="renew-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsCreateOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="renew-btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Configure User Permissions Modal */}
      {permModalUser && (
        <div className="modal-backdrop" onClick={() => !isSavingPerms && setPermModalUser(null)}>
          <div className="modal-card modal-wide-xl" onClick={(e) => e.stopPropagation()}>
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div className="renew-header-icon">
                  <Icons.Shield size={18} />
                </div>
                <div>
                  <h3 className="renew-header-title">Configure Permissions: {permModalUser.name}</h3>
                  <div className="renew-header-sub">
                    Choose what <strong>{permModalUser.name}</strong> ({permModalUser.roles?.[0]?.display_name || 'Staff'}) can and cannot do across GymCore
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => !isSavingPerms && setPermModalUser(null)}
                aria-label="Close modal"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <PermissionSelector
              catalog={permissionCatalog}
              roleDefaults={roleDefaults}
              grantableKeys={grantableKeys}
              targetRole={permModalUser.roles?.[0]?.name || 'receptionist'}
              value={permSelection}
              onChange={(nextKeys) => setPermSelection(nextKeys)}
              compact
              disabled={isSavingPerms}
              isActorOwner={isOwner}
            />

            <div className="renew-modal-footer" style={{ justifyContent: 'space-between' }}>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={isSavingPerms}
                onClick={() => handleSaveUserPermissions(null)}
              >
                Restore Standard Role Defaults
              </button>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPermModalUser(null)}
                  disabled={isSavingPerms}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="renew-btn-primary"
                  disabled={isSavingPerms}
                  onClick={() => handleSaveUserPermissions(permSelection || [])}
                >
                  {isSavingPerms ? 'Saving...' : 'Save Permissions'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Role Assignment Modal */}
      {roleModalUser && (
        <div className="modal-backdrop" onClick={() => setRoleModalUser(null)}>
          <div className="modal-card" style={{ maxWidth: 620, width: 'min(94vw, 620px)' }} onClick={(e) => e.stopPropagation()}>
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div className="renew-header-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
                <div>
                  <h3 className="renew-header-title">Assign Role to {roleModalUser.name}</h3>
                  <div className="renew-header-sub">
                    Select an additional role to grant system capabilities
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setRoleModalUser(null)}
                aria-label="Close modal"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAssignRole} className="modal-form">
              <div className="form-group">
                <label>Role</label>
                <select
                  required
                  className="form-control"
                  value={roleToAssign}
                  onChange={(e) => setRoleToAssign(e.target.value)}
                >
                  <option value="">-- Choose a Role --</option>
                  {roles
                    .filter((r) => isOwner || r.name !== 'owner')
                    .filter((r) => !(roleModalUser.roles || []).some((ur) => ur.name === r.name))
                    .map((r) => (
                      <option key={r.id} value={r.name}>
                        {r.display_name} — {r.description}
                      </option>
                    ))}
                </select>
              </div>

              <div className="renew-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRoleModalUser(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="renew-btn-primary"
                  disabled={!roleToAssign}
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Suspension Reason Definition Modal */}
      {suspendModalUser && (
        <div className="modal-backdrop" onClick={() => !isSuspending && setSuspendModalUser(null)}>
          <div className="modal-card modal-wide-lg" onClick={(e) => e.stopPropagation()}>
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div
                  className="renew-header-icon"
                  style={{
                    background: 'rgba(220, 38, 38, 0.14)',
                    borderColor: 'rgba(220, 38, 38, 0.3)',
                    color: '#dc2626',
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                  </svg>
                </div>
                <div>
                  <h3 className="renew-header-title" style={{ color: '#ef4444' }}>Suspend Account</h3>
                  <div className="renew-header-sub">
                    <strong>{suspendModalUser.name}</strong> ({suspendModalUser.email})
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSuspendModalUser(null)}
                aria-label="Close modal"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleConfirmSuspension}>
              <div className="modal-grid-2">
                <div className="modal-col">
                  <div style={{ background: 'rgba(230, 124, 0, 0.08)', border: '1px solid rgba(230, 124, 0, 0.28)', borderRadius: 10, padding: '12px 14px', fontSize: 12.5, lineHeight: 1.45 }}>
                    <strong>Receptionist & Login Block:</strong> Suspending immediately blocks login and turnstile access, and syncs this reason to the <strong>Reception Dashboard</strong> and <strong>Alerts</strong> feed.
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                      Quick Preset Reasons
                    </label>
                    <div className="modal-chip-row">
                      {PRESET_SUSPENSION_REASONS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setSuspensionReason(preset)}
                          className={`modal-chip danger ${suspensionReason === preset ? 'active' : ''}`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="modal-col">
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 0 }}>
                    Reason for Suspension <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    className="form-control"
                    value={suspensionReason}
                    onChange={(e) => setSuspensionReason(e.target.value)}
                    placeholder="Clearly explain the reason for suspension..."
                    style={{ width: '100%', minHeight: 112, borderRadius: 9, padding: 10, fontSize: 13, resize: 'none' }}
                  />
                </div>
              </div>

              <div className="renew-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSuspendModalUser(null)}
                  disabled={isSuspending}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSuspending || !suspensionReason.trim()}
                  className="btn btn-danger"
                  style={{ fontWeight: 700 }}
                >
                  {isSuspending ? 'Suspending...' : 'Confirm Suspension'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {passwordResetTarget && (
        <ResetUserPasswordModal
          key={passwordResetTarget.userId}
          targetUser={passwordResetTarget}
          onClose={() => setPasswordResetTarget(null)}
          onSuccess={(msg) => setNotification({ type: 'success', message: msg })}
        />
      )}
    </div>
  );
}
