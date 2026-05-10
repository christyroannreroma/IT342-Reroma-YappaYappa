import { supabase } from '../../../shared/config/supabaseClient';

export const profileService = {
  async fetchProfile(email) {
    if (!email) throw new Error('Email is required');
    
    const { data, error } = await supabase
      .from('profile')
      .select('*')
      .eq('profileEmail', email)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async fetchAuthoredBlogs(email) {
    if (!email) throw new Error('Email is required');
    
    const { data, error } = await supabase
      .from('blogPost')
      .select('*')
      .eq('authorEmail', email)
      .order('blogDate', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async updateProfile(email, profileData) {
    if (!email) throw new Error('Email is required');
    
    const { data, error } = await supabase
      .from('profile')
      .update(profileData)
      .eq('profileEmail', email);

    if (error) throw error;
    return data;
  }
};
