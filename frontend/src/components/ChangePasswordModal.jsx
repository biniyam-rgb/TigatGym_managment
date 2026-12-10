import { useState } from 'react';
import { useAuth } from '../context/useAuth';

export default function ChangePasswordModal({ isOpen, onClose }) {
  const { changePassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (newPassword !== newPasswordConfirmation) {
      setErrorMessage('New password confirmation does not match.');
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await changePassword(currentPassword, newPassword, newPasswordConfirmation);
      setSuccessMessage(res.message || 'Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirmation('');
      setTimeout(() => {
        onClose();
        setSuccessMessage('');
      }, 1500);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide-md" onClick={(e) => e.stopPropagation()}>
        <div className="renew-modal-header">
          <div className="renew-header-left">
            <div className="renew-header-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <div>
              <h3 className="renew-header-title">Change Account Password</h3>
              <div className="renew-header-sub">Update your login credentials safely</div>
            </div>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} disabled={isLoading} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {errorMessage && (
          <div className="alert alert-danger" style={{ marginBottom: 14 }}>
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="alert alert-success" style={{ marginBottom: 14 }}>
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="modal-grid-2">
            <div className="modal-col">
              <div className="form-group" style={{ margin: 0 }}>
                <label htmlFor="current-pass">Current Password</label>
                <input
                  id="current-pass"
                  type="password"
                  required
                  className="form-control"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  disabled={isLoading}
                />
              </div>

              <div className="freeze-policy-note">
                Choose a strong password of at least 8 characters combining letters, numbers, or symbols.
              </div>
            </div>

            <div className="modal-col">
              <div className="form-group" style={{ margin: 0 }}>
                <label htmlFor="new-pass">New Password (min. 8 characters)</label>
                <input
                  id="new-pass"
                  type="password"
                  required
                  minLength={8}
                  className="form-control"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={isLoading}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label htmlFor="confirm-pass">Confirm New Password</label>
                <input
                  id="confirm-pass"
                  type="password"
                  required
                  minLength={8}
                  className="form-control"
                  value={newPasswordConfirmation}
                  onChange={(e) => setNewPasswordConfirmation(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>
          </div>

          <div className="renew-modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="renew-btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Updating...' : 'Save New Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
