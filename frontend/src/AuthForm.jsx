import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'

export default function AuthForm({ mode, onAuth }) {
  const signup = mode === 'signup'
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const { confirmPassword, ...data } = Object.fromEntries(new FormData(e.currentTarget))
    if (signup && data.password !== confirmPassword) return setError('Passwords do not match')

    setBusy(true)
    setError('')
    try {
      onAuth((await api(`/auth/${mode}`, data)).user)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <main className="card">
      <h1>{signup ? 'Create your account' : 'Sign in to findit'}</h1>
      <form onSubmit={handleSubmit}>
        {signup && (
          <label>
            Full name
            <input name="fullName" autoComplete="name" maxLength={100} required />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        {signup && (
          <label>
            Phone <span className="hint">(optional)</span>
            <input name="phone" type="tel" autoComplete="tel" />
          </label>
        )}
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={signup ? 'new-password' : 'current-password'}
            minLength={signup ? 8 : undefined}
            required
          />
        </label>
        {signup && (
          <label>
            Confirm password
            <input name="confirmPassword" type="password" autoComplete="new-password" required />
          </label>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign up' : 'Sign in'}</button>
      </form>
      <p>
        {signup ? 'Already have an account? ' : 'New to findit? '}
        <Link to={signup ? '/signin' : '/signup'}>{signup ? 'Sign in' : 'Create an account'}</Link>
      </p>
    </main>
  )
}
