import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import styles from './Navbar.module.css'

import SearchBar from '../SearchBar/SearchBar'
import HomeButton from '../HomeButton/HomeButton'

export default function Navbar() {
    const [session, setSession] = useState(null)
    const [username, setUsername] = useState(null)
    const userId = session?.user.id
    const { pathname } = useLocation()

    useEffect(() => {
        setUsername(null)
        if (!userId) return
        supabase.from("profiles").select("username").eq("id", userId).maybeSingle()
            .then(({ data }) => setUsername(data?.username ?? null))
    }, [userId, pathname])

    useEffect(() => {
        const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
        return () => data.subscription.unsubscribe()
    }, [])

    return (
        <ul className={styles.navbarList}>
            <li><HomeButton /></li>
            <li><SearchBar /></li>
            <li className={styles.account}>
                {session ? (
                    <>
                        {username && <Link to={`/u/${username}`}>Profile</Link>}
                        <button onClick={() => supabase.auth.signOut()}>Log out</button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Log in</Link>
                        <Link to="/signup">Sign up</Link>
                    </>
                )}
            </li>
        </ul>
    )
}