import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient"
import styles from "./Profile.module.css";

export default function Profile() {
    const { username } = useParams();
    const [result, setResult] = useState(null);
    const [userId, setUserId] = useState(null);

    useEffect(() => {
        const { data } = supabase.auth.onAuthStateChange((_event, session) =>
            setUserId(session?.user.id ?? null)
        );
        return () => data.subscription.unsubscribe();
    }, []);

    useEffect(() => {
        let cancelled = false;

        supabase
            .from("profiles")
            .select("*")
            .eq("username", username)
            .maybeSingle()
            .then(({ data, error }) => {
                if (!cancelled) setResult({ username, profile: data, error });
            });

        return () => {
            cancelled = true;
        };
    }, [username]);

    // Also covers moving between profiles, when the old result is still in state
    if (result?.username !== username) return <p className={styles.status}>Loading...</p>;
    if (result.error) return <p className={styles.status}>Could not load this profile. Try refreshing.</p>;
    if (!result.profile) return <p className={styles.status}>No user called {username}.</p>;

    const { profile } = result;
    const isOwner = userId === profile.id;

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <div className={styles.avatar}>
                    {profile.avatar_url ? (
                        <img src={profile.avatar_url} alt={`${profile.username}'s avatar`} />
                    ) : (
                        <span aria-hidden="true">{profile.username[0].toUpperCase()}</span>
                    )}
                </div>

                <div className={styles.info}>
                    <div className={styles.nameRow}>
                        <h1 className={styles.name}>{profile.username}</h1>
                        {isOwner && (
                            <Link to="/edit-profile" className={styles.editButton}>
                                Edit profile
                            </Link>
                        )}
                    </div>

                    <dl className={styles.stats}>
                        <div>
                            <dt>Reviews</dt>
                            <dd>0</dd>
                        </div>
                        <div>
                            <dt>Average rating</dt>
                            <dd>0</dd>
                        </div>
                    </dl>

                    <section className={styles.favourite}>
                        <div className={styles.favouriteCover} aria-hidden="true">♪</div>
                        <div className={styles.favouriteText}>
                            <h2>Favourite album</h2>
                            <p className={styles.favouriteTitle}>
                                {profile.favourite_album ?? "Not chosen yet"}
                            </p>
                            {profile.favourite_note && (
                                <p className={styles.favouriteNote}>{profile.favourite_note}</p>
                            )}
                        </div>
                    </section>
                </div>
            </header>

            <section className={styles.reviews}>
                <h2>Reviews</h2>
                {/* Review cards will go in this list */}
                <ul className={styles.reviewList}></ul>
                <p className={styles.empty}>No reviews yet.</p>
            </section>
        </main>
    );
}
