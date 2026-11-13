import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'

export default function SignUp() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [message, setMessage] = useState(null)

    async function handleSubmit(e) {
        e.preventDefault()
        setLoading(true)
        setError(null)
        setMessage(null)

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: window.location.origin, // where the confirm link sends them
            },
        })

        setLoading(false)

        if (error) {
            setError(error.message)
        } else if (data.session) {
            // Email confirmation is off: they're already logged in
            setMessage('Account created! You are now signed in.')
        } else {
            // Email confirmation is on: they need to click the link
            setMessage('Check your email to confirm your account.')
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Sign up</h2>

            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />

            <input
                type="password"
                placeholder="Password (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
            />

            <button type="submit" disabled={loading}>
                {loading ? 'Creating account...' : 'Sign up'}
            </button>

            {error && <p style={{ color: 'red' }}>{error}</p>}
            {message && <p style={{ color: 'green' }}>{message}</p>}
        </form>
    )
}