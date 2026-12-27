import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../data/supabase';

const describeAuthError = (message: string): string => {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials') || m.includes('invalid credentials')) {
    return 'email_not_confirmed_or_wrong';
  }
  if (m.includes('email not confirmed') || m.includes('not confirmed')) {
    return 'email_not_confirmed';
  }
  if (m.includes('user already registered') || m.includes('already been registered')) {
    return 'already_registered';
  }
  if ((m.includes('session') || m.includes('jwt') || m.includes('token')) &&
      (m.includes('missing') || m.includes('expired') || m.includes('invalid') || m.includes('not found'))) {
    return 'session_expired';
  }
  return message;
};

export const SupabaseAccountPanel: React.FC<{
  fullName?: string;
  initialEmail?: string;
  title?: string;
  description?: string;
  defaultMode?: 'signIn' | 'signUp';
  onAuthenticated?: () => void;
}> = ({
  fullName = '',
  initialEmail = '',
  title = 'Sign in to save your booking',
  description = 'Your confirmed booking and pass will be available from your account on other devices.',
  defaultMode = 'signUp',
  onAuthenticated,
}) => {
  const {
    user,
    loading,
    configError,
    authError,
    passwordRecovery,
    signIn,
    signUp,
    requestPasswordReset,
    updatePassword,
    signOut,
  } = useAuth();
  const [mode, setMode] = useState<'signIn' | 'signUp'>(defaultMode);
  const [name, setName] = useState(fullName);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);
  const [resendNotice, setResendNotice] = useState('');

  const handleResendConfirmation = async () => {
    if (!supabase || !email.trim()) return;
    setResendBusy(true);
    setResendNotice('');
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
      });
      if (error) throw error;
      setResendNotice('Confirmation email resent. Check your inbox and click the link, then sign in here.');
    } catch (_err) {
      setResendNotice('Could not send email right now. Try signing in directly — your account may already be confirmed.');
    } finally {
      setResendBusy(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorCode('');
    setNotice('');
    setResendNotice('');

    if (!passwordRecovery && mode === 'signUp' && !name.trim()) {
      setErrorCode('Enter your name to create an account.');
      return;
    }
    if (password.length < 8) {
      setErrorCode('Use a password with at least 8 characters.');
      return;
    }

    setBusy(true);
    try {
      if (passwordRecovery) {
        await updatePassword(password);
        setNotice('Password updated. You can continue with your account.');
        onAuthenticated?.();
      } else if (mode === 'signUp') {
        const signedIn = await signUp(email.trim(), password, name.trim());
        if (signedIn) {
          setNotice('Account created and signed in.');
          onAuthenticated?.();
        } else {
          setMode('signIn');
          setNotice('Account created! Check your email for a confirmation link, then sign in below.');
        }
      } else {
        await signIn(email.trim(), password);
        setNotice('Signed in successfully.');
        onAuthenticated?.();
      }
      setPassword('');
    } catch (requestError: unknown) {
      const raw = requestError instanceof Error ? requestError.message : 'Account request failed.';
      setErrorCode(describeAuthError(raw));
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordResetRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorCode('');
    setNotice('');
    setBusy(true);
    try {
      await requestPasswordReset(email.trim());
      setNotice('Password reset link sent. Check your inbox.');
    } catch (requestError: unknown) {
      const raw = requestError instanceof Error ? requestError.message : 'Could not send a password reset email.';
      setErrorCode(describeAuthError(raw));
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setErrorCode('');
    setNotice('');
    setBusy(true);
    try {
      await signOut();
    } catch (requestError: unknown) {
      setErrorCode(requestError instanceof Error ? requestError.message : 'Could not sign out.');
    } finally {
      setBusy(false);
    }
  };

  const renderError = () => {
    if (!errorCode) return null;

    if (errorCode === 'email_not_confirmed_or_wrong' || errorCode === 'email_not_confirmed') {
      return (
        <div className="rounded-lg bg-error-container px-4 py-3 flex flex-col gap-2">
          <p className="font-body text-body-sm text-on-error-container">
            <strong>Email not confirmed yet.</strong> Open the confirmation email we sent you and click the link, then sign in.
          </p>
          <p className="font-body text-body-sm text-on-error-container">
            Did not receive it? Check your spam folder or resend below.
          </p>
          <button
            type="button"
            onClick={handleResendConfirmation}
            disabled={resendBusy || !email.trim()}
            className="self-start rounded-full bg-primary px-4 py-2 font-label text-label-sm text-on-primary hover:bg-primary-hover disabled:opacity-60"
          >
            {resendBusy ? 'Sending…' : 'Resend confirmation email'}
          </button>
          {resendNotice && (
            <p className="font-body text-body-sm text-on-error-container">{resendNotice}</p>
          )}
        </div>
      );
    }

    if (errorCode === 'already_registered') {
      return (
        <div className="rounded-lg bg-error-container px-4 py-3 flex flex-col gap-2">
          <p className="font-body text-body-sm text-on-error-container">
            An account already exists for this email.
          </p>
          <button
            type="button"
            onClick={() => { setMode('signIn'); setErrorCode(''); }}
            className="self-start font-label text-label-sm text-primary hover:underline"
          >
            Switch to Sign in →
          </button>
        </div>
      );
    }

    if (errorCode === 'session_expired') {
      return (
        <p role="alert" className="rounded-lg bg-error-container px-4 py-3 font-body text-body-sm text-on-error-container">
          Your reset link has expired. Use "Forgot password?" to get a new one.
        </p>
      );
    }

    return (
      <p role="alert" className="rounded-lg bg-error-container px-4 py-2.5 font-body text-body-sm text-on-error-container">
        {errorCode}
      </p>
    );
  };

  if (loading) {
    return <p className="font-body text-body-sm text-on-surface-variant">Checking your account…</p>;
  }

  if (passwordRecovery) {
    return (
      <section className="rounded-xl border border-outline-variant bg-surface-container-low p-5 flex flex-col gap-4">
        <div>
          <h3 className="font-title text-title-md text-on-surface">Set a new password</h3>
          <p className="mt-1 font-body text-body-sm text-on-surface-variant">
            Choose a password with at least 8 characters.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">New password</span>
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="w-full rounded-lg border border-outline-variant bg-surface px-4 py-2.5 text-on-surface"
            />
          </label>
          {renderError()}
          {notice && <p role="status" className="font-body text-body-sm text-success">{notice}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={busy}
              className="self-start rounded-full bg-primary px-5 py-2.5 font-label text-label-md text-on-primary hover:bg-primary-hover disabled:opacity-60"
            >
              {busy ? 'Please wait…' : 'Update password'}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={busy}
              className="font-label text-label-md text-primary hover:underline disabled:opacity-60"
            >
              Sign in with my password instead
            </button>
          </div>
        </form>
      </section>
    );
  }

  if (user) {
    return (
      <div className="rounded-xl border border-success bg-success-container/40 p-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-body text-body-sm text-on-surface">
          Signed in as <strong>{user.email}</strong>
        </p>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={busy}
          className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-md text-on-surface hover:border-primary disabled:opacity-60"
        >
          {busy ? 'Please wait…' : 'Sign out'}
        </button>
        {errorCode && <p role="alert" className="w-full font-body text-body-sm text-error">{errorCode}</p>}
      </div>
    );
  }

  return (
    <section className="rounded-xl border border-outline-variant bg-surface-container-low p-5 flex flex-col gap-4">
      <div>
        <h3 className="font-title text-title-md text-on-surface">{title}</h3>
        <p className="mt-1 font-body text-body-sm text-on-surface-variant">{description}</p>
      </div>

      {authError && (
        <p role="alert" className="rounded-lg bg-error-container px-4 py-3 font-body text-body-sm text-on-error-container">
          Could not restore your sign-in session: {authError}
        </p>
      )}

      {configError ? (
        <p role="alert" className="rounded-lg bg-error-container px-4 py-3 font-body text-body-sm text-on-error-container">
          {configError} Then run the SQL migration in the Supabase project.
        </p>
      ) : resetMode ? (
        <form onSubmit={handlePasswordResetRequest} className="flex flex-col gap-3">
          <p className="font-body text-body-sm text-on-surface-variant">
            Enter your account email and we'll send a password reset link.
          </p>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Email</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="w-full rounded-lg border border-outline-variant bg-surface px-4 py-2.5 text-on-surface"
            />
          </label>
          {renderError()}
          {notice && <p role="status" className="font-body text-body-sm text-success">{notice}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-primary px-5 py-2.5 font-label text-label-md text-on-primary hover:bg-primary-hover disabled:opacity-60"
            >
              {busy ? 'Sending…' : 'Send reset link'}
            </button>
            <button
              type="button"
              onClick={() => { setResetMode(false); setErrorCode(''); setNotice(''); }}
              className="font-label text-label-md text-primary hover:underline"
            >
              Back to sign in
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {mode === 'signUp' && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Full name</span>
              <input
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                className="w-full rounded-lg border border-outline-variant bg-surface px-4 py-2.5 text-on-surface"
              />
            </label>
          )}
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Email</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => { setEmail(event.target.value); setErrorCode(''); }}
              required
              className="w-full rounded-lg border border-outline-variant bg-surface px-4 py-2.5 text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Password</span>
            <input
              type="password"
              autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
              minLength={8}
              value={password}
              onChange={(event) => { setPassword(event.target.value); setErrorCode(''); }}
              required
              className="w-full rounded-lg border border-outline-variant bg-surface px-4 py-2.5 text-on-surface"
            />
          </label>
          {renderError()}
          {notice && <p role="status" className="font-body text-body-sm text-on-surface">{notice}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-primary px-5 py-2.5 font-label text-label-md text-on-primary hover:bg-primary-hover disabled:opacity-60"
            >
              {busy ? 'Please wait…' : mode === 'signUp' ? 'Create account' : 'Sign in'}
            </button>
            <button
              type="button"
              onClick={() => { setMode(mode === 'signUp' ? 'signIn' : 'signUp'); setErrorCode(''); setNotice(''); }}
              className="font-label text-label-md text-primary hover:underline"
            >
              {mode === 'signUp' ? 'Already have an account? Sign in' : 'Need an account? Sign up'}
            </button>
            {mode === 'signIn' && (
              <button
                type="button"
                onClick={() => { setResetMode(true); setErrorCode(''); setNotice(''); }}
                className="font-label text-label-md text-primary hover:underline"
              >
                Forgot password?
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
};
