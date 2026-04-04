// ══════════════════════════════════════════════════════════════════
//  SkillBridge AI — Supabase Database Service
//  Manages all database operations for users, progress, and activity
// ══════════════════════════════════════════════════════════════════

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

console.log('🔍 Supabase Config:', {
  URL: SUPABASE_URL ? '✓ set' : '✗ missing',
  KEY: SUPABASE_KEY ? '✓ set (length: ' + SUPABASE_KEY.length + ')' : '✗ missing',
});

// ─── Initialize Supabase Client ──────────────────────────────────
let supabase = null;
let isConnected = false;

async function initializeSupabase() {
  try {
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      throw new Error('SUPABASE_URL or SUPABASE_KEY is not set in .env');
    }

    supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
    
    // Test connection by trying to access a table
    const { error } = await supabase.from('users').select('count').limit(1);
    
    // If we get a response (even if table doesn't exist), connection is live
    if (error) {
      if (error.message?.includes('Could not find the table')) {
        console.log('⚠️  Supabase connected but tables not created yet');
        console.log('💡 Tables will be created automatically on first use');
        isConnected = true; // Connection works, just no tables
        return true;
      } else if (error.code === 'PGRST116') {
        // No rows returned - table exists but is empty
        isConnected = true;
        console.log('✅ Supabase connected successfully');
        return true;
      } else {
        throw error;
      }
    }
    
    isConnected = true;
    console.log('✅ Supabase connected successfully');
    return true;
  } catch (err) {
    console.error('❌ Failed to connect to Supabase:', err.message);
    isConnected = false;
    return false;
  }
}

// ─── Get Supabase Client ────────────────────────────────────────
function getSupabase() {
  if (!supabase) {
    throw new Error('Supabase not initialized. Call initializeSupabase() first.');
  }
  return supabase;
}

// ─── Check Connection Status ────────────────────────────────────
function isSupabaseConnected() {
  return isConnected;
}

// ─── User Operations ────────────────────────────────────────────

async function getUser(userId) {
  try {
    if (!isConnected) {
      console.warn('⚠️ Supabase not connected, using in-memory fallback');
      return null;
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    // If table doesn't exist, return null (will use fallback in-memory)
    if (error?.message?.includes('Could not find the table')) {
      console.log('💾 Table not yet created, using in-memory storage');
      return null;
    }

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  } catch (err) {
    console.warn('⚠️ Supabase query failed, using fallback:', err.message);
    return null;
  }
}

async function upsertUser(userId, userData) {
  try {
    if (!isConnected) {
      console.warn('⚠️ Supabase not connected, skipping save');
      return null;
    }

    const { data, error } = await supabase
      .from('users')
      .upsert({
        id: userId,
        ...userData,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    console.log('✅ User saved to Supabase');
    return data;
  } catch (err) {
    console.error('Error saving user:', err.message);
    return null;
  }
}

async function updateUserXP(userId, xpGain, activity) {
  try {
    if (!isConnected) {
      console.warn('⚠️ Supabase not connected, skipping XP update');
      return null;
    }

    // Get current user
    const user = await getUser(userId);
    if (!user) {
      console.warn('User not found, creating new user');
      return await upsertUser(userId, {
        name: 'Learner',
        level: 1,
        xp: xpGain,
        xpToNextLevel: 200,
        badges: [],
        skills: {},
        recentActivity: [{ action: activity, xp: xpGain, time: new Date().toISOString() }],
      });
    }

    // Calculate new level
    let newXP = (user.xp || 0) + xpGain;
    let newLevel = user.level || 1;
    let xpToNextLevel = user.xpToNextLevel || 200;

    while (newXP >= xpToNextLevel) {
      newXP -= xpToNextLevel;
      newLevel += 1;
      xpToNextLevel = Math.floor(xpToNextLevel * 1.5);
    }

    // Update activity
    const currentActivity = user.recentActivity || [];
    const newActivity = [
      { action: activity, xp: xpGain, time: new Date().toISOString() },
      ...currentActivity.slice(0, 9),
    ];

    // Save to database
    const { data, error } = await supabase
      .from('users')
      .update({
        xp: newXP,
        level: newLevel,
        xpToNextLevel,
        recentActivity: newActivity,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    console.log('✅ XP updated in Supabase');
    return data;
  } catch (err) {
    console.error('Error updating XP:', err.message);
    return null;
  }
}

async function addBadge(userId, badgeTitle) {
  try {
    if (!isConnected) return null;

    const user = await getUser(userId);
    if (!user) return null;

    const badges = user.badges || [];
    if (!badges.includes(badgeTitle)) {
      badges.push(badgeTitle);

      const { data, error } = await supabase
        .from('users')
        .update({ badges, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      console.log('✅ Badge added in Supabase');
      return data;
    }
  } catch (err) {
    console.error('Error adding badge:', err.message);
    return null;
  }
}

// ─── Gigs/Tasks Operations ────────────────────────────────────

async function getUserGigs(userId) {
  try {
    if (!isConnected) return [];

    const { data, error } = await supabase
      .from('user_gigs')
      .select('*')
      .eq('user_id', userId);

    if (error && error.code !== 'PGRST116') throw error;
    return data || [];
  } catch (err) {
    console.error('Error fetching gigs:', err.message);
    return [];
  }
}

async function saveGigProgress(userId, gigId, status, progress) {
  try {
    if (!isConnected) return null;

    const { data, error } = await supabase
      .from('user_gigs')
      .upsert({
        user_id: userId,
        gig_id: gigId,
        status, // 'not-started', 'in-progress', 'completed'
        progress,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    console.log('✅ Gig progress saved to Supabase');
    return data;
  } catch (err) {
    console.error('Error saving gig progress:', err.message);
    return null;
  }
}

async function getApplications(userId) {
  try {
    if (!isConnected) return [];

    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error?.message?.includes('Could not find the table')) {
      console.log('💾 Applications table not found, returning empty list');
      return [];
    }

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('Error fetching applications:', err.message);
    return [];
  }
}

async function saveApplication(application) {
  try {
    if (!isConnected) return null;

    const { data, error } = await supabase
      .from('applications')
      .upsert({
        id: application.id,
        user_id: application.userId,
        gig_id: application.gigId,
        title: application.title,
        date: application.date,
        status: application.status || 'Pending',
        status_updated: application.statusUpdated || new Date().toISOString(),
        recruiter: application.recruiter || null,
        has_new_message: application.hasNewMessage || false,
        unread_count: application.unreadCount || 0,
      })
      .select()
      .single();

    if (error) throw error;
    console.log('✅ Application saved to Supabase');
    return data;
  } catch (err) {
    console.error('Error saving application:', err.message);
    return null;
  }
}

module.exports = {
  initializeSupabase,
  getSupabase,
  isSupabaseConnected,
  getUser,
  upsertUser,
  updateUserXP,
  addBadge,
  getUserGigs,
  saveGigProgress,
  getApplications,
  saveApplication,
};
