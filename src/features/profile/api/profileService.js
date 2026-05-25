import { supabase } from '../../../shared/config/supabaseClient';

// Helper timeout wrapper (2 seconds) to keep database actions extremely fast and robust
const withTimeout = (promise, label, ms = 2000) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`Timeout during ${label}`)), ms))
  ]);
};

export const profileService = {
  async fetchProfile(email) {
    if (!email) throw new Error('Email is required');
    
    try {
      const { data, error } = await withTimeout(
        supabase.from('profile').select('*').eq('profileEmail', email).single(),
        "fetching profile record",
        10000
      );

      if (error && error.code !== 'PGRST116') throw error;
      
      if (data) return data;
    } catch (err) {
      console.warn("[profileService.fetchProfile] Timed out or failed, utilizing local sync fallback:", err);
      // Fallback check in local storage profiles
      const localProfiles = JSON.parse(localStorage.getItem("yappa_local_profiles") || "[]");
      const matched = localProfiles.find(p => p.profileEmail?.toLowerCase() === email.toLowerCase());
      if (matched) return matched;
    }

    return {
      profileEmail: email,
      profileUser: email.split('@')[0],
      avatarURL: "https://api.dicebear.com/7.x/avataaars/svg?seed=" + email,
      profileBio: 'Expressing my style with YappaYappa!',
      profileRole: 'Member',
      totalHearts: 0
    };
  },

  async fetchAuthoredBlogs(email) {
    if (!email) throw new Error('Email is required');
    
    try {
      const { data, error } = await withTimeout(
        supabase.from('blogPost').select('*').eq('authorEmail', email).order('blogDate', { ascending: false }),
        "fetching authored blogs",
        15000
      );

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn("[profileService.fetchAuthoredBlogs] Timed out or failed:", err);
      return [];
    }
  },

  async updateProfile(email, profileData) {
    if (!email) throw new Error('Email is required');
    
    try {
      const { data, error } = await withTimeout(
        supabase.from('profile').update(profileData).eq('profileEmail', email),
        "updating profile record",
        10000
      );

      if (error) throw error;
      
      // Update local storage too to keep dynamic changes instant
      const localProfiles = JSON.parse(localStorage.getItem("yappa_local_profiles") || "[]");
      const idx = localProfiles.findIndex(p => p.profileEmail?.toLowerCase() === email.toLowerCase());
      if (idx !== -1) {
        localProfiles[idx] = { ...localProfiles[idx], ...profileData };
        localStorage.setItem("yappa_local_profiles", JSON.stringify(localProfiles));
      }

      return data;
    } catch (err) {
      console.warn("[profileService.updateProfile] Timed out or failed:", err);
      throw err;
    }
  }
};
