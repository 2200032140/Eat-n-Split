const supabase = require('../config/supabase');

/**
 * Sync users from auth.users to public.users
 * This ensures all authenticated users have profiles in public.users
 */
async function syncUsersFromAuth() {
  try {
    // Get all auth users (using admin API)
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
    
    if (authError) {
      console.error('Error fetching auth users:', authError);
      return { success: false, error: authError.message };
    }

    console.log(`Found ${authUsers.users.length} users in auth.users`);

    let synced = 0;
    let errors = 0;

    for (const authUser of authUsers.users) {
      try {
        // Check if user profile exists
        const { data: existingUser } = await supabase
          .from('users')
          .select('id')
          .eq('id', authUser.id)
          .single();

        if (!existingUser) {
          // Create user profile
          const { error: insertError } = await supabase
            .from('users')
            .insert({
              id: authUser.id,
              name: authUser.user_metadata?.name || 
                    authUser.user_metadata?.full_name ||
                    authUser.email?.split('@')[0] || 
                    'User',
              email: authUser.email
            });

          if (insertError) {
            console.error(`Error creating profile for ${authUser.email}:`, insertError);
            errors++;
          } else {
            console.log(`✓ Created profile for ${authUser.email}`);
            synced++;
          }
        } else {
          // Update email if it changed
          const { error: updateError } = await supabase
            .from('users')
            .update({ email: authUser.email })
            .eq('id', authUser.id);

          if (updateError) {
            console.error(`Error updating profile for ${authUser.email}:`, updateError);
          }
        }
      } catch (err) {
        console.error(`Error processing user ${authUser.email}:`, err);
        errors++;
      }
    }

    return {
      success: true,
      synced,
      errors,
      total: authUsers.users.length
    };
  } catch (error) {
    console.error('Sync error:', error);
    return { success: false, error: error.message };
  }
}

// Run if called directly
if (require.main === module) {
  syncUsersFromAuth()
    .then(result => {
      console.log('\nSync completed:', result);
      process.exit(result.success ? 0 : 1);
    })
    .catch(err => {
      console.error('Fatal error:', err);
      process.exit(1);
    });
}

module.exports = { syncUsersFromAuth };

