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
      orders: {
        Row: {
          api_order_id: string | null
          client_request_id: string | null
          created_at: string
          failure_message: string | null
          id: string
          provider_submission_status: string | null
          quantity: number
          refunded_at: string | null
          service_id: string | null
          service_name: string
          status: string
          target_link: string
          total_charge: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          api_order_id?: string | null
          client_request_id?: string | null
          created_at?: string
          failure_message?: string | null
          id?: string
          provider_submission_status?: string | null
          quantity: number
          refunded_at?: string | null
          service_id?: string | null
          service_name: string
          status?: string
          target_link: string
          total_charge: number
          user_id: string
        }
        Update: {
          api_order_id?: string | null
          client_request_id?: string | null
          created_at?: string
          failure_message?: string | null
          id?: string
          provider_submission_status?: string | null
          quantity?: number
          refunded_at?: string | null
          service_id?: string | null
          service_name?: string
          status?: string
          target_link?: string
          total_charge?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          balance: number
          created_at: string
          email: string | null
          full_name: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          balance?: number
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
        }
        Update: {
          avatar_url?: string | null
          balance?: number
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          admin_customized: boolean
          api_service_id: number
          average_time: string | null
          category: string
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean
          max_order: number
          min_order: number
          name: string
          original_rate: number
          selling_rate: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_customized?: boolean
          api_service_id?: number
          average_time?: string | null
          category?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          max_order?: number
          min_order?: number
          name: string
          original_rate?: number
          selling_rate?: number
          updated_at?: string
        }
        Update: {
          admin_customized?: boolean
          api_service_id?: number
          average_time?: string | null
          category?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          max_order?: number
          min_order?: number
          name?: string
          original_rate?: number
          selling_rate?: number
          updated_at?: string
        }
        Relationships: []
      }
      topups: {
        Row: {
          amount: number
          created_at: string
          id: string
          payment_method: string
          screenshot_url: string | null
          status: string
          transaction_last_6_digits: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          payment_method: string
          screenshot_url?: string | null
          status?: string
          transaction_last_6_digits: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          payment_method?: string
          screenshot_url?: string | null
          status?: string
          transaction_last_6_digits?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topups_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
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
      wallet_adjustments: {
        Row: {
          admin_id: string
          amount: number
          balance_after: number
          created_at: string
          id: string
          note: string
          topup_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          amount: number
          balance_after: number
          created_at?: string
          id?: string
          note?: string
          topup_id?: string | null
          user_id: string
        }
        Update: {
          admin_id?: string
          amount?: number
          balance_after?: number
          created_at?: string
          id?: string
          note?: string
          topup_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_adjustments_topup_id_fkey"
            columns: ["topup_id"]
            isOneToOne: false
            referencedRelation: "topups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_adjustments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      adjust_balance: {
        Args: { _delta: number; _user: string }
        Returns: number
      }
      admin_adjust_wallet: {
        Args: { _admin: string; _delta: number; _note?: string; _user: string }
        Returns: number
      }
      admin_dashboard: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_review_topup: {
        Args: { _admin: string; _approve: boolean; _id: string }
        Returns: number
      }
      claim_order_submission: { Args: { _order: string }; Returns: boolean }
      complete_order_submission: {
        Args: { _order: string; _provider_id: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      mark_order_needs_review: {
        Args: { _message: string; _order: string }
        Returns: Json
      }
      reject_order_and_refund: {
        Args: { _message: string; _order: string }
        Returns: Json
      }
      reserve_order: {
        Args: {
          _link: string
          _quantity: number
          _request: string
          _service: string
          _user: string
        }
        Returns: Json
      }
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
      app_role: ["admin", "user"],
    },
  },
} as const
