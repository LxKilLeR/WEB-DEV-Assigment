/**
 * Raw database row types — mirrors Supabase PostgreSQL schema exactly.
 * Generated manually; replace with `supabase gen types typescript` in production.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          name: string;
          email: string;
          avatar_url: string | null;
          streak: number;
          xp_points: number;
          created_at: string;
        };
        Insert: {
          id: string;
          name?: string;
          email?: string;
          avatar_url?: string | null;
          streak?: number;
          xp_points?: number;
          created_at?: string;
        };
        Update: {
          name?: string;
          avatar_url?: string | null;
          streak?: number;
          xp_points?: number;
        };
      };
      courses: {
        Row: {
          id: string;
          title: string;
          description: string;
          category: string;
          icon_name: string;
          estimated_hours: number;
          url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string;
          category?: string;
          icon_name?: string;
          estimated_hours?: number;
          url?: string;
          created_at?: string;
        };
        Update: {
          title?: string;
          description?: string;
          category?: string;
          icon_name?: string;
          estimated_hours?: number;
          url?: string;
        };
      };
      user_courses: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          progress: number;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id: string;
          progress?: number;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          progress?: number;
          completed_at?: string | null;
        };
      };
      activity_logs: {
        Row: {
          id: string;
          user_id: string;
          course_id: string | null;
          activity_type: "lesson" | "quiz" | "review" | "project";
          completed_minutes: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id?: string | null;
          activity_type: "lesson" | "quiz" | "review" | "project";
          completed_minutes?: number;
          created_at?: string;
        };
        Update: {
          completed_minutes?: number;
        };
      };
      study_stats: {
        Row: {
          id: string;
          user_id: string;
          total_hours: number;
          completed_courses: number;
          weekly_progress: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          total_hours?: number;
          completed_courses?: number;
          weekly_progress?: number;
          updated_at?: string;
        };
        Update: {
          total_hours?: number;
          completed_courses?: number;
          weekly_progress?: number;
          updated_at?: string;
        };
      };
    };
  };
}
