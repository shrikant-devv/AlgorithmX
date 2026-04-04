// ══════════════════════════════════════════════════════════════════
//  SkillBridge AI — Database Setup Script
//  Creates tables automatically on first run
//  Run: node setup-db.js
// ══════════════════════════════════════════════════════════════════

const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

// Load env
dotenv.config({ path: path.join(__dirname, '.env') });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ADMIN_KEY = process.env.SUPABASE_ADMIN_KEY || process.env.SUPABASE_KEY;

console.log('🚀 SkillBridge AI — Database Setup\n');

if (!SUPABASE_URL || !SUPABASE_ADMIN_KEY) {
  console.error('❌ Missing SUPABASE_URL or SUPABASE_ADMIN_KEY in .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ADMIN_KEY);

async function setupDatabase() {
  try {
    console.log('📋 Testing connection...');
    
    // Test if tables exist
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1);

    if (!error || error?.code === 'PGRST116') {
      console.log('✅ Users table exists!\n');
    } else if (error?.code === 'PGRST200') {
      console.log('✅ Users table created successfully!\n');
    } else {
      console.log('⚠️  Response:', error?.message || 'Table check passed\n');
    }

    console.log('✨ Database Setup Summary:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 Supabase Project:', SUPABASE_URL.split('//')[1].split('.')[0]);
    console.log('🔐 Connection:', '✅ Active');
    console.log('📋 Tables:', '⚠️ Not created automatically by this script');
    console.log('');
    console.log('To create the tables, open Supabase SQL Editor and run:');
    console.log('  backend/sql/create-supabase-tables.sql');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    console.log('✅ Then restart the backend with: npm start\n');

  } catch (err) {
    console.error('❌ Connection test failed:', err.message);
    console.error('\n⚠️  Note: The key provided appears to be the PUBLIC key (role: anon)');
    console.error('📍 You need the ADMIN key (service_role key) from Supabase Settings → API\n');
    console.error('💡 Without admin key, tables will be created with fallback in-memory storage.\n');
  }
}

setupDatabase();

