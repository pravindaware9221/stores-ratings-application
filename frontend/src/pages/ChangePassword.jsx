import { useState } from 'react';
import api from '../api/axios';
import { validatePassword } from '../utils/validators';
import './ChangePassword.css';

function ChangePassword() {
  const [form, setForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [apiError, setApiError] = useState('');
  const [showPasswords, setShowPasswords] = useState({
    old: false,
    new: false,
    confirm: false,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    // Clear errors on change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');
    if (success) setSuccess('');
  };

  const validate = () => {
    const newErrors = {};

    if (!form.oldPassword) {
      newErrors.oldPassword = 'Current password is required.';
    }

    if (!form.newPassword) {
      newErrors.newPassword = 'New password is required.';
    } else {
      const pwError = validatePassword(form.newPassword);
      if (pwError) {
        newErrors.newPassword = pwError;
      }
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your new password.';
    } else if (form.newPassword !== form.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    if (form.oldPassword && form.newPassword && form.oldPassword === form.newPassword) {
      newErrors.newPassword = 'New password must be different from current password.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setApiError('');
    setSuccess('');

    try {
      const res = await api.put('/auth/change-password', {
        oldPassword: form.oldPassword,
        newPassword: form.newPassword,
      });
      setSuccess(res.data.message || 'Password changed successfully!');
      setForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setErrors({});
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.errors?.join(', ') ||
        'Failed to change password. Please try again.';
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  };

  const toggleVisibility = (field) => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const getPasswordStrength = (password) => {
    if (!password) return { label: '', className: '', width: '0%' };
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;

    if (score <= 2) return { label: 'Weak', className: 'strength-weak', width: '33%' };
    if (score <= 3) return { label: 'Fair', className: 'strength-fair', width: '66%' };
    return { label: 'Strong', className: 'strength-strong', width: '100%' };
  };

  const strength = getPasswordStrength(form.newPassword);

  return (
    <div className="page-container animate-fade-in">
      <div className="change-password-wrapper">
        <div className="change-password-card glass-card">
          {/* Header */}
          <div className="cp-header">
            <div className="cp-icon-wrapper">
              <div className="cp-icon">🔐</div>
            </div>
            <h2>Change Password</h2>
            <p>Secure your account with a new password</p>
          </div>

          {/* Alerts */}
          {success && (
            <div className="alert alert-success cp-alert" id="cp-success">
              <span className="cp-alert-icon">✅</span>
              {success}
            </div>
          )}
          {apiError && (
            <div className="alert alert-error cp-alert" id="cp-error">
              <span className="cp-alert-icon">❌</span>
              {apiError}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="cp-form" id="change-password-form">
            {/* Current Password */}
            <div className="form-group">
              <label htmlFor="oldPassword">Current Password</label>
              <div className="cp-input-wrapper">
                <span className="cp-field-icon">🔑</span>
                <input
                  type={showPasswords.old ? 'text' : 'password'}
                  id="oldPassword"
                  name="oldPassword"
                  value={form.oldPassword}
                  onChange={handleChange}
                  placeholder="Enter your current password"
                  className={errors.oldPassword ? 'error' : ''}
                />
                <button
                  type="button"
                  className="cp-toggle-btn"
                  onClick={() => toggleVisibility('old')}
                  aria-label="Toggle password visibility"
                >
                  {showPasswords.old ? '🙈' : '👁️'}
                </button>
              </div>
              {errors.oldPassword && <div className="form-error">{errors.oldPassword}</div>}
            </div>

            {/* New Password */}
            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <div className="cp-input-wrapper">
                <span className="cp-field-icon">🔒</span>
                <input
                  type={showPasswords.new ? 'text' : 'password'}
                  id="newPassword"
                  name="newPassword"
                  value={form.newPassword}
                  onChange={handleChange}
                  placeholder="Enter your new password"
                  className={errors.newPassword ? 'error' : ''}
                />
                <button
                  type="button"
                  className="cp-toggle-btn"
                  onClick={() => toggleVisibility('new')}
                  aria-label="Toggle password visibility"
                >
                  {showPasswords.new ? '🙈' : '👁️'}
                </button>
              </div>
              {errors.newPassword && <div className="form-error">{errors.newPassword}</div>}

              {/* Password Strength Indicator */}
              {form.newPassword && (
                <div className="cp-strength">
                  <div className="cp-strength-bar">
                    <div
                      className={`cp-strength-fill ${strength.className}`}
                      style={{ width: strength.width }}
                    ></div>
                  </div>
                  <span className={`cp-strength-label ${strength.className}`}>{strength.label}</span>
                </div>
              )}

              <div className="cp-password-rules">
                <span className={form.newPassword.length >= 8 && form.newPassword.length <= 16 ? 'rule-met' : ''}>
                  8-16 characters
                </span>
                <span className={/[A-Z]/.test(form.newPassword) ? 'rule-met' : ''}>
                  1 uppercase letter
                </span>
                <span className={/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.newPassword) ? 'rule-met' : ''}>
                  1 special character
                </span>
              </div>
            </div>

            {/* Confirm New Password */}
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <div className="cp-input-wrapper">
                <span className="cp-field-icon">🔒</span>
                <input
                  type={showPasswords.confirm ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your new password"
                  className={errors.confirmPassword ? 'error' : ''}
                />
                <button
                  type="button"
                  className="cp-toggle-btn"
                  onClick={() => toggleVisibility('confirm')}
                  aria-label="Toggle password visibility"
                >
                  {showPasswords.confirm ? '🙈' : '👁️'}
                </button>
              </div>
              {errors.confirmPassword && <div className="form-error">{errors.confirmPassword}</div>}
              {form.confirmPassword && !errors.confirmPassword && form.newPassword === form.confirmPassword && (
                <div className="cp-match-indicator">✓ Passwords match</div>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary btn-lg btn-full cp-submit"
              disabled={loading}
              id="cp-submit-btn"
            >
              {loading ? (
                <>
                  <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }}></div>
                  Changing Password...
                </>
              ) : (
                <>
                  <span>🔐</span>
                  Update Password
                </>
              )}
            </button>
          </form>

          {/* Security Tip */}
          <div className="cp-security-tip">
            <span className="cp-tip-icon">💡</span>
            <p>Use a unique password that you don't use for other accounts. A strong password includes a mix of uppercase letters, numbers, and special characters.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChangePassword;
