// ============================================================================
// AlumniConnect – Live Supabase Cloud Service
// Provides bidirectional data sync, real-time channels, and database operations
// connected to project: https://vjpkljcdscqylkhbybdj.supabase.co
// ============================================================================

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type {
  Profile,
  MentorProfile,
  MentorWithProfile,
  CommunityPost,
  Opportunity,
  EventItem,
  MentorshipRequest,
  MentorshipSession,
  Conversation,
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

  public async upsertProfile(profile: Profile): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      const { error } = await supabase.from('profiles').upsert({
        id: profile.id,
        full_name: profile.full_name,
        email: profile.email || '',
        role: profile.role,
        avatar_path: profile.avatar_path || null,
        headline: profile.headline || null,
        bio: profile.bio || null,
        institution: profile.institution || 'Atria Institute of Technology',
        department: profile.department,
        graduation_year: profile.graduation_year || 2026,
        location: profile.location || null,
        profile_visibility: profile.profile_visibility || 'public',
        profile_completion: profile.profile_completion ?? 75,
        account_status: profile.account_status || 'active',
        created_at: profile.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      if (error) {
        console.warn('[SupabaseService] upsertProfile error:', error.message);
        return false;
      }
      return true;
    } catch (err: any) {
      console.warn('[SupabaseService] upsertProfile exception:', err.message);
      return false;
    }
  }

  public async upsertMentorProfile(mp: MentorProfile): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      const { error } = await supabase.from('mentor_profiles').upsert({
        profile_id: mp.profile_id,
        current_company: mp.current_company,
        designation: mp.designation,
        industry: mp.industry,
        years_of_experience: mp.years_of_experience ?? 1,
        expertise: mp.expertise || [],
        skills: mp.skills || [],
        mentoring_topics: mp.mentoring_topics || [],
        availability: mp.availability,
        maximum_active_mentees: mp.maximum_active_mentees ?? 5,
        verification_status: mp.verification_status,
        verification_notes: mp.verification_notes || null,
        verified_at: mp.verified_at || null,
        average_rating: mp.average_rating ?? 0,
        total_reviews: mp.total_reviews ?? 0,
        total_sessions_completed: mp.total_sessions_completed ?? 0,
        created_at: mp.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      if (error) {
        console.warn('[SupabaseService] upsertMentorProfile error:', error.message);
        return false;
      }
      return true;
    } catch (err: any) {
      console.warn('[SupabaseService] upsertMentorProfile exception:', err.message);
      return false;
    }
  }

  public async deleteUser(userId: string): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      await supabase.from('mentor_profiles').delete().eq('profile_id', userId);
      const { error } = await supabase.from('profiles').delete().eq('id', userId);
      if (error) {
        console.warn('[SupabaseService] deleteUser error:', error.message);
        return false;
      }
      return true;
    } catch (err: any) {
      console.warn('[SupabaseService] deleteUser exception:', err.message);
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
    id?: string;
    author_id: string;
    content: string;
    media_url?: string;
    post_type?: string;
  }): Promise<CommunityPost | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const newId = params.id || crypto.randomUUID();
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
    id?: string;
    title: string;
    company: string;
    description: string;
    opportunity_type: string;
    location: string;
    work_mode: string;
    required_skills: string[];
    application_url: string;
    posted_by: string;
    moderation_status?: string;
  }): Promise<Opportunity | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const newId = opp.id || crypto.randomUUID();
      const { data, error } = await supabase
        .from('opportunities')
        .insert({
          id: newId,
          title: opp.title,
          company: opp.company,
          description: opp.description,
          opportunity_type: opp.opportunity_type,
          location: opp.location,
          work_mode: opp.work_mode,
          required_skills: opp.required_skills,
          application_url: opp.application_url,
          posted_by: opp.posted_by,
          moderation_status: opp.moderation_status || 'approved',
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

  public async upsertEvent(ev: EventItem): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      const { error } = await supabase.from('events').upsert({
        id: ev.id,
        title: ev.title,
        description: ev.description,
        category: ev.category,
        starts_at: ev.starts_at,
        ends_at: ev.ends_at,
        timezone: ev.timezone || 'IST',
        location: ev.location,
        meeting_url: ev.meeting_url || null,
        capacity: ev.capacity ?? 100,
        registered_count: ev.registered_count ?? 0,
        organizer_id: ev.organizer_id,
        status: ev.status || 'published',
        created_at: ev.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      if (error) {
        console.warn('[SupabaseService] upsertEvent error:', error.message);
        return false;
      }
      return true;
    } catch (err: any) {
      console.warn('[SupabaseService] upsertEvent exception:', err.message);
      return false;
    }
  }

  public async deleteEvent(eventId: string): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      const { error } = await supabase.from('events').delete().eq('id', eventId);
      if (error) console.warn('[SupabaseService] deleteEvent error:', error.message);
      return !error;
    } catch {
      return false;
    }
  }

  public async deletePost(postId: string): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      const { error } = await supabase.from('community_posts').delete().eq('id', postId);
      if (error) console.warn('[SupabaseService] deletePost error:', error.message);
      return !error;
    } catch {
      return false;
    }
  }

  public async updateOpportunityStatus(id: string, moderation_status: string): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      const { error } = await supabase
        .from('opportunities')
        .update({ moderation_status, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) console.warn('[SupabaseService] updateOpportunityStatus error:', error.message);
      return !error;
    } catch {
      return false;
    }
  }

  public async upsertMentorshipRequest(req: MentorshipRequest): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      const { error } = await supabase.from('mentorship_requests').upsert({
        id: req.id,
        student_id: req.student_id,
        mentor_id: req.mentor_id,
        topic: req.topic,
        description: req.description,
        preferred_start_at: req.preferred_start_at,
        status: req.status,
        mentor_response: req.mentor_response || null,
        created_at: req.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      if (error) console.warn('[SupabaseService] upsertMentorshipRequest error:', error.message);
      return !error;
    } catch {
      return false;
    }
  }

  public async upsertMentorshipSession(sess: MentorshipSession): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      const { error } = await supabase.from('mentorship_sessions').upsert({
        id: sess.id,
        request_id: sess.request_id,
        student_id: sess.student_id,
        mentor_id: sess.mentor_id,
        title: sess.title,
        start_at: sess.start_at,
        end_at: sess.end_at,
        timezone: sess.timezone || 'UTC',
        meeting_method: sess.meeting_method,
        meeting_url: sess.meeting_url || null,
        location_description: sess.location_description || null,
        status: sess.status,
        completed_at: sess.completed_at || null,
        created_at: sess.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      if (error) console.warn('[SupabaseService] upsertMentorshipSession error:', error.message);
      return !error;
    } catch {
      return false;
    }
  }

  public async upsertConversation(conv: Conversation): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      const isUuid = (v?: string) => !!v && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
      const { error } = await supabase.from('conversations').upsert({
        id: conv.id,
        mentorship_request_id: isUuid(conv.mentorship_request_id) ? conv.mentorship_request_id : null,
        student_id: conv.student_id,
        mentor_id: conv.mentor_id,
        last_message_at: conv.last_message_at || new Date().toISOString(),
        created_at: conv.created_at || new Date().toISOString(),
      });
      if (error) console.warn('[SupabaseService] upsertConversation error:', error.message);
      return !error;
    } catch {
      return false;
    }
  }

  public async clearAllCloudData(): Promise<void> {
    if (!isSupabaseConfigured) return;
    if (typeof window === 'undefined' || import.meta.env?.MODE === 'test') return;
    const tables = [
      'post_comments',
      'post_likes',
      'community_posts',
      'event_registrations',
      'events',
      'saved_opportunities',
      'opportunities',
      'saved_mentors',
      'feedback',
      'mentorship_sessions',
      'mentorship_requests',
      'messages',
      'conversations',
      'notifications',
      'mentor_profiles',
      'profiles',
    ];
    for (const tbl of tables) {
      const col = tbl === 'mentor_profiles' ? 'profile_id' : 'id';
      await supabase.from(tbl).delete().not(col, 'is', null);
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
