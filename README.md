# StudyFlow setup

1. Database: already set up in the StudyFlow project (`supabase/schema.sql` is a copy for reference).
2. Keys: already filled in at `js/supabase-config.js`.
3. Supabase > Authentication > URL Configuration:
   - Site URL: `http://127.0.0.1:5500/index.html`
   - Redirect URLs: add `http://127.0.0.1:5500/**` and `http://localhost:5500/**`
4. Open the `studyflow` folder in VS Code, right-click `index.html` > Open with Live Server.
5. Create an account, click the link in the email, sign in.

If your Live Server uses another port or folder path, use that address in step 3.
