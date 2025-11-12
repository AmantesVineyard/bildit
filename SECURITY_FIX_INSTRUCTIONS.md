# Security Fix Instructions - API Key Rotation

## ⚠️ URGENT: Your API keys were exposed and need to be rotated immediately

The `.env.local` file containing your API keys was not being ignored by git. While it was never committed to the repository, it's best practice to rotate these keys as a precaution.

## API Keys That Need Rotation

### 1. Google Gemini API Key ⚡ PRIORITY
**Current key (last 6 chars):** `...wAz-Q`

**How to rotate:**
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Find the existing API key and click **"Delete"** or **"Revoke"**
4. Click **"Create API Key"** to generate a new one
5. Copy the new key and update your `.env.local` file:
   ```
   VITE_GEMINI_API_KEY=your-new-key-here
   ```

### 2. OpenAI API Key ⚡ PRIORITY
**Current key (starts with):** `sk-proj-btwY...`

**How to rotate:**
1. Go to [OpenAI API Keys](https://platform.openai.com/api-keys)
2. Sign in to your OpenAI account
3. Find the existing key (it may have a name/description)
4. Click the **trash icon** to revoke the old key
5. Click **"+ Create new secret key"**
6. Give it a name (e.g., "Bildit Backend - 2025")
7. Copy the new key immediately (you won't see it again!)
8. Update your `.env.local` file:
   ```
   VITE_OPENAI_API_KEY=your-new-key-here
   ```
9. **Important:** Also update this key in your n8n workflow if you're using it there

### 3. Supabase Keys ℹ️ INFO ONLY
**Current project:** `tnwwjwcjdyzajwfbzeyd.supabase.co`

**Good news:** The Supabase `anon` key is designed to be public and is safe to expose in your frontend code. It works with Row Level Security (RLS) policies to protect your data.

**No action needed** for Supabase keys unless:
- You suspect your Supabase service_role key was exposed (it's not in `.env.local`)
- You want to rotate for extra precaution

**If you want to rotate anyway:**
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to **Settings** → **API**
4. Use the regenerate option for the `anon` key
5. Update your `.env.local` file with the new key

## After Rotating Keys

1. **Update your local `.env.local` file** with the new keys
2. **Update any deployed environments** (production, staging, etc.)
3. **Update n8n workflows** if they use the OpenAI key
4. **Test your application** to ensure everything still works
5. **Delete this file** once you've completed the rotation

## Verification Checklist

- [ ] Gemini API key rotated
- [ ] OpenAI API key rotated
- [ ] `.env.local` updated with new keys
- [ ] Application tested and working
- [ ] n8n workflow updated (if applicable)
- [ ] Deployed environments updated (if applicable)
- [ ] Old keys confirmed revoked in respective dashboards

## Future Prevention

✅ The following security measures are now in place:

- `.gitignore` updated to exclude all `.env*` files
- `.env.example` created as a template
- `.env.local` will never be committed to git

## Need Help?

If you encounter issues after rotating keys:
1. Check that `.env.local` has the correct variable names (VITE_*)
2. Restart your dev server (`npm run dev`)
3. Clear your browser cache
4. Check the browser console for API-related errors

---

**Created:** 2025-11-11
**Priority:** URGENT
**Estimated time:** 10 minutes
