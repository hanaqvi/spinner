import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient"
import styles from "./Auth.module.css";

export default function Auth({ mode }) {
    const isSignUp = mode === "signup";
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setBusy(true);
        setMessage("");
        const credentials = { email, password };
        const { data, error } = isSignUp
            ? await supabase.auth.signUp(credentials)
            : await supabase.auth.signInWithPassword(credentials);
        setBusy(false);

        if (error) setMessage(error.message);
        else if (!data.session) setMessage("Check your email to confirm your account.");
        else navigate("/");
    }

    const title = isSignUp ? "Sign up" : "Log in";

    return (
        <form className={styles.form} onSubmit={handleSubmit}>
            <h1>{title}</h1>
            <label>
                Email
                <input type="email" autoComplete="email" required
                    value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label>
                Password
                <input type="password" required minLength={6}
                    autoComplete={isSignUp ? "new-password" : "current-password"}
                    value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <button disabled={busy}>{title}</button>
            {message && <p role="status">{message}</p>}
            <Link to={isSignUp ? "/login" : "/signup"}>
                {isSignUp ? "Already have an account? Log in" : "New here? Sign up"}
            </Link>
        </form>
    );
}