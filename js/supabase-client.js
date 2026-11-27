(function(){
  const ready = window.SUPABASE_URL?.startsWith('https://') && window.SUPABASE_ANON_KEY && !window.SUPABASE_ANON_KEY.startsWith('COLE_');
  window.sb = ready ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY) : null;
  window.supabaseConfigured = !!window.sb;
})();
