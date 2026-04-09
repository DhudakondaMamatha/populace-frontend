import { useState, useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Site, SiteCreateRequest } from '../../models/site.types';
import styles from './SiteFormModal.module.css';

interface SiteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: SiteCreateRequest) => Promise<void>;
  site?: Site | null;
  isLoading?: boolean;
}

export function SiteFormModal({
  isOpen,
  onClose,
  onSave,
  site,
  isLoading = false,
}: SiteFormModalProps) {
  // Location fields
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');

  // Contact fields
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  // Scheduling Engine Fields
  const [enforceSameRoleBreakExclusivity, setEnforceSameRoleBreakExclusivity] = useState(true);

  const [error, setError] = useState('');

  const isEditMode = !!site;
  const title = isEditMode ? 'Edit Site' : 'Add Site';

  useEffect(() => {
    if (site) {
      setName(site.name);
      setCode(site.code || '');
      setAddress(site.address || '');
      setCity(site.city || '');
      setState(site.state || '');
      setPostalCode(site.postalCode || '');
      setCountry(site.country || '');
      setContactName(site.contactName || '');
      setContactEmail(site.contactEmail || '');
      setContactPhone(site.contactPhone || '');
      // Scheduling Engine Fields
      setEnforceSameRoleBreakExclusivity(site.enforceSameRoleBreakExclusivity ?? true);
    } else {
      resetForm();
    }
    setError('');
  }, [site, isOpen]);

  function resetForm() {
    setName('');
    setCode('');
    setAddress('');
    setCity('');
    setState('');
    setPostalCode('');
    setCountry('');
    setContactName('');
    setContactEmail('');
    setContactPhone('');
    // Scheduling Engine Fields
    setEnforceSameRoleBreakExclusivity(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Site name is required');
      return;
    }

    try {
      await onSave({
        name: name.trim(),
        code: code.trim() || undefined,
        address: address.trim() || undefined,
        city: city.trim() || undefined,
        state: state.trim() || undefined,
        postalCode: postalCode.trim() || undefined,
        country: country.trim() || undefined,
        contactName: contactName.trim() || undefined,
        contactEmail: contactEmail.trim() || undefined,
        contactPhone: contactPhone.trim() || undefined,
        // Scheduling Engine Fields
        enforceSameRoleBreakExclusivity,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save site');
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="lg" closeOnOverlayClick={false}>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}

        {/* Section 1: Location */}
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Location</h4>
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="name" className={styles.label}>
                Name <span className={styles.required}>*</span>
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={styles.input}
                placeholder="Enter site name"
                autoFocus
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="code" className={styles.label}>
                Code
              </label>
              <input
                id="code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={styles.input}
                placeholder="e.g., SITE-001"
              />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="address" className={styles.label}>
              Address
            </label>
            <input
              id="address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={styles.input}
              placeholder="Enter street address"
            />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="city" className={styles.label}>
                City
              </label>
              <input
                id="city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={styles.input}
                placeholder="Enter city"
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="state" className={styles.label}>
                State
              </label>
              <input
                id="state"
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className={styles.input}
                placeholder="Enter state"
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="postalCode" className={styles.label}>
                Postal Code
              </label>
              <input
                id="postalCode"
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className={styles.input}
                placeholder="Enter postal code"
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="country" className={styles.label}>
                Country
              </label>
              <input
                id="country"
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className={styles.input}
                placeholder="Enter country"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Contact */}
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Contact</h4>
          <div className={styles.field}>
            <label htmlFor="contactName" className={styles.label}>
              Contact Name
            </label>
            <input
              id="contactName"
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className={styles.input}
              placeholder="Enter contact name"
            />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="contactEmail" className={styles.label}>
                Contact Email
              </label>
              <input
                id="contactEmail"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className={styles.input}
                placeholder="Enter email address"
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="contactPhone" className={styles.label}>
                Contact Phone
              </label>
              <input
                id="contactPhone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className={styles.input}
                placeholder="Enter phone number"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Scheduling Settings */}
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Scheduling Settings</h4>

          <div className={styles.toggleField}>
            <label className={styles.toggleLabel}>
              <input
                type="checkbox"
                checked={enforceSameRoleBreakExclusivity}
                onChange={(e) => setEnforceSameRoleBreakExclusivity(e.target.checked)}
                className={styles.toggle}
              />
              <span className={styles.toggleText}>Same Role Break Exclusivity</span>
            </label>
            <p className={styles.toggleHint}>Prevent staff in the same role from taking concurrent breaks</p>
          </div>
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
