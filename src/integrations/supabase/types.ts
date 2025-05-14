export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      betel_shipping_details: {
        Row: {
          client_id: string | null
          delivery_date: string
          delivery_day: string
          id: string
          user_id: string | null
        }
        Insert: {
          client_id?: string | null
          delivery_date: string
          delivery_day: string
          id?: string
          user_id?: string | null
        }
        Update: {
          client_id?: string | null
          delivery_date?: string
          delivery_day?: string
          id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "betel_shipping_details_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      client_files: {
        Row: {
          client_id: string
          created_at: string
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id: string
          user_id: string
        }
        Insert: {
          client_id: string
          created_at?: string
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id?: string
          user_id: string
        }
        Update: {
          client_id?: string
          created_at?: string
          file_name?: string
          file_path?: string
          file_size?: number
          file_type?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_files_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          created_at: string | null
          id: string
          label_generated: boolean | null
          name: string
          payment_received: boolean | null
          phone: string
          product_posted: boolean | null
          product_ready: boolean | null
          shipping_method: string
          tracking_finalized: boolean | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          label_generated?: boolean | null
          name: string
          payment_received?: boolean | null
          phone: string
          product_posted?: boolean | null
          product_ready?: boolean | null
          shipping_method: string
          tracking_finalized?: boolean | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          label_generated?: boolean | null
          name?: string
          payment_received?: boolean | null
          phone?: string
          product_posted?: boolean | null
          product_ready?: boolean | null
          shipping_method?: string
          tracking_finalized?: boolean | null
          user_id?: string | null
        }
        Relationships: []
      }
      correios_shipping_details: {
        Row: {
          address: string
          cep: string
          city: string
          client_id: string | null
          id: string
          package_height: number | null
          package_length: number | null
          package_weight: number | null
          package_width: number | null
          shipping_cost: number | null
          state: string
          user_id: string | null
        }
        Insert: {
          address: string
          cep: string
          city: string
          client_id?: string | null
          id?: string
          package_height?: number | null
          package_length?: number | null
          package_weight?: number | null
          package_width?: number | null
          shipping_cost?: number | null
          state: string
          user_id?: string | null
        }
        Update: {
          address?: string
          cep?: string
          city?: string
          client_id?: string | null
          id?: string
          package_height?: number | null
          package_length?: number | null
          package_weight?: number | null
          package_width?: number | null
          shipping_cost?: number | null
          state?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "correios_shipping_details_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          created_at: string | null
          id: string
          name: string
          price: number
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
          price: number
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          price?: number
          user_id?: string | null
        }
        Relationships: []
      }
      purchases: {
        Row: {
          client_id: string | null
          id: string
          observations: string | null
          product_id: string | null
          product_name: string
          quantity: number
          unit_price: number
          user_id: string | null
        }
        Insert: {
          client_id?: string | null
          id?: string
          observations?: string | null
          product_id?: string | null
          product_name: string
          quantity: number
          unit_price: number
          user_id?: string | null
        }
        Update: {
          client_id?: string | null
          id?: string
          observations?: string | null
          product_id?: string | null
          product_name?: string
          quantity?: number
          unit_price?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchases_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
