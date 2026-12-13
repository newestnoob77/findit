import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { api } from './api'
import AuthForm from './AuthForm'

export default function App() {
  const [user, setUser] = useState() // undefined = still checking, null = signed out

  useEffect(() => {
    api('/auth/me').then(({ user }) => setUser(user), () => setUser(null))
  }, [])

  if (user === undefined) return <p className="card">Loading…</p>

  const signOut = () => api('/auth/signout', {}).finally(() => setUser(null))
  const guest = (page) => (user ? <Navigate to="/" replace /> : page)

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            user ? (
              <main className="card">
                <h1>Welcome, {user.fullName}</h1>
                <p>Signed in as {user.email}</p>
                <button onClick={signOut}>Sign out</button>
              </main>
            ) : (
              <Navigate to="/signin" replace />
            )
          }
        />
        <Route path="/signin" element={guest(<AuthForm mode="signin" onAuth={setUser} />)} />
        <Route path="/signup" element={guest(<AuthForm mode="signup" onAuth={setUser} />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
