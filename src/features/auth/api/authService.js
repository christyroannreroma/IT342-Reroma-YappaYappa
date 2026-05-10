import { supabase } from '../../../shared/config/supabaseClient';

export const authService = {
  async login(username, password) {
    let loginEmail = username;
    
    // 1. Find email by username handle if applicable
    if (username.startsWith('@')) {
      const { data: profile, error: profileErr } = await supabase
        .from('profile')
        .select('profileEmail')
        .eq('profileUser', username)
        .single();
      
      if (profileErr || !profile) {
        throw new Error('Incorrect username or password.\nPlease try again.');
      }
      loginEmail = profile.profileEmail;
    }

    // 2. Perform login
    const { data, error } = await supabase
      .from('account')
      .select('*')
      .eq('accountEmail', loginEmail)
      .eq('accountPassword', password)
      .single();

    if (error || !data) {
      throw new Error('Incorrect username or password.\nPlease try again.');
    }

    return data;
  },

  async register(username, email, password) {
    // 1. Create the account
    const { data: accountData, error: accountError } = await supabase
      .from('account')
      .insert([{ accountEmail: email, accountPassword: password }])
      .select()
      .single();

    if (accountError) throw accountError;

    // 2. Create the associated profile with the username
    const { error: profileError } = await supabase
      .from('profile')
      .insert([{ 
        profileEmail: email, 
        profileUser: username.startsWith('@') ? username : `@${username}`,
        profileRole: 'Member'
      }]);

    if (profileError) throw profileError;

    return accountData;
  },

  async signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    });
    if (error) throw error;
  },

  async syncOAuthUser(supabaseUser) {
    const email = supabaseUser.email;
    
    // 1. Check if account already exists in custom table
    const { data: existingAccount, error: accFetchError } = await supabase
      .from('account')
      .select('*')
      .eq('accountEmail', email)
      .single();

    if (accFetchError && accFetchError.code !== 'PGRST116') throw accFetchError;

    if (!existingAccount) {
      // 2. Auto-register new Google user in custom tables
      const { data: newAccount, error: accInsertError } = await supabase
        .from('account')
        .insert([{ 
          accountEmail: email, 
          accountPassword: 'OAUTH_USER_' + Math.random().toString(36).slice(-8) 
        }])
        .select()
        .single();

      if (accInsertError) throw accInsertError;

      // 3. Create profile with "Username + random numbers" logic
      const randomNum = Math.floor(10000 + Math.random() * 90000);
      const handle = `@Username${randomNum}`;
      const avatar = supabaseUser.user_metadata?.avatar_url || '';

      const { error: profInsertError } = await supabase
        .from('profile')
        .insert([{ 
          profileEmail: email, 
          profileUser: handle,
          profileBio: 'Expressing my style with YappaYappa!',
          avatarURL: avatar,
          profileRole: 'Member'
        }]);

      if (profInsertError) throw profInsertError;

      return newAccount;
    }
    
    return existingAccount;
  }
};
