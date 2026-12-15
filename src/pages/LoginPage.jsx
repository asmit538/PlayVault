import { useState } from 'react'
import { signIn, signUp } from '../services/auth'
import './LoginPage.css'

export default function LoginPage({ onDone }) {
  const [isNew, setIsNew] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    try {
      if (isNew) await signUp(form.name, form.email, form.password)
      else await signIn(form.email, form.password)
      onDone()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="login">
      <div className="login-side">
        <h1>PlayVault</h1>
        <p>Teams, fixtures, venues and match day weather for your college.</p>
      </div>
      <form className="login-form" onSubmit={submit}>
        <h2>{isNew ? 'Create account' : 'Sign in'}</h2>
        {isNew && (
          <label>Name<input name="name" value={form.name} onChange={change} required autoComplete="name" /></label>
        )}
        <label>Email<input name="email" type="email" value={form.email} onChange={change} required autoComplete="email" /></label>
        <label>Password<input name="password" type="password" value={form.password} onChange={change} required minLength={6} autoComplete={isNew ? 'new-password' : 'current-password'} /></label>
        {error && <p role="alert" className="login-error">{error}</p>}
        <button className="login-submit" type="submit">{isNew ? 'Create account' : 'Sign in'}</button>
        <button className="login-switch" type="button" onClick={() => { setIsNew(!isNew); setError('') }}>
          {isNew ? 'I already have an account' : 'New here? Create an account'}
        </button>
      </form>
    </main>
  )
}
