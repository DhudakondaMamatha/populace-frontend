import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { signupApi } from '../../api/signup.api';
import { isApiError } from '../../api/client';
import styles from './SignupPage.module.css';

type Step = 'email' | 'otp' | 'details' | 'success';

export function SignupPage() {
  // Current step
  const [step, setStep] = useState<Step>('email');

  // Form data
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Clear error when user types
  function clearMessages() {
    setError('');
    setMessage('');
  }

  // Extract error message from API error
  function getErrorMessage(err: unknown): string {
    if (isApiError(err)) {
      return err.response?.data?.message || 'Something went wrong';
    }
    return 'Something went wrong';
  }

  // Step 1: Submit email to get OTP
  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault();
    clearMessages();
    setIsLoading(true);

    try {
      await signupApi.initiate(email);
      setMessage('Verification code sent to your email');
      setStep('otp');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  // Step 2: Verify OTP
  async function handleOtpSubmit(e: FormEvent) {
    e.preventDefault();
    clearMessages();
    setIsLoading(true);

    try {
      const response = await signupApi.verify(email, otpCode);
      setVerificationToken(response.verificationToken);
      setStep('details');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  // Resend OTP
  async function handleResendOtp() {
    clearMessages();
    setIsLoading(true);

    try {
      await signupApi.resend(email);
      setMessage('New verification code sent');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  // Step 3: Complete signup
  async function handleCompleteSignup(e: FormEvent) {
    e.preventDefault();
    clearMessages();

    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Validate password length
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);

    try {
      await signupApi.complete({
        verificationToken,
        businessName,
        firstName,
        lastName,
        password,
      });
      setStep('success');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  // Render step indicator dots
  function renderStepIndicator() {
    const steps: Step[] = ['email', 'otp', 'details', 'success'];
    const currentIndex = steps.indexOf(step);

    return (
      <div className={styles.stepIndicator}>
        {steps.map((s, index) => (
          <div
            key={s}
            className={`${styles.stepDot} ${index <= currentIndex ? styles.active : ''}`}
          />
        ))}
      </div>
    );
  }

  // Step 1: Email form
  function renderEmailStep() {
    return (
      <form onSubmit={handleEmailSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.field}>
          <label htmlFor="email">Business Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); clearMessages(); }}
            placeholder="you@company.com"
            required
            autoComplete="email"
          />
        </div>

        <button type="submit" disabled={isLoading} className={styles.button}>
          {isLoading ? 'Sending...' : 'Continue'}
        </button>
      </form>
    );
  }

  // Step 2: OTP form
  function renderOtpStep() {
    return (
      <form onSubmit={handleOtpSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}
        {message && <div className={styles.success}>{message}</div>}

        <p style={{ color: '#666', fontSize: '0.875rem', margin: 0 }}>
          We sent a 6-digit code to <strong>{email}</strong>
        </p>

        <div className={styles.field}>
          <label htmlFor="otp">Verification Code</label>
          <input
            id="otp"
            type="text"
            value={otpCode}
            onChange={(e) => { setOtpCode(e.target.value); clearMessages(); }}
            placeholder="123456"
            maxLength={6}
            required
            autoComplete="one-time-code"
          />
        </div>

        <button type="submit" disabled={isLoading} className={styles.button}>
          {isLoading ? 'Verifying...' : 'Verify'}
        </button>

        <button
          type="button"
          onClick={handleResendOtp}
          disabled={isLoading}
          className={styles.resendLink}
        >
          Resend code
        </button>
      </form>
    );
  }

  // Step 3: Details form
  function renderDetailsStep() {
    return (
      <form onSubmit={handleCompleteSignup} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.field}>
          <label htmlFor="businessName">Business Name</label>
          <input
            id="businessName"
            type="text"
            value={businessName}
            onChange={(e) => { setBusinessName(e.target.value); clearMessages(); }}
            placeholder="Acme Corp"
            required
          />
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="firstName">First Name</label>
            <input
              id="firstName"
              type="text"
              value={firstName}
              onChange={(e) => { setFirstName(e.target.value); clearMessages(); }}
              placeholder="John"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="lastName">Last Name</label>
            <input
              id="lastName"
              type="text"
              value={lastName}
              onChange={(e) => { setLastName(e.target.value); clearMessages(); }}
              placeholder="Doe"
              required
            />
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); clearMessages(); }}
            placeholder="At least 8 characters"
            required
            autoComplete="new-password"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => { setConfirmPassword(e.target.value); clearMessages(); }}
            placeholder="Re-enter password"
            required
            autoComplete="new-password"
          />
        </div>

        <button type="submit" disabled={isLoading} className={styles.button}>
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>
    );
  }

  // Step 4: Success
  function renderSuccessStep() {
    return (
      <div className={styles.successCard}>
        <div className={styles.successIcon}>✓</div>
        <h2 className={styles.successTitle}>Account Created!</h2>
        <p className={styles.successMessage}>
          Your business account has been set up successfully.
          You can now sign in with your email and password.
        </p>
        <Link to="/login" className={styles.button} style={{ display: 'block', textDecoration: 'none' }}>
          Go to Login
        </Link>
      </div>
    );
  }

  // Get subtitle based on step
  function getSubtitle(): string {
    switch (step) {
      case 'email':
        return 'Create your business account';
      case 'otp':
        return 'Verify your email';
      case 'details':
        return 'Complete your profile';
      case 'success':
        return '';
      default:
        return '';
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        {step !== 'success' && (
          <>
            <h1 className={styles.title}>Populace</h1>
            <p className={styles.subtitle}>{getSubtitle()}</p>
            {renderStepIndicator()}
          </>
        )}

        {step === 'email' && renderEmailStep()}
        {step === 'otp' && renderOtpStep()}
        {step === 'details' && renderDetailsStep()}
        {step === 'success' && renderSuccessStep()}

        {step !== 'success' && (
          <div className={styles.footer}>
            Already have an account?{' '}
            <Link to="/login" className={styles.link}>Sign in</Link>
          </div>
        )}
      </div>
    </div>
  );
}
