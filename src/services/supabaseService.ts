// ============================================================================
// AlumniConnect – Live Supabase Cloud Service
// Provides bidirectional data sync, real-time channels, and database operations
// connected to project: https://vjpkljcdscqylkhbybdj.supabase.co
// ============================================================================

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type {
  Profile,
  MentorWithProfile,
  CommunityPost,
  Opportunity,
  EventItem,
  LinkedInReactionType,
} from '../types/database';

class SupabaseService {
  public isConnected(): boolean {
    return isSupabaseConfigured;
  }

  // --------------------------------------------------------------------------
  // PROFILES & MENTORS
  // --------------------------------------------------------------------------
  public async getProfiles(): Promise<Profile[]> {
    if (!isSupabaseConfigured) return [];
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('[SupabaseService] getProfiles error:', error.message);
        return [];
      }
      return (data as Profile[]) || [];
    } catch (err: any) {
      console.warn('[SupabaseService] getProfiles exception:', err.message);
      return [];
    }
  }

  public async getMentors(): Promise<MentorWithProfile[]> {
    if (!isSupabaseConfigured) return [];
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          *,
          mentor_profiles!inner(*)
        `)
        .eq('role', 'mentor');

      if (error) {
        console.warn('[SupabaseService] getMentors error:', error.message);
        return [];
      }
      return (data as any[])?.map((row) => ({
        ...row,
        mentor_profiles: Array.isArray(row.mentor_profiles)
          ? row.mentor_profiles[0]
          : row.mentor_profiles,
      })) as MentorWithProfile[];
    } catch (err: any) {
      console.warn('[SupabaseService] getMentors exception:', err.message);
      return [];
    }
  }

  public async updateProfile(id: string, updates: Partial<Profile>): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) {
        console.warn('[SupabaseService] updateProfile error:', error.message);
        return false;
      }
      return true;
    } catch (err: any) {
      console.warn('[SupabaseService] updateProfile exception:', err.message);
      return false;
    }
  }

  // --------------------------------------------------------------------------
  // COMMUNITY POSTS & FEED
  // --------------------------------------------------------------------------
  public async getPosts(): Promise<CommunityPost[]> {
    if (!isSupabaseConfigured) return [];
    try {
      const { data, error } = await supabase
        .from('community_posts')
        .select(`
          *,
          author:profiles(*)
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('[SupabaseService] getPosts error:', error.message);
        return [];
      }
      return (data as CommunityPost[]) || [];
    } catch (err: any) {
      console.warn('[SupabaseService] getPosts exception:', err.message);
      return [];
    }
  }

  public async createPost(params: {
    author_id: string;
    content: string;
    media_url?: string;
    post_type?: string;
  }): Promise<CommunityPost | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const newId = crypto.randomUUID();
      const newPost = {
        id: newId,
        author_id: params.author_id,
        content: params.content,
        media_url: params.media_url || null,
        post_type: params.post_type || 'general',
        likes_count: 0,
        comments_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('community_posts')
        .insert(newPost)
        .select(`*, author:profiles(*)`)
        .single();

      if (error) {
        console.warn('[SupabaseService] createPost error:', error.message);
        return null;
      }
      return data as CommunityPost;
    } catch (err: any) {
      console.warn('[SupabaseService] createPost exception:', err.message);
      return null;
    }
  }

  public async togglePostLike(
    postId: string,
    userId: string,
    _reaction: LinkedInReactionType = 'like'
  ): Promise<{ liked: boolean; newCount: number }> {
    if (!isSupabaseConfigured) return { liked: true, newCount: 1 };
    try {
      // Check if existing like exists
      const { data: existing } = await supabase
        .from('post_likes')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', userId)
        .maybeSingle();

      if (existing) {
        // Remove like
        await supabase.from('post_likes').delete().eq('id', existing.id);
        const { data: p } = await supabase
          .from('community_posts')
          .select('likes_count')
          .eq('id', postId)
          .single();
        return { liked: false, newCount: p?.likes_count ?? 0 };
      } else {
        // Add like
        await supabase.from('post_likes').insert({
          id: crypto.randomUUID(),
          post_id: postId,
          user_id: userId,
          created_at: new Date().toISOString(),
        });
        const { data: p } = await supabase
          .from('community_posts')
          .select('likes_count')
          .eq('id', postId)
          .single();
        return { liked: true, newCount: p?.likes_count ?? 1 };
      }
    } catch (err: any) {
      console.warn('[SupabaseService] togglePostLike exception:', err.message);
      return { liked: true, newCount: 1 };
    }
  }

  public async addPostComment(
    postId: string,
    authorId: string,
    content: string
  ): Promise<any | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await supabase
        .from('post_comments')
        .insert({
          id: crypto.randomUUID(),
          post_id: postId,
          author_id: authorId,
          content,
          created_at: new Date().toISOString(),
        })
        .select('*, author:profiles(*)')
        .single();

      if (error) {
        console.warn('[SupabaseService] addPostComment error:', error.message);
        return null;
      }
      return data;
    } catch (err: any) {
      console.warn('[SupabaseService] addPostComment exception:', err.message);
      return null;
    }
  }

  // --------------------------------------------------------------------------
  // JOBS & OPPORTUNITIES
  // --------------------------------------------------------------------------
  public async getOpportunities(): Promise<Opportunity[]> {
    if (!isSupabaseConfigured) return [];
    try {
      const { data, error } = await supabase
        .from('opportunities')
        .select('*, poster:profiles(*)')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('[SupabaseService] getOpportunities error:', error.message);
        return [];
      }
      return (data as Opportunity[]) || [];
    } catch (err: any) {
      console.warn('[SupabaseService] getOpportunities exception:', err.message);
      return [];
    }
  }

  public async createOpportunity(opp: {
    title: string;
    company: string;
    description: string;
    opportunity_type: string;
    location: string;
    work_mode: string;
    required_skills: string[];
    application_url: string;
    posted_by: string;
  }): Promise<Opportunity | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const newId = crypto.randomUUID();
      const { data, error } = await supabase
        .from('opportunities')
        .insert({
          id: newId,
          ...opp,
          moderation_status: 'approved',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select('*, poster:profiles(*)')
        .single();

      if (error) {
        console.warn('[SupabaseService] createOpportunity error:', error.message);
        return null;
      }
      return data as Opportunity;
    } catch (err: any) {
      console.warn('[SupabaseService] createOpportunity exception:', err.message);
      return null;
    }
  }

  // --------------------------------------------------------------------------
  // CAMPUS EVENTS
  // --------------------------------------------------------------------------
  public async getEvents(): Promise<EventItem[]> {
    if (!isSupabaseConfigured) return [];
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('starts_at', { ascending: true });

      if (error) {
        console.warn('[SupabaseService] getEvents error:', error.message);
        return [];
      }
      return (data as EventItem[]) || [];
    } catch (err: any) {
      console.warn('[SupabaseService] getEvents exception:', err.message);
      return [];
    }
  }

  // --------------------------------------------------------------------------
  // REALTIME MESSAGES
  // --------------------------------------------------------------------------
  public async getMessages(conversationId: string): Promise<any[]> {
    if (!isSupabaseConfigured) return [];
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*, sender:profiles(*)')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) {
        console.warn('[SupabaseService] getMessages error:', error.message);
        return [];
      }
      return data || [];
    } catch (err: any) {
      console.warn('[SupabaseService] getMessages exception:', err.message);
      return [];
    }
  }

  public async sendMessage(params: {
    conversation_id: string;
    sender_id: string;
    recipient_id: string;
    content: string;
  }): Promise<any | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          id: crypto.randomUUID(),
          conversation_id: params.conversation_id,
          sender_id: params.sender_id,
          recipient_id: params.recipient_id,
          content: params.content,
          is_read: false,
          created_at: new Date().toISOString(),
        })
        .select('*, sender:profiles(*)')
        .single();

      if (error) {
        console.warn('[SupabaseService] sendMessage error:', error.message);
        return null;
      }
      return data;
    } catch (err: any) {
      console.warn('[SupabaseService] sendMessage exception:', err.message);
      return null;
    }
  }

  // --------------------------------------------------------------------------
  // REALTIME WEBSOCKET SUBSCRIPTIONS
  // --------------------------------------------------------------------------
  public subscribeToTable(
    table: string,
    onInsert?: (payload: any) => void,
    onUpdate?: (payload: any) => void
  ) {
    if (!isSupabaseConfigured) return () => {};

    const channel = supabase
      .channel(`realtime_${table}_${Date.now()}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table },
        (payload) => onInsert?.(payload.new)
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table },
        (payload) => onUpdate?.(payload.new)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
}

export const supabaseService = new SupabaseService();
