export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      categories: {
        Row: {
          created_at: string;
          description: string | null;
          id: number;
          name: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: never;
          name: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: never;
          name?: string;
        };
        Relationships: [];
      };
      customers: {
        Row: {
          address: string | null;
          created_at: string;
          email: string | null;
          id: number;
          name: string;
          phone: string | null;
          updated_at: string;
        };
        Insert: {
          address?: string | null;
          created_at?: string;
          email?: string | null;
          id?: never;
          name: string;
          phone?: string | null;
          updated_at?: string;
        };
        Update: {
          address?: string | null;
          created_at?: string;
          email?: string | null;
          id?: never;
          name?: string;
          phone?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: number;
          order_id: number;
          quantity: number;
          subtotal: number | null;
          unit_price: number;
          variant_id: number;
        };
        Insert: {
          id?: never;
          order_id: number;
          quantity: number;
          subtotal?: never;
          unit_price: number;
          variant_id: number;
        };
        Update: {
          id?: never;
          order_id?: number;
          quantity?: number;
          subtotal?: never;
          unit_price?: number;
          variant_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          cashier_name: string | null;
          created_at: string;
          created_by: string | null;
          customer_id: number | null;
          discount: number;
          id: number;
          notes: string | null;
          order_number: string;
          status: string;
          total_amount: number;
          updated_at: string;
        };
        Insert: {
          cashier_name?: string | null;
          created_at?: string;
          created_by?: string | null;
          customer_id?: number | null;
          discount?: number;
          id?: never;
          notes?: string | null;
          order_number?: string;
          status?: string;
          total_amount?: number;
          updated_at?: string;
        };
        Update: {
          cashier_name?: string | null;
          created_at?: string;
          created_by?: string | null;
          customer_id?: number | null;
          discount?: number;
          id?: never;
          notes?: string | null;
          order_number?: string;
          status?: string;
          total_amount?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "customers";
            referencedColumns: ["id"];
          },
        ];
      };
      payments: {
        Row: {
          amount: number;
          id: number;
          method: string;
          order_id: number;
          paid_at: string;
          reference: string | null;
        };
        Insert: {
          amount: number;
          id?: never;
          method: string;
          order_id: number;
          paid_at?: string;
          reference?: string | null;
        };
        Update: {
          amount?: number;
          id?: never;
          method?: string;
          order_id?: number;
          paid_at?: string;
          reference?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      product_variants: {
        Row: {
          color: string;
          created_at: string;
          id: number;
          price: number | null;
          product_id: number;
          size: string;
          sku: string;
          stock: number;
          updated_at: string;
        };
        Insert: {
          color: string;
          created_at?: string;
          id?: never;
          price?: number | null;
          product_id: number;
          size: string;
          sku: string;
          stock?: number;
          updated_at?: string;
        };
        Update: {
          color?: string;
          created_at?: string;
          id?: never;
          price?: number | null;
          product_id?: number;
          size?: string;
          sku?: string;
          stock?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          base_price: number;
          brand: string | null;
          category_id: number | null;
          created_at: string;
          description: string | null;
          icon_type: string;
          id: number;
          image_url: string | null;
          is_active: boolean;
          name: string;
          updated_at: string;
        };
        Insert: {
          base_price: number;
          brand?: string | null;
          category_id?: number | null;
          created_at?: string;
          description?: string | null;
          icon_type?: string;
          id?: never;
          image_url?: string | null;
          is_active?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: {
          base_price?: number;
          brand?: string | null;
          category_id?: number | null;
          created_at?: string;
          description?: string | null;
          icon_type?: string;
          id?: never;
          image_url?: string | null;
          is_active?: boolean;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          id: string;
          role: string;
          username: string;
        };
        Insert: {
          created_at?: string;
          id: string;
          role: string;
          username: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: string;
          username?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      get_user_role: { Args: Record<PropertyKey, never>; Returns: string };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicTables = Database["public"]["Tables"];

export type Tables<T extends keyof PublicTables> = PublicTables[T]["Row"];
export type TablesInsert<T extends keyof PublicTables> = PublicTables[T]["Insert"];
export type TablesUpdate<T extends keyof PublicTables> = PublicTables[T]["Update"];