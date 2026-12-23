import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SearchList from '../../components/SearchList/SearchList'
import { searchMusic } from '../../api';
import ReleasePreview from '../../components/ReleasePreview/ReleasePreview';

import styles from './SearchResults.module.css';

export default function SearchResults() {
    const [searchParams] = useSearchParams();
    const [results, setResults] = useState([]);
    const [hovered, setHovered] = useState(null);

    const query = searchParams.get('q');

    useEffect(() => {
        if (!query) return;
        let cancelled = false;

        const timer = setTimeout(async () => {
            setHovered(null);
            try {
                const data = await searchMusic(query, "release");
                if (!cancelled) setResults(data);
            } catch (e) {
                console.error(e);
            }
        }, 0);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [query]);

    return (
        <div className={styles.contentArea}>
            <h1>Search Results For: {query}</h1>
            <div className={styles.layout}>
                <SearchList searchResults={results} onHover={setHovered} />
                <ReleasePreview hovered={hovered} />
            </div>
        </div>
    );
}