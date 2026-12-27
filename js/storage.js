/* =====================================
   STUDYFLOW - SIGN IN + CLOUD SYNC
   The modules keep using localStorage. This file signs the student in,
   downloads their data, starts the modules, and uploads every change.
===================================== */
(() => {
    const DATA_KEYS = [
        "studyflow_timetable_v2",
        "studyflow_assignments_v1",
        "studyflow_assignment_subjects_v1",
        "studyflow_attendance_v1",
        "studyflow_goals_v1",
        "studyflow_study_hours_v1"
    ];
    const MODULES = ["app", "timetable", "dashboard", "attendance", "assignments", "goals", "calendar"];
    const OWNER = "studyflow_owner";   // whose data is in this browser
    const DIRTY = "studyflow_dirty";   // changes not uploaded yet
    const STAMPS = "studyflow_stamps"; // cloud version of each item

    const $ = id => document.getElementById(id);
    const readJSON = key => {
        try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
    };
    const writeJSON = (key, value) => localStorage.setItem(key, JSON.stringify(value));

    document.documentElement.dataset.theme = localStorage.getItem("studyflow-theme") || "dark";

    let db, user, mode = "signin";
    let starting = false, started = false, flushing = null, timer = null, typing = false;

    /* ---------- sign-in screen ---------- */

    function message(text, isError = false) {
        const box = $("authMessage");
        box.textContent = text;
        box.className = isError ? "auth-message error" : "auth-message";
    }

    const MODES = {
        signin: { title: "Sign in", button: "Sign in", fields: ["email", "password"], links: ["signup", "forgot"] },
        signup: { title: "Create your account", button: "Create account", fields: ["name", "email", "password"], links: ["signin"] },
        forgot: { title: "Reset your password", button: "Send reset link", fields: ["email"], links: ["signin"] },
        reset: { title: "Choose a new password", button: "Save new password", fields: ["password"], links: [] }
    };

    function setMode(next) {
        mode = next;
        const view = MODES[mode];
        $("authTitle").textContent = view.title;
        $("authSubmit").textContent = view.button;

        ["name", "email", "password"].forEach(field => {
            const shown = view.fields.includes(field);
            const input = $(`auth-${field}`);
            input.closest(".auth-field").hidden = !shown;
            input.disabled = !shown;
        });

        $("auth-password").autocomplete = mode === "signin" ? "current-password" : "new-password";
        document.querySelectorAll("[data-mode]").forEach(button => {
            button.hidden = !view.links.includes(button.dataset.mode);
        });
        message("");
    }

    function showAuth() {
        $("authScreen").hidden = false;
        document.querySelector(".app-container").hidden = true;
    }

    async function submitAuth(event) {
        event.preventDefault();

        const email = $("auth-email").value.trim();
        const password = $("auth-password").value;
        const redirect = location.origin + location.pathname;

        $("authSubmit").disabled = true;
        message("Please wait...");

        try {
            if (mode === "signin") {
                const { data, error } = await db.auth.signInWithPassword({ email, password });
                if (error) throw error;
                await start(data.user);

            } else if (mode === "signup") {
                const { data, error } = await db.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { full_name: $("auth-name").value.trim() },
                        emailRedirectTo: redirect
                    }
                });
                if (error) throw error;

                if (data.session) {
                    await start(data.user);
                } else if (data.user?.identities?.length === 0) {
                    message("This email already has an account. Sign in instead.", true);
                } else {
                    setMode("signin");
                    message("Check your email and click the confirmation link, then sign in.");
                }

            } else if (mode === "forgot") {
                const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: redirect });
                if (error) throw error;
                message("If that email has an account, a reset link is on its way.");

            } else {
                const { data, error } = await db.auth.updateUser({ password });
                if (error) throw error;
                history.replaceState(null, "", location.pathname);
                mode = "signin";
                await start(data.user);
            }
        } catch (error) {
            console.error(error);
            message(error.message || "Something went wrong. Please try again.", true);
        } finally {
            $("authSubmit").disabled = false;
        }
    }

    /* ---------- cloud sync ---------- */

    const dirty = () => readJSON(DIRTY) || {};

    function syncStatus(text) {
        $("syncStatus").textContent = text;
    }

    function markDirty(key) {
        if (!DATA_KEYS.includes(key)) return;
        const list = dirty();
        list[key] = `${Date.now()}-${Math.random()}`;
        writeJSON(DIRTY, list);
        syncStatus("Saving...");
        clearTimeout(timer);
        timer = setTimeout(flush, 400);
    }

    async function upload() {
        for (const [key, revision] of Object.entries(dirty())) {
            if (localStorage.getItem(OWNER) !== user.id) return false;
            const value = readJSON(key);

            if (value !== null) {
                const { data, error } = await db
                    .from("user_data")
                    .upsert({ user_id: user.id, key, value }, { onConflict: "user_id,key" })
                    .select("updated_at")
                    .single();

                if (error) {
                    console.error("StudyFlow sync:", error);
                    return false;
                }
                writeJSON(STAMPS, { ...readJSON(STAMPS), [key]: data.updated_at });
            }

            // Keep it queued if it changed again while uploading
            const list = dirty();
            if (list[key] === revision) delete list[key];
            writeJSON(DIRTY, list);
        }
        return true;
    }

    function flush() {
        if (flushing) return flushing;

        flushing = upload()
            .catch(error => { console.error(error); return false; })
            .then(ok => {
                flushing = null;
                const waiting = Object.keys(dirty()).length > 0;
                syncStatus(!ok ? "Not synced. Will retry." : waiting ? "Saving..." : "All changes saved");
                if (ok && waiting) timer = setTimeout(flush, 400);
                return ok;
            });

        return flushing;
    }

    function clearLocalData() {
        [...DATA_KEYS, OWNER, DIRTY, STAMPS].forEach(key => localStorage.removeItem(key));
    }

    async function download() {
        const sameOwner = localStorage.getItem(OWNER) === user.id;

        // Never show one student's data to another on a shared computer
        if (localStorage.getItem(OWNER) && !sameOwner) clearLocalData();

        const { data, error } = await db
            .from("user_data")
            .select("key, value, updated_at")
            .eq("user_id", user.id);

        if (error) {
            // Offline: carry on with this student's own saved copy
            if (sameOwner && !["42P01", "PGRST205", "42501"].includes(error.code)) return;
            throw error;
        }

        const pending = dirty();
        const stamps = {};

        data.forEach(row => {
            stamps[row.key] = row.updated_at;
            if (!pending[row.key]) writeJSON(row.key, row.value);
        });

        writeJSON(STAMPS, stamps);
        localStorage.setItem(OWNER, user.id);
    }

    // Another phone or laptop may have changed something
    async function checkForNewerData() {
        if (!started || typing || document.hidden) return;
        if (!(await flush())) return;

        const { data, error } = await db
            .from("user_data")
            .select("key, updated_at")
            .eq("user_id", user.id);

        if (error || typing) return;

        const stamps = readJSON(STAMPS) || {};
        if (data.some(row => stamps[row.key] !== row.updated_at && !dirty()[row.key])) {
            location.reload();
        }
    }

    /* ---------- start the app ---------- */

    function loadScript(name) {
        return new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = `js/${name}.js`;
            script.async = false;
            script.onload = resolve;
            script.onerror = () => reject(new Error(`Could not load js/${name}.js`));
            document.body.appendChild(script);
        });
    }

    function showAccount() {
        const name = user.user_metadata?.full_name || user.email.split("@")[0];
        $("profileName").textContent = name;
        $("profileEmail").textContent = user.email;
        $("welcomeName").textContent = name;
        document.querySelectorAll(".profile-avatar, .topbar-avatar").forEach(avatar => {
            avatar.textContent = name.charAt(0).toUpperCase();
        });
    }

    async function start(signedInUser) {
        if (starting || started || mode === "reset") return;
        starting = true;
        user = signedInUser;
        message("Loading your data...");

        try {
            await download();
            showAccount();
            window.addEventListener("studyflow:dataChanged", event => markDirty(event.detail?.key));

            $("authScreen").hidden = true;
            document.querySelector(".app-container").hidden = false;

            await Promise.all(MODULES.map(loadScript));
            // The modules wait for this event, so send it once their data is ready
            document.dispatchEvent(new Event("DOMContentLoaded"));
            started = true;

            // Upload anything the cloud doesn't have yet (first sign in)
            const stamps = readJSON(STAMPS) || {};
            DATA_KEYS
                .filter(key => localStorage.getItem(key) !== null && !stamps[key])
                .forEach(markDirty);
            flush();

        } catch (error) {
            console.error(error);
            showAuth();
            message(`Couldn't load your data: ${error.message}. Check that you ran supabase/schema.sql, then reload.`, true);
        } finally {
            starting = false;
        }
    }

    async function signOut() {
        $("signOutButton").disabled = true;
        clearTimeout(timer);
        if (flushing) await flushing;
        await flush();

        if (Object.keys(dirty()).length &&
            !confirm("Some changes haven't reached the server. Sign out and lose them?")) {
            $("signOutButton").disabled = false;
            return;
        }

        started = false;
        await db.auth.signOut({ scope: "local" });
        clearLocalData();
        location.reload();
    }

    document.addEventListener("DOMContentLoaded", async () => {
        const config = window.STUDYFLOW_SUPABASE || {};

        setMode("signin");
        showAuth();

        if (!window.supabase || !config.url || !config.key ||
            config.url.includes("YOUR-PROJECT") || config.key.includes("YOUR_KEY")) {
            $("authSubmit").disabled = true;
            message(window.supabase
                ? "Add your Project URL and publishable key in js/supabase-config.js, then reload."
                : "Couldn't load Supabase. Check your internet connection and reload.", true);
            return;
        }

        const recovering = location.hash.includes("type=recovery");
        const linkError = new URLSearchParams(location.hash.slice(1)).get("error_description");

        if (recovering) setMode("reset");

        db = window.supabase.createClient(config.url, config.key);

        $("authForm").addEventListener("submit", submitAuth);
        $("signOutButton").addEventListener("click", signOut);
        document.querySelectorAll("[data-mode]").forEach(button => {
            button.addEventListener("click", () => setMode(button.dataset.mode));
        });

        db.auth.onAuthStateChange((event, session) => {
            // Supabase advises against calling it from inside this callback
            setTimeout(() => {
                if (event === "PASSWORD_RECOVERY" && !started) {
                    setMode("reset");
                    showAuth();
                } else if (started && (event === "SIGNED_OUT" ||
                           (session && session.user.id !== user.id))) {
                    location.reload();
                }
            }, 0);
        });

        const { data } = await db.auth.getSession();
        if (data.session && mode !== "reset") await start(data.session.user);
        else if (linkError) message(linkError, true);

        document.addEventListener("input", event => {
            if (!event.target.closest("#authScreen")) typing = true;
        });
        document.addEventListener("submit", () => { typing = false; });
        document.addEventListener("visibilitychange", checkForNewerData);
        window.addEventListener("online", flush);
        setInterval(() => { if (started && Object.keys(dirty()).length) flush(); }, 15000);
    }, { once: true });
})();
