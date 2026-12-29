/**
 * The database's shape. Regenerate it after every migration:
 * `npx supabase gen types typescript --project-id <ref> > src/types/database.types.ts`
 */
export type Database = {
  public: {
    Tables: {
      members: {
        Row: { id: string; owner_id: string; name: string; email: string; role: 'admin' | 'member'; joined_at: string };
        Insert: { name: string; email: string; role: 'admin' | 'member' };
        Update: Partial<{ name: string; email: string; role: 'admin' | 'member' }>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
