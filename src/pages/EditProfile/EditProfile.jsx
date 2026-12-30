import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient"
import styles from "./EditProfile.module.css";

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function EditProfile() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [current, setCurrent] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [message, setMessage] = useState({});
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            const { data: { session } } = await supabase.auth.getSession();
            if (cancelled) return;
            if (!session) return navigate("/login", { replace: true });

            const { data, error } = await supabase
                .from("profiles").select("*").eq("id", session.user.id).maybeSingle();
            if (cancelled) return;
            if (error || !data) {
                setMessage({ load: error?.message ?? "No profile found for this account." });
                return;
            }
            setUser(session.user);
            setProfile(data);
            setUsername(data.username);
        }

        load();
        return () => { cancelled = true; };
    }, [navigate]);

    // Runs one action at a time and shows its result in the matching section
    async function run(section, action) {
        setBusy(true);
        setMessage({});
        try {
            const text = await action();
            if (text) setMessage({ [section]: text });
        } catch (e) {
            setMessage({ [section]: e.message });
        }
        setBusy(false);
    }

    async function saveProfile(changes) {
        const { data, error } = await supabase
            .from("profiles").update(changes).eq("id", user.id).select().single();
        if (error?.code === "23505") throw new Error("That username is taken.");
        if (error) throw error;
        setProfile(data);
    }

    function uploadAvatar(e) {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;

        run("avatar", async () => {
            if (!TYPES.includes(file.type)) throw new Error("Choose a JPG, PNG or WebP image.");
            if (file.size > MAX_BYTES) throw new Error("The image must be under 2 MB.");

            const path = `${user.id}/avatar`;
            const bucket = supabase.storage.from("avatars");
            const { error } = await bucket.upload(path, file, { upsert: true, contentType: file.type });
            if (error) throw error;

            // The query string stops the browser showing the old picture
            const { data } = bucket.getPublicUrl(path);
            await saveProfile({ avatar_url: `${data.publicUrl}?v=${Date.now()}` });
            return "Picture updated.";
        });
    }

    function changeUsername(e) {
        e.preventDefault();
        run("username", async () => {
            await saveProfile({ username });
            return "Username updated.";
        });
    }

    function changeEmail(e) {
        e.preventDefault();
        run("email", async () => {
            const { error } = await supabase.auth.updateUser({ email });
            if (error) throw error;
            return "Check your email to confirm the change.";
        });
    }

    function changePassword(e) {
        e.preventDefault();
        run("password", async () => {
            if (password !== confirm) throw new Error("The new passwords don't match.");

            const check = await supabase.auth.signInWithPassword({ email: user.email, password: current });
            if (check.error) throw new Error("Your current password is incorrect.");

            const { error } = await supabase.auth.updateUser({ password, current_password: current });
            if (error) throw error;
            setCurrent("");
            setPassword("");
            setConfirm("");
            return "Password updated.";
        });
    }

    function deleteAccount(e) {
        e.preventDefault();
        const typed = new FormData(e.target).get("confirmName");

        run("delete", async () => {
            if (typed !== profile.username) throw new Error("That doesn't match your username.");

            const { error } = await supabase.functions.invoke("delete-account");
            if (error) throw new Error("Could not delete your account. Please try again.");
            await supabase.auth.signOut({ scope: "local" });
            navigate("/", { replace: true });
        });
    }

    if (message.load) return <p className={styles.status}>{message.load}</p>;
    if (!profile) return <p className={styles.status}>Loading...</p>;

    const note = (section) =>
        message[section] && <p className={styles.message} role="status">{message[section]}</p>;

    return (
        <main className={styles.page}>
            <div className={styles.top}>
                <h1>Edit profile</h1>
                <Link to={`/u/${profile.username}`}>Back to profile</Link>
            </div>

            <section className={styles.card}>
                <h2>Profile picture</h2>
                <div className={styles.avatarRow}>
                    <div className={styles.avatar}>
                        {profile.avatar_url
                            ? <img src={profile.avatar_url} alt="Your avatar" />
                            : <span aria-hidden="true">{profile.username[0].toUpperCase()}</span>}
                    </div>
                    <label className={styles.button}>
                        {profile.avatar_url ? "Change picture" : "Add picture"}
                        <input type="file" accept={TYPES.join(",")} onChange={uploadAvatar} disabled={busy} />
                    </label>
                </div>
                {note("avatar")}
            </section>

            <form className={styles.card} onSubmit={changeUsername}>
                <h2>Username</h2>
                <label>
                    Username
                    <input required pattern="[a-z0-9_]{3,20}"
                        title="3 to 20 lowercase letters, numbers or underscores"
                        value={username}
                        onChange={(e) => setUsername(e.target.value.toLowerCase())} />
                </label>
                <button className={styles.button} disabled={busy || username === profile.username}>Save username</button>
                {note("username")}
            </form>

            <form className={styles.card} onSubmit={changeEmail}>
                <h2>Email</h2>
                <p className={styles.hint}>Current email: {user.email}</p>
                <label>
                    New email
                    <input type="email" required autoComplete="email"
                        value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <button className={styles.button} disabled={busy}>Change email</button>
                {note("email")}
            </form>

            <form className={styles.card} onSubmit={changePassword}>
                <h2>Password</h2>
                <label>
                    Current password
                    <input type="password" required autoComplete="current-password"
                        value={current} onChange={(e) => setCurrent(e.target.value)} />
                </label>
                <label>
                    New password
                    <input type="password" required minLength={6} autoComplete="new-password"
                        value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>
                <label>
                    Confirm new password
                    <input type="password" required minLength={6} autoComplete="new-password"
                        value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                </label>
                <button className={styles.button} disabled={busy}>Change password</button>
                {note("password")}
            </form>

            <form className={`${styles.card} ${styles.dangerCard}`} onSubmit={deleteAccount}>
                <h2>Delete account</h2>
                <p className={styles.hint}>This permanently removes your account and cannot be undone.</p>
                <label>
                    Type {profile.username} to confirm
                    <input name="confirmName" required autoComplete="off" />
                </label>
                <button className={styles.dangerButton} disabled={busy}>Delete account</button>
                {note("delete")}
            </form>
        </main>
    );
}