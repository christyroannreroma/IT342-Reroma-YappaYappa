import { supabase } from '../../../shared/config/supabaseClient';

// Helper timeout wrapper (2 seconds) to keep database actions extremely fast and robust
const withTimeout = (promise, label, ms = 2000) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`Timeout during ${label}`)), ms))
  ]);
};

export const blogService = {
  async fetchBlogs() {
    // 1. Fetch all blog posts from Supabase directly with a 15-second timeout to allow base64 images
    const { data: postsData, error: postsError } = await withTimeout(
      supabase.from('blogPost').select('*').order('blogDate', { ascending: false }),
      "fetching blog posts",
      15000
    );

    if (postsError) throw postsError;
    if (!postsData || postsData.length === 0) return [];

    // 2. Fetch unique authors (profiles)
    const authorEmails = [...new Set(postsData.map(p => p.authorEmail))].filter(Boolean);
    
    let profilesData = [];
    try {
      const { data: profs, error: profilesError } = await withTimeout(
        supabase.from('profile').select('profileEmail, profileUser, avatarURL').in('profileEmail', authorEmails),
        "fetching authors profile info"
      );
      if (!profilesError && profs) {
        profilesData = profs;
      }
    } catch (e) {
      console.warn("Author profiles join timed out, falling back to clean defaults:", e);
    }

    // 3. Join the data in memory
    return postsData.map(post => ({
      ...post,
      profiles: profilesData.find(p => p.profileEmail === post.authorEmail) || {
        profileEmail: post.authorEmail,
        profileUser: post.authorEmail.split('@')[0],
        avatarURL: "https://api.dicebear.com/7.x/avataaars/svg?seed=" + post.authorEmail
      }
    }));
  },

  async createBlog(blogData) {
    try {
      // 1. Try to insert with full styling metadata (15 seconds timeout to allow image uploads to complete)
      const { data, error } = await withTimeout(
        supabase.from('blogPost').insert([blogData]).select().single(),
        "creating full blog post",
        15000
      );
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn("[blogService.createBlog] Full insert failed or timed out. Retrying with clean core schema fields...", err);
      
      // 2. Fall back to standard core columns only to bypass styling schema discrepancies
      const cleanData = {
        blogTitle: blogData.blogTitle,
        blogDesc: blogData.blogDesc,
        blogImage: blogData.blogImage,
        blogColor: blogData.blogColor,
        blogDate: blogData.blogDate,
        blogLikes: blogData.blogLikes || 0,
        authorEmail: blogData.authorEmail
      };

      const { data, error } = await withTimeout(
        supabase.from('blogPost').insert([cleanData]).select().single(),
        "creating fallback blog post",
        15000
      );

      if (error) {
        console.error("[blogService.createBlog] Fallback insert failed too:", error);
        throw error;
      }
      return data;
    }
  },

  // --- FAVORITES OPERATIONS ---
  async getFavoriteStatus(userEmail, blogId) {
    if (!userEmail) return false;
    
    const { data, error } = await withTimeout(
      supabase.from('myFavorites').select('*').eq('userEmail', userEmail).eq('blog_id', blogId),
      "getting favorite status"
    );

    if (error) throw error;
    return data && data.length > 0;
  },

  async toggleFavorite(userEmail, blogId, postAuthorEmail) {
    if (!userEmail) return false;

    // 1. Check current status from the database
    const isFav = await this.getFavoriteStatus(userEmail, blogId);

    if (isFav) {
      // Remove favorite from Supabase directly
      const { error } = await withTimeout(
        supabase.from('myFavorites').delete().eq('userEmail', userEmail).eq('blog_id', blogId),
        "deleting favorite"
      );

      if (error) throw error;
      return false;
    } else {
      // Add favorite to Supabase directly
      const { error } = await withTimeout(
        supabase.from('myFavorites').insert([{ userEmail, blog_id: blogId }]),
        "inserting favorite"
      );

      if (error) throw error;

      // Generate a notification for the author if they are not the favoriting user
      if (postAuthorEmail && postAuthorEmail !== userEmail) {
        await this.createNotification(postAuthorEmail, userEmail, blogId, 'favorite');
      }

      return true;
    }
  },

  async fetchFavorites(userEmail) {
    if (!userEmail) return [];
    
    // Fetch all favorite records for the user from Supabase
    const { data: favData, error: favError } = await withTimeout(
      supabase.from('myFavorites').select('blog_id').eq('userEmail', userEmail),
      "fetching favorite list records"
    );

    if (favError) throw favError;

    const blogIds = favData.map(f => f.blog_id);
    if (blogIds.length === 0) return [];

    // Fetch the blog posts for these ids directly from the database with a 15-second timeout
    const { data: postsData, error: postsError } = await withTimeout(
      supabase.from('blogPost').select('*').in('blogID', blogIds),
      "fetching favorite posts",
      15000
    );

    if (postsError) throw postsError;

    // Join with author profiles
    const authorEmails = [...new Set(postsData.map(p => p.authorEmail))].filter(Boolean);
    let profilesData = [];
    try {
      const { data: profs, error: profilesError } = await withTimeout(
        supabase.from('profile').select('profileEmail, profileUser, avatarURL').in('profileEmail', authorEmails),
        "joining favorite profiles"
      );
      if (!profilesError && profs) {
        profilesData = profs;
      }
    } catch (e) {
      console.warn("Favorite profiles join timed out:", e);
    }

    return postsData.map(post => ({
      ...post,
      profiles: profilesData.find(p => p.profileEmail === post.authorEmail) || {
        profileEmail: post.authorEmail,
        profileUser: post.authorEmail.split('@')[0],
        avatarURL: "https://api.dicebear.com/7.x/avataaars/svg?seed=" + post.authorEmail
      }
    }));
  },

  // --- NOTIFICATIONS OPERATIONS ---
  async fetchNotifications(userEmail) {
    if (!userEmail) return [];

    const { data: notifData, error: notifError } = await withTimeout(
      supabase.from('notifications').select('*').eq('user_email', userEmail).order('created_at', { ascending: false }),
      "fetching notifications list"
    );

    if (notifError) throw notifError;
    if (!notifData || notifData.length === 0) return [];

    // Fetch unique senders and posts to join in memory
    const senderEmails = [...new Set(notifData.map(n => n.sender_email))].filter(Boolean);
    const blogIds = [...new Set(notifData.map(n => n.blog_id))].filter(Boolean);

    let senders = [];
    let posts = [];
    try {
      const [sendersRes, postsRes] = await Promise.all([
        withTimeout(supabase.from('profile').select('profileEmail, profileUser, avatarURL').in('profileEmail', senderEmails), "joining notification profiles"),
        withTimeout(supabase.from('blogPost').select('blogID, blogTitle').in('blogID', blogIds), "joining notification blog titles")
      ]);
      senders = sendersRes.data || [];
      posts = postsRes.data || [];
    } catch (e) {
      console.warn("Notification joins timed out:", e);
    }

    return notifData.map(notif => {
      let resolvedType = 'like';
      if (notif.isStarred === true) {
        resolvedType = 'favorite';
      } else if (notif.isLiked === true) {
        resolvedType = 'like';
      }

      return {
        ...notif,
        type: resolvedType,
        senderProfile: senders.find(p => p.profileEmail === notif.sender_email) || {
          profileEmail: notif.sender_email,
          profileUser: notif.sender_email.split('@')[0],
          avatarURL: "https://api.dicebear.com/7.x/avataaars/svg?seed=" + notif.sender_email
        },
        blogPost: posts.find(b => b.blogID === notif.blog_id) || null
      };
    });
  },

  async createNotification(receiverEmail, senderEmail, blogId, type) {
    if (!receiverEmail || !senderEmail || !blogId) return null;
    if (receiverEmail === senderEmail) return null; // Don't notify self

    // 1-hour anti-spam protection: Check if a notification for this action was sent in the last 1 hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    
    let existing = [];
    try {
      const { data, error } = await withTimeout(
        supabase.from('notifications').select('created_at').eq('user_email', receiverEmail).eq('sender_email', senderEmail).eq('blog_id', blogId).gte('created_at', oneHourAgo),
        "checking duplicate notifications"
      );
      if (!error && data) {
        existing = data;
      }
    } catch (e) {
      console.warn("Duplicate notification check failed or timed out:", e);
    }

    if (existing && existing.length > 0) {
      console.log("Notification throttled by database 1-hour anti-spam check.");
      return null;
    }

    const newNotifObj = {
      user_email: receiverEmail,
      sender_email: senderEmail,
      blog_id: blogId,
      is_read: false,
      created_at: new Date().toISOString(),
      isLiked: type === 'like',
      isStarred: type === 'favorite'
    };

    const { data, error } = await withTimeout(
      supabase.from('notifications').insert([newNotifObj]).select().single(),
      "inserting notification"
    );

    if (error) throw error;
    return data;
  },

  async markNotificationsAsRead(userEmail) {
    if (!userEmail) return;
    const { error } = await withTimeout(
      supabase.from('notifications').update({ is_read: true }).eq('user_email', userEmail),
      "marking notifications as read"
    );

    if (error) throw error;
  },

  async recalculateTotalHearts(authorEmail) {
    if (!authorEmail) return;
    try {
      const { data: posts, error: fetchErr } = await withTimeout(
        supabase.from('blogPost').select('blogLikes').eq('authorEmail', authorEmail),
        "fetching author likes",
        10000
      );
      if (fetchErr) throw fetchErr;

      const total = (posts || []).reduce((sum, p) => sum + (p.blogLikes || 0), 0);
      
      await withTimeout(
        supabase.from('profile').update({ totalHearts: total }).eq('profileEmail', authorEmail),
        "updating profile totalHearts"
      );
      console.log(`[blogService.recalculateTotalHearts] Successfully updated totalHearts to ${total} for ${authorEmail}`);
    } catch (e) {
      console.warn("[blogService.recalculateTotalHearts] Failed or timed out:", e);
    }
  }
};
