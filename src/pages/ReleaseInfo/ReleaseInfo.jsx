import styles from './ReleaseInfo.module.css'
import { searchArtistById } from "../../api";

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import CoverArt from '../../components/CoverArt/CoverArt';
import ReleaseDetails from '../../components/ReleaseDetails/ReleaseDetails';

function formatLength(ms) {
    if (!ms) return "";
    const totalSeconds = Math.round(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
}

export default function ReleaseInfo() {
    const { mbid } = useParams();
    const [release, setRelease] = useState(null);
    const [error, setError] = useState(null);
    const [tab, setTab] = useState("tracklist");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await searchArtistById(mbid);
                setRelease(data);
            } catch (e) {
                console.error(e);
                setError(e);
            }
        };

        fetchData();
    }, [mbid]);

    if (error) return <p>Something went wrong loading this release.</p>;
    if (!release) return <p>Loading...</p>;

    const artist = release["artist-credit"]?.[0]?.name || "Unknown artist";
    const trackList = release.media?.flatMap((m) => m.tracks ?? []) ?? [];

    return (
        <div className={styles.contentArea}>
            <div className={styles.header}>
                <span className={styles.coverImage}>
                    <CoverArt
                        releaseId={release.id}
                        alt={`${release.title} by ${artist}`}
                        size={300}
                    />
                </span>
                <div className={styles.details}>
                    <h1 className={styles.title}>{release.title}</h1>
                    <p className={styles.artist}>{artist}</p>
                    <button type="button" className={styles.logButton}>Log</button>
                    <div className={styles.info}>
                        <ReleaseDetails release={release} />
                    </div>
                </div>
            </div>

            <section className={styles.tracklist}>
                <div className={styles.tabs}>
                    {["tracklist", "reviews"].map((name) => (
                        <button
                            key={name}
                            type="button"
                            className={tab === name ? styles.activeTab : styles.tab}
                            aria-pressed={tab === name}
                            onClick={() => setTab(name)}
                        >
                            {name === "tracklist" ? "Tracklist" : "Reviews"}
                        </button>
                    ))}
                </div>

                {tab === "reviews" ? (
                    <p className={styles.empty}>No reviews yet.</p>
                ) : trackList.length === 0 ? (
                    <p className={styles.empty}>Could not load tracks.</p>
                ) : (
                    <ol className={styles.tracks}>
                        {trackList.map((track) => (
                            <li key={track.id ?? track.position} className={styles.track}>
                                <span className={styles.trackNumber}>
                                    {track.number ?? track.position}
                                </span>
                                <span className={styles.trackTitle}>{track.title}</span>
                                <span className={styles.trackLength}>
                                    {formatLength(track.length)}
                                </span>
                            </li>
                        ))}
                    </ol>
                )}
            </section>
        </div>
    );
}