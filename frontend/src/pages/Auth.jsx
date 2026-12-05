import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authenticate, errorMessage } from '../api/client';

export default function Auth({ signup = false, onLogin, expired }) {
  const [fields, setFields] = useState({ username: '', email: '', identity: '', password: '' });
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(event) {
    event.preventDefault();
    const { password } = fields;
    const identity = fields.identity.trim();
    if (!signup && identity.includes('@') &&
        (identity.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity))) {
      setError('Enter a valid email address.');
      return;
    }
    if (!signup && !identity.includes('@') && (!identity || identity.length > 30)) {
      setError('Enter a username of up to 30 characters.');
      return;
    }
    if (signup && (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password) ||
        new TextEncoder().encode(password).length > 72)) {
      setError('Use an uppercase letter, a lowercase letter and a number. The limit is 72 bytes.');
      return;
    }

    setError('');
    setPending(true);
    try {
      if (signup) {
        await authenticate('signup', { username: fields.username.trim(), email: fields.email.trim(), password });
        navigate('/login', { replace: true, state: { notice: 'Account created. You can now log in.' } });
      } else {
        const field = identity.includes('@') ? 'email' : 'username';
        const { token } = await authenticate('login', { [field]: identity, password });
        onLogin(token);
      }
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  }

  function input(name, props) {
    return <input id={name} required {...props} value={fields[name]} onChange={event =>
      setFields({ ...fields, [name]: event.target.value })} />;
  }

  return <section className="panel auth-panel">
    <h1>{signup ? 'Create an account' : 'Log in'}</h1>
    {location.state?.notice && <p role="status" className="notice">{location.state.notice}</p>}
    {expired && !location.state?.notice && <p role="status" className="notice">Your session ended. Log in again to continue.</p>}
    {error && <p className="error" role="alert">{error}</p>}
    <form onSubmit={submit}>
      <fieldset disabled={pending}>
        {signup ? <>
          <label htmlFor="username">Username</label>
          {input('username', { autoComplete: 'username', minLength: 3, maxLength: 30, pattern: '[A-Za-z0-9_]+', title: 'Use letters, numbers and underscores' })}
          <label htmlFor="email">Email</label>
          {input('email', { type: 'email', autoComplete: 'email', maxLength: 254 })}
        </> : <>
          <label htmlFor="identity">Username or email</label>
          {input('identity', { autoComplete: 'username', maxLength: 254 })}
        </>}
        <label htmlFor="password">Password</label>
        {input('password', { type: 'password', autoComplete: signup ? 'new-password' : 'current-password',
          minLength: signup ? 8 : 1, maxLength: 72, 'aria-describedby': signup ? 'password-help' : undefined })}
        {signup && <small id="password-help">Use at least 8 characters, including uppercase, lowercase and a number.</small>}
        <button className="primary" type="submit">{pending ? 'Please wait…' : signup ? 'Create account' : 'Log in'}</button>
      </fieldset>
    </form>
    <p className="auth-footer">{signup ? 'Already registered? ' : 'Need an account? '}
      <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Sign up'}</Link>
    </p>
  </section>;
}
