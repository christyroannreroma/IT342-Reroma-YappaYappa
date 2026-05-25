import { supabase } from '../../../shared/config/supabaseClient';

// Helper timeout wrapper (2 seconds) to keep database actions extremely fast and robust
const withTimeout = (promise, label, ms = 2000) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`Timeout during ${label}`)), ms))
  ]);
};

// Ensure fallback lists are initialized
const initLocalAuthData = () => {
  if (!localStorage.getItem("yappa_local_accounts")) {
    localStorage.setItem("yappa_local_accounts", JSON.stringify([]));
  }
  if (!localStorage.getItem("yappa_local_profiles")) {
    localStorage.setItem("yappa_local_profiles", JSON.stringify([]));
  }
};

export const authService = {
  async signInWithGoogle() {
    console.log("[authService.signInWithGoogle] Initiating strict Google Auth with account chooser...");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: {
          prompt: 'select_account' // Strictly prompt to choose a Google account
        }
      }
    });
    if (error) throw error;
  },

  async checkProfileExists(email) {
    if (!email) return false;
    initLocalAuthData();
    try {
      const { data, error } = await withTimeout(
        supabase.from('profile').select('profileEmail').eq('profileEmail', email).single(),
        "checking profile exists",
        10000
      );
      
      if (error && error.code !== 'PGRST116') {
        console.error("[authService.checkProfileExists] Error:", error);
      }
      return !!data;
    } catch (err) {
      console.warn("[authService.checkProfileExists] Timed out or failed, checking local profiles:", err);
      const localProfiles = JSON.parse(localStorage.getItem("yappa_local_profiles") || "[]");
      return localProfiles.some(p => p.profileEmail?.toLowerCase() === email.toLowerCase());
    }
  },

  async getAccount(email) {
    if (!email) throw new Error("Email is required");
    initLocalAuthData();

    try {
      // Fetch existing account from the custom table
      const { data: existing, error } = await withTimeout(
        supabase.from('account').select('*').eq('accountEmail', email).single(),
        "getting custom account record"
      );

      if (error && error.code !== 'PGRST116') throw error;
      if (existing) return existing;

      // Auto-create in custom account table to maintain integrity
      const { data: created, error: createError } = await withTimeout(
        supabase.from('account').insert([{ 
          accountEmail: email, 
          accountPassword: 'GOOGLE_OAUTH_USER_' + Math.random().toString(36).slice(-8)
        }]).select().single(),
        "auto-creating custom account record"
      );

      if (createError) throw createError;
      return created;
    } catch (err) {
      console.warn("[authService.getAccount] Timed out or failed, utilizing local sync fallback:", err);
      const localAccounts = JSON.parse(localStorage.getItem("yappa_local_accounts") || "[]");
      const matched = localAccounts.find(acc => acc.accountEmail?.toLowerCase() === email.toLowerCase());
      if (matched) return matched;

      // Create local fallback record
      const newAcc = { 
        accountEmail: email, 
        accountPassword: 'GOOGLE_OAUTH_USER_LOCAL_' + Math.random().toString(36).slice(-8)
      };
      localAccounts.push(newAcc);
      localStorage.setItem("yappa_local_accounts", JSON.stringify(localAccounts));
      return newAcc;
    }
  },

  async registerOAuthProfile(email, profileData) {
    if (!email) throw new Error("Email is required");
    initLocalAuthData();

    // 1. Ensure account is registered in custom account table (uses RLS timeout/fallback internally)
    const accountRecord = await this.getAccount(email);

    // 2. Insert profile record in custom profile table with 2s timeout
    const handle = profileData.profileUser.startsWith('@') ? profileData.profileUser : `@${profileData.profileUser}`;
    
    try {
      const { error: profInsertError } = await withTimeout(
        supabase.from('profile').insert([{
          profileEmail: email,
          profileUser: handle,
          profileBio: profileData.profileBio || 'Expressing my style with YappaYappa!',
          avatarURL: profileData.avatarURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
          profileRole: 'Member',
          profileColor: profileData.profileColor || '#ff9ec1',
          pageColor: profileData.pageColor || '#ffe4e8'
        }]),
        "inserting custom profile record"
      );

      if (profInsertError) throw profInsertError;
      console.log("[authService.registerOAuthProfile] Supabase profile insert completed successfully.");
    } catch (err) {
      console.warn("[authService.registerOAuthProfile] Profile insertion failed or timed out. Syncing locally:", err);
    }

    // Always sync local fallback storage to keep the session alive instantly
    const localAccounts = JSON.parse(localStorage.getItem("yappa_local_accounts") || "[]");
    if (!localAccounts.some(acc => acc.accountEmail?.toLowerCase() === email.toLowerCase())) {
      localAccounts.push(accountRecord);
      localStorage.setItem("yappa_local_accounts", JSON.stringify(localAccounts));
    }

    const localProfiles = JSON.parse(localStorage.getItem("yappa_local_profiles") || "[]");
    if (!localProfiles.some(prof => prof.profileEmail?.toLowerCase() === email.toLowerCase())) {
      localProfiles.push({
        profileEmail: email,
        profileUser: handle,
        profileBio: profileData.profileBio || 'Expressing my style with YappaYappa!',
        avatarURL: profileData.avatarURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        profileRole: 'Member',
        profileColor: profileData.profileColor || '#ff9ec1',
        pageColor: profileData.pageColor || '#ffe4e8'
      });
      localStorage.setItem("yappa_local_profiles", JSON.stringify(localProfiles));
    }

    return accountRecord;
  }
};
