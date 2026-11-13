import styles from './Navbar.module.css'

import SearchBar from '../SearchBar/SearchBar'
import HomeButton from '../HomeButton/HomeButton'
import useSession from '../../useSession'
import SignUpButton from '../SignUpButton/SignUpButton'

export default function Navbar() {
    const { session, loading } = useSession()

    return (
        <ul className={styles.navbarList}>
            <li><HomeButton /></li>
            <li><SearchBar /></li>
            {!loading && !session && <li><SignUpButton /></li>}
            <li className='spacer'></li>
        </ul>
    )
}