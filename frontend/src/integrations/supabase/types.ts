export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      game_state: {
        Row: {
          accumulated_damage: number
          attendance_absent: number[] | null
          attendance_alpha: number[] | null
          attendance_present: number[] | null
          attendance_sick: number[] | null
          attendance_timestamp: string | null
          battle_daily_boss_hp: number
          battle_log: Json
          boss_hp: number
          completed_absensi: boolean
          completed_piket: boolean
          completed_quest: boolean
          daily_boss_hp: number
          daily_boss_max_hp: number
          gold: number
          guild_hp: number
          guild_level: number
          id: number
          last_daily_reset: string
          last_weekly_reset: string
          piket_connections: Json | null
          piket_member_ids: Json
          piket_tasks: Json
          piket_timestamp: string | null
          quest_answers: Json | null
          quest_timestamp: string | null
          score_subject: string
          student_scores: Json
          timezone: string
          total_xp: number
          updated_at: string
          user_id: string | null
          weekly_boss_hp: number
          weekly_damage_bank: number
          weekly_shield_bank: number
        }
        Insert: {
          accumulated_damage?: number
          attendance_absent?: number[] | null
          attendance_alpha?: number[] | null
          attendance_present?: number[] | null
          attendance_sick?: number[] | null
          attendance_timestamp?: string | null
          battle_daily_boss_hp?: number
          battle_log?: Json
          boss_hp?: number
          completed_absensi?: boolean
          completed_piket?: boolean
          completed_quest?: boolean
          daily_boss_hp?: number
          daily_boss_max_hp?: number
          gold?: number
          guild_hp?: number
          guild_level?: number
          id?: number
          last_daily_reset?: string
          last_weekly_reset?: string
          piket_connections?: Json | null
          piket_member_ids?: Json
          piket_tasks?: Json
          piket_timestamp?: string | null
          quest_answers?: Json | null
          quest_timestamp?: string | null
          score_subject?: string
          student_scores?: Json
          timezone?: string
          total_xp?: number
          updated_at?: string
          user_id?: string | null
          weekly_boss_hp?: number
          weekly_damage_bank?: number
          weekly_shield_bank?: number
        }
        Update: {
          accumulated_damage?: number
          attendance_absent?: number[] | null
          attendance_alpha?: number[] | null
          attendance_present?: number[] | null
          attendance_sick?: number[] | null
          attendance_timestamp?: string | null
          battle_daily_boss_hp?: number
          battle_log?: Json
          boss_hp?: number
          completed_absensi?: boolean
          completed_piket?: boolean
          completed_quest?: boolean
          daily_boss_hp?: number
          daily_boss_max_hp?: number
          gold?: number
          guild_hp?: number
          guild_level?: number
          id?: number
          last_daily_reset?: string
          last_weekly_reset?: string
          piket_connections?: Json | null
          piket_member_ids?: Json
          piket_tasks?: Json
          piket_timestamp?: string | null
          quest_answers?: Json | null
          quest_timestamp?: string | null
          score_subject?: string
          student_scores?: Json
          timezone?: string
          total_xp?: number
          updated_at?: string
          user_id?: string | null
          weekly_boss_hp?: number
          weekly_damage_bank?: number
          weekly_shield_bank?: number
        }
        Relationships: []
      }
      holidays: {
        Row: {
          created_at: string
          date: string
          id: number
          name: string
        }
        Insert: {
          created_at?: string
          date: string
          id?: number
          name: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: number
          name?: string
        }
        Relationships: []
      }
      score_history: {
        Row: {
          created_at: string
          id: number
          scores: Json
          subject: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: number
          scores?: Json
          subject?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: number
          scores?: Json
          subject?: string
          user_id?: string | null
        }
        Relationships: []
      }
      students: {
        Row: {
          avatar: string
          created_at: string
          gender: string
          id: number
          name: string
          role: string
          sort_order: number
          user_id: string | null
        }
        Insert: {
          avatar?: string
          created_at?: string
          gender?: string
          id?: number
          name: string
          role?: string
          sort_order?: number
          user_id?: string | null
        }
        Update: {
          avatar?: string
          created_at?: string
          gender?: string
          id?: number
          name?: string
          role?: string
          sort_order?: number
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      setup_new_user: { Args: never; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
