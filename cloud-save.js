export function createCloudApi() {
  const cfg = window.SUPABASE_CONFIG || null;
  if (!cfg?.url || !cfg?.anonKey || !window.supabase?.createClient) {
    return {
      enabled: false,
      client: null,
      async signUp() { throw new Error("Supabase ei ole käytössä."); },
      async signIn() { throw new Error("Supabase ei ole käytössä."); },
      async signOut() {},
      async save() { throw new Error("Supabase ei ole käytössä."); },
      async load() { return null; },
      async currentUser() { return null; },
    };
  }

  const client = window.supabase.createClient(cfg.url, cfg.anonKey);

  return {
    enabled: true,
    client,
    async signUp(email, password) {
      const { data, error } = await client.auth.signUp({ email, password });
      if (error) throw error;
      return data;
    },
    async signIn(email, password) {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return data;
    },
    async signOut() {
      await client.auth.signOut();
    },
    async currentUser() {
      const { data, error } = await client.auth.getUser();
      if (error) throw error;
      return data.user;
    },
    async save(gameState) {
      const user = await this.currentUser();
      if (!user) throw new Error("Kirjaudu sisään ennen pilvitallennusta.");
      const payload = {
        user_id: user.id,
        progress: gameState,
        updated_at: new Date().toISOString(),
      };
      const { error } = await client.from("player_saves").upsert(payload, { onConflict: "user_id" });
      if (error) throw error;
      return true;
    },
    async load() {
      const user = await this.currentUser();
      if (!user) return null;
      const { data, error } = await client
        .from("player_saves")
        .select("progress")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data?.progress ?? null;
    },
  };
}
