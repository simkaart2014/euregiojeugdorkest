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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      absences: {
        Row: {
          activity_id: string
          created_at: string
          decided_at: string | null
          id: string
          reason: string
          rejection_reason: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          created_at?: string
          decided_at?: string | null
          id?: string
          reason: string
          rejection_reason?: string | null
          status?: string
          user_id: string
        }
        Update: {
          activity_id?: string
          created_at?: string
          decided_at?: string | null
          id?: string
          reason?: string
          rejection_reason?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "absences_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "absences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      activities: {
        Row: {
          created_at: string
          description: string | null
          ends_at: string | null
          id: string
          kind: string
          location_address: string
          location_name: string
          starts_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          kind?: string
          location_address?: string
          location_name?: string
          starts_at: string
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          kind?: string
          location_address?: string
          location_name?: string
          starts_at?: string
          title?: string
        }
        Relationships: []
      }
      activity_checklist_items: {
        Row: {
          activity_id: string
          created_at: string
          id: string
          kind: string
          position: number
          text: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          created_at?: string
          id?: string
          kind?: string
          position?: number
          text: string
        }
        Update: {
          activity_id?: string
          created_at?: string
          id?: string
          kind?: string
          position?: number
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_checklist_items_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
        ]
      }
      allowed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          note?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          note?: string | null
        }
        Relationships: []
      }
      announcements: {
        Row: {
          body: string
          created_at: string
          event_date: string | null
          id: string
          location_address: string
          location_name: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          event_date?: string | null
          id?: string
          location_address?: string
          location_name?: string
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          event_date?: string | null
          id?: string
          location_address?: string
          location_name?: string
          title?: string
        }
        Relationships: []
      }
      calendar_tokens: {
        Row: {
          created_at: string
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          token?: string
          user_id: string
        }
        Update: {
          created_at?: string
          token?: string
          user_id?: string
        }
        Relationships: []
      }
      carpool_posts: {
        Row: {
          activity_id: string
          created_at: string
          departure: string
          id: string
          kind: string
          notes: string
          seats: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          created_at?: string
          departure: string
          id?: string
          kind: string
          notes?: string
          seats: number
          updated_at?: string
          user_id: string
        }
        Update: {
          activity_id?: string
          created_at?: string
          departure?: string
          id?: string
          kind?: string
          notes?: string
          seats?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "carpool_posts_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "carpool_posts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contributions: {
        Row: {
          id: string
          paid: boolean
          updated_at: string
          user_id: string
          year: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          paid?: boolean
          updated_at?: string
          user_id: string
          year: number
        }
        Update: {
          id?: string
          paid?: boolean
          updated_at?: string
          user_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "contributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      host_family_registrations: {
        Row: {
          activity_id: string
          children: number
          created_at: string
          id: string
          kind: string
          notes: string
          persons: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          children?: number
          created_at?: string
          id?: string
          kind?: string
          notes?: string
          persons: number
          updated_at?: string
          user_id: string
        }
        Update: {
          activity_id?: string
          children?: number
          created_at?: string
          id?: string
          kind?: string
          notes?: string
          persons?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "host_family_registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "host_family_registrations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_admin: {
        Row: {
          admin_notes: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_admin_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          link: string | null
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          agree_media: boolean | null
          agree_rules: boolean | null
          birth_date: string | null
          bow_value: string | null
          can_host: boolean | null
          checked_at: string | null
          city: string | null
          conservatory_major: boolean | null
          country: string | null
          data_use_after_leave: boolean | null
          diagnosis: string | null
          diet: string | null
          diet_other: string | null
          email: string | null
          emergency_contact: string | null
          first_name: string | null
          full_name: string | null
          has_diet: boolean | null
          has_safe_case: boolean | null
          host_count: number | null
          host_particulars: string | null
          id: string
          id_number: string | null
          instrument: string | null
          instrument_brand: string | null
          instrument_value: string | null
          instrument2: string | null
          insurance: string | null
          interest_substitute: boolean | null
          join_year: number | null
          last_name: string | null
          lessons_since: number | null
          medication_name: string | null
          music_education: string | null
          notes: string | null
          other_particulars: string | null
          parent1_email: string | null
          parent1_name: string | null
          parent1_phone: string | null
          parent2_email: string | null
          parent2_name: string | null
          parent2_phone: string | null
          phone: string | null
          photo: string | null
          postal_code: string | null
          shirt_size: string | null
          study_or_work: string | null
          teacher_email: string | null
          teacher_first_name: string | null
          teacher_last_name: string | null
          teacher_phone: string | null
          updated_at: string
          uses_medication: boolean | null
          wants_host_family: boolean | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          agree_media?: boolean | null
          agree_rules?: boolean | null
          birth_date?: string | null
          bow_value?: string | null
          can_host?: boolean | null
          checked_at?: string | null
          city?: string | null
          conservatory_major?: boolean | null
          country?: string | null
          data_use_after_leave?: boolean | null
          diagnosis?: string | null
          diet?: string | null
          diet_other?: string | null
          email?: string | null
          emergency_contact?: string | null
          first_name?: string | null
          full_name?: string | null
          has_diet?: boolean | null
          has_safe_case?: boolean | null
          host_count?: number | null
          host_particulars?: string | null
          id: string
          id_number?: string | null
          instrument?: string | null
          instrument_brand?: string | null
          instrument_value?: string | null
          instrument2?: string | null
          insurance?: string | null
          interest_substitute?: boolean | null
          join_year?: number | null
          last_name?: string | null
          lessons_since?: number | null
          medication_name?: string | null
          music_education?: string | null
          notes?: string | null
          other_particulars?: string | null
          parent1_email?: string | null
          parent1_name?: string | null
          parent1_phone?: string | null
          parent2_email?: string | null
          parent2_name?: string | null
          parent2_phone?: string | null
          phone?: string | null
          photo?: string | null
          postal_code?: string | null
          shirt_size?: string | null
          study_or_work?: string | null
          teacher_email?: string | null
          teacher_first_name?: string | null
          teacher_last_name?: string | null
          teacher_phone?: string | null
          updated_at?: string
          uses_medication?: boolean | null
          wants_host_family?: boolean | null
        }
        Update: {
          address?: string | null
          agree_media?: boolean | null
          agree_rules?: boolean | null
          birth_date?: string | null
          bow_value?: string | null
          can_host?: boolean | null
          checked_at?: string | null
          city?: string | null
          conservatory_major?: boolean | null
          country?: string | null
          data_use_after_leave?: boolean | null
          diagnosis?: string | null
          diet?: string | null
          diet_other?: string | null
          email?: string | null
          emergency_contact?: string | null
          first_name?: string | null
          full_name?: string | null
          has_diet?: boolean | null
          has_safe_case?: boolean | null
          host_count?: number | null
          host_particulars?: string | null
          id?: string
          id_number?: string | null
          instrument?: string | null
          instrument_brand?: string | null
          instrument_value?: string | null
          instrument2?: string | null
          insurance?: string | null
          interest_substitute?: boolean | null
          join_year?: number | null
          last_name?: string | null
          lessons_since?: number | null
          medication_name?: string | null
          music_education?: string | null
          notes?: string | null
          other_particulars?: string | null
          parent1_email?: string | null
          parent1_name?: string | null
          parent1_phone?: string | null
          parent2_email?: string | null
          parent2_name?: string | null
          parent2_phone?: string | null
          phone?: string | null
          photo?: string | null
          postal_code?: string | null
          shirt_size?: string | null
          study_or_work?: string | null
          teacher_email?: string | null
          teacher_first_name?: string | null
          teacher_last_name?: string | null
          teacher_phone?: string | null
          updated_at?: string
          uses_medication?: boolean | null
          wants_host_family?: boolean | null
        }
        Relationships: []
      }
      signup_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          email: string
          name: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          email: string
          name?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          email?: string
          name?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "signup_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      is_member: { Args: { _user_id: string }; Returns: boolean }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      logistics_contacts: {
        Args: { _activity_id: string }
        Returns: {
          city: string
          email: string
          id: string
          name: string
          phone: string
        }[]
      }
      member_names: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          id: string
          name: string
        }[]
      }
      notify_admins: {
        Args: { _body: string; _link: string; _title: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "member" | "treasurer" | "scouting"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "member", "treasurer", "scouting"],
    },
  },
} as const
