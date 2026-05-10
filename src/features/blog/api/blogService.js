import { supabase } from '../../../shared/config/supabaseClient';

export const blogService = {
  async fetchBlogs() {
    // 1. Fetch all blog posts
    const { data: postsData, error: postsError } = await supabase
      .from('blogPost')
      .select('*')
      .order('blogDate', { ascending: false });

    if (postsError) throw postsError;

    // 2. Fetch all unique authors (profiles)
    const authorEmails = [...new Set(postsData.map(p => p.authorEmail))].filter(Boolean);
    const { data: profilesData, error: profilesError } = await supabase
      .from('profile')
      .select('profileEmail, profileUser, avatarURL')
      .in('profileEmail', authorEmails);

    if (profilesError) throw profilesError;

    // 3. Manually join the data
    return postsData.map(post => ({
      ...post,
      profiles: profilesData.find(p => p.profileEmail === post.authorEmail) || null
    }));
  },

  async createBlog(blogData) {
    const { data, error } = await supabase
      .from('blogPost')
      .insert([blogData]);

    if (error) throw error;
    return data;
  }
};
