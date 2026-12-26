import React, { useState, useEffect } from 'react';
import { User, Sparkles, X, Check, ArrowRight, Shield, AlertCircle } from 'lucide-react';

export default function UserProfileModal({
  isOpen,
  onClose,
  profile,
  onSaveProfile,
  onNavigateToPersonalized,
}) {
  const [formData, setFormData] = useState(profile);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setFormData(profile);
    setValidationError('');
    setSavedSuccess(false);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, profile, onClose]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSavedSuccess(false);
    setValidationError('');
  };

  const validateAndNormalize = () => {
    const parsedAge = Number(formData.age);
    if (!Number.isFinite(parsedAge) || parsedAge < 18 || parsedAge > 55) {
      setValidationError('Please enter a valid age between 18 and 55 years.');
      return null;
    }
    if (!String(formData.degree || '').trim()) {
      setValidationError('Please enter your degree or stream specialization.');
      return null;
    }
    if (!String(formData.home_state || '').trim()) {
      setValidationError('Please enter your home state / domicile.');
      return null;
    }
    return {
      ...formData,
      age: Math.floor(parsedAge),
      degree: String(formData.degree).trim(),
      home_state: String(formData.home_state).trim(),
    };
  };

  const handleSave = (e) => {
    e.preventDefault();
    const normalized = validateAndNormalize();
    if (!normalized) return;

    onSaveProfile(normalized);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleSaveAndExplore = (e) => {
    e.preventDefault();
    const normalized = validateAndNormalize();
    if (!normalized) return;

    onSaveProfile(normalized);
    onClose();
    onNavigateToPersonalized(normalized);
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="profile-modal-title">
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640 }}>
        {/* Modal Header */}
        <div
          style={{
            padding: 'var(--space-3)',
            borderBottom: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--surface-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 'var(--radius-full)',
                background: 'var(--color-info-bg)',
                color: 'var(--cta)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <User size={22} />
            </div>
            <div>
              <h2 id="profile-modal-title" style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>
                Candidate Profile &amp; Preferences
              </h2>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.75, margin: 0 }}>
                Set your qualifications once to unlock verified eligibility matches.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn-icon"
            aria-label="Close profile modal"
            style={{ width: 44, height: 44 }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSave} style={{ padding: 'var(--space-3)' }}>
          {validationError && (
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'var(--color-error-bg)',
                color: 'var(--color-error)',
                border: '1px solid var(--color-error-border)',
                borderRadius: 'var(--radius-sm)',
                padding: '10px 12px',
                fontSize: '0.8125rem',
                marginBottom: 'var(--space-2)',
                fontWeight: 600,
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{validationError}</span>
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 'var(--space-2)',
            }}
          >
            {/* Age Input */}
            <div className="form-group">
              <label htmlFor="user-age" className="form-label">
                Current Age (Years) *
              </label>
              <input
                id="user-age"
                type="number"
                min={18}
                max={55}
                required
                value={formData.age ?? ''}
                onChange={(e) => handleChange('age', e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                className="form-input"
              />
            </div>

            {/* Category / Reservation */}
            <div className="form-group">
              <label htmlFor="user-category" className="form-label">
                Reservation Category *
              </label>
              <select
                id="user-category"
                value={formData.category || 'General/UR'}
                onChange={(e) => handleChange('category', e.target.value)}
                className="form-select"
              >
                <option value="General/UR">General / UR (Standard Age Limit)</option>
                <option value="OBC">OBC (+3 Years Relaxation)</option>
                <option value="SC">SC (+5 Years Relaxation)</option>
                <option value="ST">ST (+5 Years Relaxation)</option>
                <option value="EWS">EWS (Economically Weaker Section)</option>
                <option value="PwD">PwD (+10 Years Relaxation)</option>
              </select>
            </div>

            {/* Education Level */}
            <div className="form-group">
              <label htmlFor="user-education" className="form-label">
                Highest Educational Level *
              </label>
              <select
                id="user-education"
                value={formData.education_level || 'Graduate'}
                onChange={(e) => handleChange('education_level', e.target.value)}
                className="form-select"
              >
                <option value="Graduate">Graduate (Any Bachelor&apos;s Degree)</option>
                <option value="Postgraduate">Postgraduate (Master&apos;s Degree / M.Tech)</option>
                <option value="Diploma">Diploma in Engineering / Polytechnic</option>
                <option value="12th Pass">12th Pass (Higher Secondary)</option>
                <option value="10th Pass">10th Pass (Matriculation)</option>
              </select>
            </div>

            {/* Degree / Branch */}
            <div className="form-group">
              <label htmlFor="user-degree" className="form-label">
                Degree / Stream Specialization *
              </label>
              <input
                id="user-degree"
                type="text"
                required
                value={formData.degree || ''}
                onChange={(e) => handleChange('degree', e.target.value)}
                placeholder="e.g. B.Tech Computer Science, B.Sc, B.Com, B.A"
                className="form-input"
              />
            </div>

            {/* Home State */}
            <div className="form-group">
              <label htmlFor="user-state" className="form-label">
                Home State / Domicile *
              </label>
              <input
                id="user-state"
                type="text"
                required
                value={formData.home_state || ''}
                onChange={(e) => handleChange('home_state', e.target.value)}
                placeholder="e.g. Delhi, Uttar Pradesh, Bihar, Maharashtra"
                className="form-input"
              />
            </div>

            {/* Willingness to Relocate */}
            <div className="form-group">
              <label htmlFor="user-relocation" className="form-label">
                Willing to Relocate Pan-India?
              </label>
              <select
                id="user-relocation"
                value={formData.willing_to_relocate ? 'yes' : 'no'}
                onChange={(e) => handleChange('willing_to_relocate', e.target.value === 'yes')}
                className="form-select"
              >
                <option value="yes">Yes (Central &amp; Autonomous Posts Welcome)</option>
                <option value="no">No (Prefer Home / Neighboring State Only)</option>
              </select>
            </div>
          </div>

          {/* Privacy Note */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'var(--surface-subtle)',
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              marginTop: 'var(--space-2)',
              fontSize: '0.8125rem',
              color: 'var(--text)',
              opacity: 0.8,
            }}
          >
            <Shield size={16} color="var(--cta)" style={{ flexShrink: 0 }} />
            <span>Profile stored locally on your device for instant, zero-friction matching.</span>
          </div>

          {/* Action Buttons */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginTop: 'var(--space-3)',
              paddingTop: 'var(--space-2)',
              borderTop: '1px solid var(--border-light)',
            }}
          >
            <button type="submit" className="btn btn-subtle" style={{ minHeight: 44 }}>
              {savedSuccess ? <><Check size={16} color="var(--color-success)" /> Saved</> : 'Save Changes'}
            </button>

            <button
              type="button"
              onClick={handleSaveAndExplore}
              className="btn btn-cta"
              style={{ minHeight: 44, fontWeight: 700 }}
            >
              <Sparkles size={16} />
              View Personalized Job Opportunities
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
