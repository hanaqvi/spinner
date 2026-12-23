import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import styles from './Navbar.module.css'

import SearchBar from '../SearchBar/SearchBar'
import HomeButton from '../HomeButton/HomeButton'

export default function Navbar() {
    const [session, setSession] = useState(null)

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
                    <button onClick={() => supabase.auth.signOut()}>Log out</button>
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