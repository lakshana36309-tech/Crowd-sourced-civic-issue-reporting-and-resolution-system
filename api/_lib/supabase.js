const { createClient } = require('@supabase/supabase-js');

// Service role key — only ever used here, on the server. Never sent to the browser.
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

module.exports = supabase;
