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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      agenda_blocked_slots: {
        Row: {
          blocked_date: string
          created_at: string
          end_time: string
          id: string
          reason: string | null
          start_time: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blocked_date: string
          created_at?: string
          end_time: string
          id?: string
          reason?: string | null
          start_time: string
          updated_at?: string
          user_id: string
        }
        Update: {
          blocked_date?: string
          created_at?: string
          end_time?: string
          id?: string
          reason?: string | null
          start_time?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      agenda_settings: {
        Row: {
          created_at: string | null
          end_hour: string | null
          id: string
          "public.brand_profiles": string | null
          service_duration: number
          start_hour: string | null
          updated_at: string | null
          user_id: string
          working_days: number[] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          end_hour?: string | null
          id?: string
          "public.brand_profiles"?: string | null
          service_duration?: number
          start_hour?: string | null
          updated_at?: string | null
          user_id: string
          working_days?: number[] | null
        }
        Update: {
          created_at?: string | null
          end_hour?: string | null
          id?: string
          "public.brand_profiles"?: string | null
          service_duration?: number
          start_hour?: string | null
          updated_at?: string | null
          user_id?: string
          working_days?: number[] | null
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      appointments: {
        Row: {
          appointment_date: string
          appointment_time: string
          cancel_token: string | null
          created_at: string
          customer_id: string
          discount_percent: number
          duration_minutes: number | null
          id: string
          notes: string | null
          org_id: string | null
          original_price: number | null
          paid_amount: number | null
          paid_at: string | null
          payment_status: string
          price: number | null
          review_email_sent_at: string | null
          service_id: string
          status: string | null
          stylist_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          appointment_date: string
          appointment_time: string
          cancel_token?: string | null
          created_at?: string
          customer_id: string
          discount_percent?: number
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          org_id?: string | null
          original_price?: number | null
          paid_amount?: number | null
          paid_at?: string | null
          payment_status?: string
          price?: number | null
          review_email_sent_at?: string | null
          service_id: string
          status?: string | null
          stylist_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          appointment_date?: string
          appointment_time?: string
          cancel_token?: string | null
          created_at?: string
          customer_id?: string
          discount_percent?: number
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          org_id?: string | null
          original_price?: number | null
          paid_amount?: number | null
          paid_at?: string | null
          payment_status?: string
          price?: number | null
          review_email_sent_at?: string | null
          service_id?: string
          status?: string | null
          stylist_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "diag_orphaned_appointments"
            referencedColumns: ["customer_exists"]
          },
          {
            foreignKeyName: "appointments_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "diag_orphaned_appointments"
            referencedColumns: ["service_exists"]
          },
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
        ]
      }
      banners: {
        Row: {
          active: boolean
          auto_dismiss: number | null
          button_link: string | null
          button_text: string | null
          created_at: string
          created_by: string | null
          description: string | null
          dismissable: boolean
          gradient_colors: Json | null
          id: string
          priority: number
          title: string
          updated_at: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          auto_dismiss?: number | null
          button_link?: string | null
          button_text?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          dismissable?: boolean
          gradient_colors?: Json | null
          id?: string
          priority?: number
          title: string
          updated_at?: string
          variant?: string
        }
        Update: {
          active?: boolean
          auto_dismiss?: number | null
          button_link?: string | null
          button_text?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          dismissable?: boolean
          gradient_colors?: Json | null
          id?: string
          priority?: number
          title?: string
          updated_at?: string
          variant?: string
        }
        Relationships: []
      }
      billing_email_deliveries: {
        Row: {
          claimed_at: string | null
          created_at: string
          delivery_key: string
          kind: string
          sent_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string | null
          created_at?: string
          delivery_key: string
          kind: string
          sent_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          claimed_at?: string | null
          created_at?: string
          delivery_key?: string
          kind?: string
          sent_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      boost_campaigns: {
        Row: {
          completed_at: string | null
          created_at: string
          emails_sent: number
          id: string
          status: string
          stripe_session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          emails_sent?: number
          id?: string
          status?: string
          stripe_session_id?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          emails_sent?: number
          id?: string
          status?: string
          stripe_session_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      brand_profiles_raw: {
        Row: {
          booking_link: string | null
          brand_color: string | null
          created_at: string
          full_name: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_link?: string | null
          brand_color?: string | null
          created_at?: string
          full_name: string
          id?: string
          updated_at?: string
        }
        Update: {
          booking_link?: string | null
          brand_color?: string | null
          created_at?: string
          full_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      business_hours: {
        Row: {
          close_time: string
          created_at: string | null
          day_of_week: number
          id: string
          is_closed: boolean | null
          open_time: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          close_time: string
          created_at?: string | null
          day_of_week: number
          id?: string
          is_closed?: boolean | null
          open_time: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          close_time?: string
          created_at?: string | null
          day_of_week?: number
          id?: string
          is_closed?: boolean | null
          open_time?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      cancellation_waitlist: {
        Row: {
          barber_id: string
          claim_token: string | null
          client_email: string
          client_name: string | null
          client_user_id: string | null
          created_at: string
          expires_at: string
          id: string
          offer_expires_at: string | null
          offered_appointment_id: string | null
          offered_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          barber_id: string
          claim_token?: string | null
          client_email: string
          client_name?: string | null
          client_user_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          offer_expires_at?: string | null
          offered_appointment_id?: string | null
          offered_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          barber_id?: string
          claim_token?: string | null
          client_email?: string
          client_name?: string | null
          client_user_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          offer_expires_at?: string | null
          offered_appointment_id?: string | null
          offered_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_reports: {
        Row: {
          author_id: string | null
          content_id: string
          content_type: string
          created_at: string
          details: string | null
          id: string
          reason: string
          reporter_id: string | null
          resolved_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          content_id: string
          content_type: string
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          reporter_id?: string | null
          resolved_at?: string | null
          status?: string
        }
        Update: {
          author_id?: string | null
          content_id?: string
          content_type?: string
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reporter_id?: string | null
          resolved_at?: string | null
          status?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          created_at: string
          email: string | null
          id: string
          name: string
          notes: string | null
          org_id: string | null
          phone: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          org_id?: string | null
          phone?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          org_id?: string | null
          phone?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      device_tokens: {
        Row: {
          created_at: string
          id: string
          platform: string
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          platform?: string
          token: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          token?: string
          user_id?: string
        }
        Relationships: []
      }
      email_logs: {
        Row: {
          created_at: string | null
          email_type: string
          error_message: string | null
          id: string
          recipient_email: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email_type: string
          error_message?: string | null
          id?: string
          recipient_email: string
          status: string
        }
        Update: {
          created_at?: string | null
          email_type?: string
          error_message?: string | null
          id?: string
          recipient_email?: string
          status?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          category: string
          color: string | null
          cover_url: string | null
          created_at: string
          created_by: string | null
          description: string | null
          end_time: string | null
          event_date: string
          featured: boolean
          id: string
          location: string | null
          map_url: string | null
          organizer: string | null
          published: boolean
          registration_url: string | null
          short_description: string | null
          start_time: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          color?: string | null
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_time?: string | null
          event_date: string
          featured?: boolean
          id?: string
          location?: string | null
          map_url?: string | null
          organizer?: string | null
          published?: boolean
          registration_url?: string | null
          short_description?: string | null
          start_time?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          color?: string | null
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_time?: string | null
          event_date?: string
          featured?: boolean
          id?: string
          location?: string | null
          map_url?: string | null
          organizer?: string | null
          published?: boolean
          registration_url?: string | null
          short_description?: string | null
          start_time?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      fake_barbershops: {
        Row: {
          avatar_url: string | null
          banner_url: string | null
          brand_color: string | null
          city: string | null
          country: string | null
          created_at: string
          description: string | null
          id: string
          latitude: number | null
          locale: string | null
          longitude: number | null
          name: string
          rating: number | null
          rating_count: number | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          banner_url?: string | null
          brand_color?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          id?: string
          latitude?: number | null
          locale?: string | null
          longitude?: number | null
          name: string
          rating?: number | null
          rating_count?: number | null
        }
        Update: {
          avatar_url?: string | null
          banner_url?: string | null
          brand_color?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          id?: string
          latitude?: number | null
          locale?: string | null
          longitude?: number | null
          name?: string
          rating?: number | null
          rating_count?: number | null
        }
        Relationships: []
      }
      hidden_accounts: {
        Row: {
          created_at: string
          hidden_user_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hidden_user_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          hidden_user_id?: string
          user_id?: string
        }
        Relationships: []
      }
      invitations: {
        Row: {
          accepted_at: string | null
          allowed_pages: string[] | null
          created_at: string | null
          email: string
          expires_at: string | null
          id: string
          invited_by: string | null
          org_id: string
          role: string
          token: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          allowed_pages?: string[] | null
          created_at?: string | null
          email: string
          expires_at?: string | null
          id?: string
          invited_by?: string | null
          org_id: string
          role?: string
          token?: string
        }
        Update: {
          accepted_at?: string | null
          allowed_pages?: string[] | null
          created_at?: string | null
          email?: string
          expires_at?: string | null
          id?: string
          invited_by?: string | null
          org_id?: string
          role?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_applications: {
        Row: {
          applicant_id: string
          created_at: string
          full_name: string | null
          id: string
          listing_id: string
          message: string | null
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          applicant_id: string
          created_at?: string
          full_name?: string | null
          id?: string
          listing_id: string
          message?: string | null
          phone?: string | null
        }
        Update: {
          applicant_id?: string
          created_at?: string
          full_name?: string | null
          id?: string
          listing_id?: string
          message?: string | null
          phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_applications_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_searches: {
        Row: {
          city_key: string
          found: number
          searched_at: string
        }
        ComputedFields: never
        Insert: {
          city_key: string
          found?: number
          searched_at?: string
        }
        Update: {
          city_key?: string
          found?: number
          searched_at?: string
        }
        Relationships: []
      }
      listings: {
        Row: {
          ai_found: boolean
          contact_phone: string | null
          cover_url: string | null
          created_at: string
          created_by: string | null
          description: string | null
          featured: boolean
          id: string
          kind: string
          latitude: number | null
          location: string | null
          longitude: number | null
          price_text: string | null
          profession: string
          published: boolean
          short_description: string | null
          source_name: string | null
          source_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_found?: boolean
          contact_phone?: string | null
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          featured?: boolean
          id?: string
          kind: string
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          price_text?: string | null
          profession?: string
          published?: boolean
          short_description?: string | null
          source_name?: string | null
          source_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          ai_found?: boolean
          contact_phone?: string | null
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          featured?: boolean
          id?: string
          kind?: string
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          price_text?: string | null
          profession?: string
          published?: boolean
          short_description?: string | null
          source_name?: string | null
          source_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      marketing_email_log: {
        Row: {
          campaign: string
          created_at: string
          id: string
          period: string
          recipient_email: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign: string
          created_at?: string
          id?: string
          period?: string
          recipient_email: string
          status?: string
          user_id: string
        }
        Update: {
          campaign?: string
          created_at?: string
          id?: string
          period?: string
          recipient_email?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      memberships: {
        Row: {
          allowed_pages: string[] | null
          created_at: string | null
          id: string
          org_id: string
          role: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allowed_pages?: string[] | null
          created_at?: string | null
          id?: string
          org_id: string
          role?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          allowed_pages?: string[] | null
          created_at?: string | null
          id?: string
          org_id?: string
          role?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      message_templates: {
        Row: {
          accent_color: string
          created_at: string
          email_body: string
          email_subject: string
          enabled: boolean
          sms_body: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string
          created_at?: string
          email_body?: string
          email_subject?: string
          enabled?: boolean
          sms_body?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          accent_color?: string
          created_at?: string
          email_body?: string
          email_subject?: string
          enabled?: boolean
          sms_body?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      microsites: {
        Row: {
          about: string | null
          address: string | null
          created_at: string
          facebook: string | null
          gallery: NonNullable<Json>
          headline: string | null
          hero_url: string | null
          hours: string | null
          id: string
          instagram: string | null
          logo_url: string | null
          published: boolean
          tagline: string | null
          theme: string
          tiktok: string | null
          updated_at: string
          user_id: string
          website_url: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          about?: string | null
          address?: string | null
          created_at?: string
          facebook?: string | null
          gallery?: NonNullable<Json>
          headline?: string | null
          hero_url?: string | null
          hours?: string | null
          id?: string
          instagram?: string | null
          logo_url?: string | null
          published?: boolean
          tagline?: string | null
          theme?: string
          tiktok?: string | null
          updated_at?: string
          user_id: string
          website_url?: string | null
          whatsapp?: string | null
        }
        Update: {
          about?: string | null
          address?: string | null
          created_at?: string
          facebook?: string | null
          gallery?: NonNullable<Json>
          headline?: string | null
          hero_url?: string | null
          hours?: string | null
          id?: string
          instagram?: string | null
          logo_url?: string | null
          published?: boolean
          tagline?: string | null
          theme?: string
          tiktok?: string | null
          updated_at?: string
          user_id?: string
          website_url?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          appointment_id: string | null
          body: string | null
          created_at: string
          id: string
          read: boolean
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          appointment_id?: string | null
          body?: string | null
          created_at?: string
          id?: string
          read?: boolean
          title: string
          type: string
          user_id: string
        }
        Update: {
          appointment_id?: string | null
          body?: string | null
          created_at?: string
          id?: string
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      organizations: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          logo_url: string | null
          name: string
          slug: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          logo_url?: string | null
          name: string
          slug: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_subtotal: number
          amount_tax: number
          amount_total: number
          application_fee_amount: number
          appointment_id: string | null
          business_id: string
          created_at: string
          currency: string
          customer_email: string | null
          customer_name: string | null
          description: string | null
          id: string
          kind: string
          paypal_capture_id: string | null
          paypal_order_id: string | null
          paypal_payee_email: string | null
          product_id: string | null
          provider: string
          quantity: number
          service_id: string | null
          status: string
          stripe_account_id: string | null
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          terms_accepted: boolean
          terms_accepted_at: string | null
          terms_version: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_subtotal?: number
          amount_tax?: number
          amount_total?: number
          application_fee_amount?: number
          appointment_id?: string | null
          business_id: string
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_name?: string | null
          description?: string | null
          id?: string
          kind: string
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          paypal_payee_email?: string | null
          product_id?: string | null
          provider?: string
          quantity?: number
          service_id?: string | null
          status?: string
          stripe_account_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          terms_accepted?: boolean
          terms_accepted_at?: string | null
          terms_version?: string | null
          updated_at?: string
        }
        Update: {
          amount_subtotal?: number
          amount_tax?: number
          amount_total?: number
          application_fee_amount?: number
          appointment_id?: string | null
          business_id?: string
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_name?: string | null
          description?: string | null
          id?: string
          kind?: string
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          paypal_payee_email?: string | null
          product_id?: string | null
          provider?: string
          quantity?: number
          service_id?: string | null
          status?: string
          stripe_account_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          terms_accepted?: boolean
          terms_accepted_at?: string | null
          terms_version?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "diag_orphaned_appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "diag_orphaned_appointments"
            referencedColumns: ["service_exists"]
          },
          {
            foreignKeyName: "payments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          name: string
          price: number
          stock: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name: string
          price: number
          stock?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name?: string
          price?: number
          stock?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          accepted_terms: boolean | null
          accepts_waitlist: boolean | null
          address: string | null
          ask_notes: boolean | null
          ask_phone: boolean | null
          auto_review_emails: boolean
          avatar_url: string | null
          banner_reminder_sent_at: string | null
          banner_url: string | null
          booking_link: string | null
          booking_locale: string
          booking_theme: string | null
          brand_color: string | null
          business_name: string | null
          created_at: string
          currency: string
          dark_mode: boolean | null
          deleted_at: string | null
          description: string | null
          email_template_html: string | null
          freelancer_mode: boolean
          full_name: string | null
          google_maps_url: string | null
          heard_from: string | null
          home_service: boolean
          id: string
          is_public: boolean | null
          latitude: number | null
          longitude: number | null
          loyalty_discount_enabled: boolean
          loyalty_discount_percent: number
          notify_cancellation_alerts: boolean | null
          onboarding_completed: boolean | null
          payments_enabled: boolean
          paypal_email: string | null
          paypal_enabled: boolean
          phone: string | null
          rating: number | null
          rating_count: number | null
          review_email_delay_hours: number
          role: string | null
          sender_email: string | null
          sender_name: string | null
          show_public_reviews: boolean | null
          stripe_account_id: string | null
          stripe_charges_enabled: boolean
          stripe_details_submitted: boolean
          stripe_onboarded_at: string | null
          stripe_payouts_enabled: boolean
          timezone: string | null
          updated_at: string
          website: string | null
          website_design_requested: boolean | null
          welcome_email_sent: boolean
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          accepted_terms?: boolean | null
          accepts_waitlist?: boolean | null
          address?: string | null
          ask_notes?: boolean | null
          ask_phone?: boolean | null
          auto_review_emails?: boolean
          avatar_url?: string | null
          banner_reminder_sent_at?: string | null
          banner_url?: string | null
          booking_link?: string | null
          booking_locale?: string
          booking_theme?: string | null
          brand_color?: string | null
          business_name?: string | null
          created_at?: string
          currency?: string
          dark_mode?: boolean | null
          deleted_at?: string | null
          description?: string | null
          email_template_html?: string | null
          freelancer_mode?: boolean
          full_name?: string | null
          google_maps_url?: string | null
          heard_from?: string | null
          home_service?: boolean
          id: string
          is_public?: boolean | null
          latitude?: number | null
          longitude?: number | null
          loyalty_discount_enabled?: boolean
          loyalty_discount_percent?: number
          notify_cancellation_alerts?: boolean | null
          onboarding_completed?: boolean | null
          payments_enabled?: boolean
          paypal_email?: string | null
          paypal_enabled?: boolean
          phone?: string | null
          rating?: number | null
          rating_count?: number | null
          review_email_delay_hours?: number
          role?: string | null
          sender_email?: string | null
          sender_name?: string | null
          show_public_reviews?: boolean | null
          stripe_account_id?: string | null
          stripe_charges_enabled?: boolean
          stripe_details_submitted?: boolean
          stripe_onboarded_at?: string | null
          stripe_payouts_enabled?: boolean
          timezone?: string | null
          updated_at?: string
          website?: string | null
          website_design_requested?: boolean | null
          welcome_email_sent?: boolean
          years_experience?: number | null
        }
        Update: {
          accepted_terms?: boolean | null
          accepts_waitlist?: boolean | null
          address?: string | null
          ask_notes?: boolean | null
          ask_phone?: boolean | null
          auto_review_emails?: boolean
          avatar_url?: string | null
          banner_reminder_sent_at?: string | null
          banner_url?: string | null
          booking_link?: string | null
          booking_locale?: string
          booking_theme?: string | null
          brand_color?: string | null
          business_name?: string | null
          created_at?: string
          currency?: string
          dark_mode?: boolean | null
          deleted_at?: string | null
          description?: string | null
          email_template_html?: string | null
          freelancer_mode?: boolean
          full_name?: string | null
          google_maps_url?: string | null
          heard_from?: string | null
          home_service?: boolean
          id?: string
          is_public?: boolean | null
          latitude?: number | null
          longitude?: number | null
          loyalty_discount_enabled?: boolean
          loyalty_discount_percent?: number
          notify_cancellation_alerts?: boolean | null
          onboarding_completed?: boolean | null
          payments_enabled?: boolean
          paypal_email?: string | null
          paypal_enabled?: boolean
          phone?: string | null
          rating?: number | null
          rating_count?: number | null
          review_email_delay_hours?: number
          role?: string | null
          sender_email?: string | null
          sender_name?: string | null
          show_public_reviews?: boolean | null
          stripe_account_id?: string | null
          stripe_charges_enabled?: boolean
          stripe_details_submitted?: boolean
          stripe_onboarded_at?: string | null
          stripe_payouts_enabled?: boolean
          timezone?: string | null
          updated_at?: string
          website?: string | null
          website_design_requested?: boolean | null
          welcome_email_sent?: boolean
          years_experience?: number | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          code: string
          created_at: string
          id: string
          referred_id: string
          referrer_id: string
          rewarded_at: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          referred_id: string
          referrer_id: string
          rewarded_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          referred_id?: string
          referrer_id?: string
          rewarded_at?: string | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          appointment_id: string
          business_id: string
          comment: string | null
          created_at: string
          id: string
          rating: number
          reviewer_name: string | null
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          business_id: string
          comment?: string | null
          created_at?: string
          id?: string
          rating: number
          reviewer_name?: string | null
        }
        Update: {
          appointment_id?: string
          business_id?: string
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number
          reviewer_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: true
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: true
            referencedRelation: "diag_orphaned_appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          border_color: string | null
          color: string | null
          created_at: string
          deleted_at: string | null
          duration: number
          icon: string | null
          id: string
          name: string
          org_id: string | null
          price: number | null
          text_color: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          border_color?: string | null
          color?: string | null
          created_at?: string
          deleted_at?: string | null
          duration?: number
          icon?: string | null
          id?: string
          name: string
          org_id?: string | null
          price?: number | null
          text_color?: string | null
          user_id: string
        }
        Update: {
          border_color?: string | null
          color?: string | null
          created_at?: string
          deleted_at?: string | null
          duration?: number
          icon?: string | null
          id?: string
          name?: string
          org_id?: string | null
          price?: number | null
          text_color?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      stories: {
        Row: {
          created_at: string
          duration_seconds: number | null
          expires_at: string
          id: string
          media_path: string
          media_type: string
          music_artist: string | null
          music_artwork_url: string | null
          music_preview_url: string | null
          music_title: string | null
          music_track_id: string | null
          user_id: string
          views_count: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          expires_at?: string
          id?: string
          media_path: string
          media_type: string
          music_artist?: string | null
          music_artwork_url?: string | null
          music_preview_url?: string | null
          music_title?: string | null
          music_track_id?: string | null
          user_id: string
          views_count?: number | null
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          expires_at?: string
          id?: string
          media_path?: string
          media_type?: string
          music_artist?: string | null
          music_artwork_url?: string | null
          music_preview_url?: string | null
          music_title?: string | null
          music_track_id?: string | null
          user_id?: string
          views_count?: number | null
        }
        Relationships: []
      }
      stylist_services: {
        Row: {
          created_at: string | null
          id: string
          service_id: string
          stylist_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          service_id: string
          stylist_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          service_id?: string
          stylist_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stylist_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "diag_orphaned_appointments"
            referencedColumns: ["service_exists"]
          },
          {
            foreignKeyName: "stylist_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stylist_services_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
        ]
      }
      stylists: {
        Row: {
          avatar_url: string | null
          bookings_today: number | null
          created_at: string | null
          deleted_at: string | null
          id: string
          is_public: boolean | null
          name: string
          next_availability: string | null
          org_id: string | null
          satisfaction: number | null
          specialties: string[] | null
          status: string | null
          title: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bookings_today?: number | null
          created_at?: string | null
          deleted_at?: string | null
          id?: string
          is_public?: boolean | null
          name: string
          next_availability?: string | null
          org_id?: string | null
          satisfaction?: number | null
          specialties?: string[] | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          bookings_today?: number | null
          created_at?: string | null
          deleted_at?: string | null
          id?: string
          is_public?: boolean | null
          name?: string
          next_availability?: string | null
          org_id?: string | null
          satisfaction?: number | null
          specialties?: string[] | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stylists_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      subscribers: {
        Row: {
          auto_renew: boolean
          billing_status: string | null
          cancel_at_period_end: boolean
          created_at: string
          email: string
          expiration_email_sent_at: string | null
          expiry_reminder_sent_at: string | null
          id: string
          payment_failed_at: string | null
          pro_cancelled_at: string | null
          renewal_amount: number | null
          renewal_currency: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscribed: boolean
          subscription_end: string | null
          subscription_start: string | null
          subscription_tier: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auto_renew?: boolean
          billing_status?: string | null
          cancel_at_period_end?: boolean
          created_at?: string
          email: string
          expiration_email_sent_at?: string | null
          expiry_reminder_sent_at?: string | null
          id?: string
          payment_failed_at?: string | null
          pro_cancelled_at?: string | null
          renewal_amount?: number | null
          renewal_currency?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_start?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_renew?: boolean
          billing_status?: string | null
          cancel_at_period_end?: boolean
          created_at?: string
          email?: string
          expiration_email_sent_at?: string | null
          expiry_reminder_sent_at?: string | null
          id?: string
          payment_failed_at?: string | null
          pro_cancelled_at?: string | null
          renewal_amount?: number | null
          renewal_currency?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_start?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      subscription_checkout_attempts: {
        Row: {
          accepted_at: string
          checkout_key: string
          created_at: string
          expires_at: string
          plan: string
          return_origin: string
          stripe_session_id: string | null
          terms_version: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          checkout_key?: string
          created_at?: string
          expires_at?: string
          plan: string
          return_origin: string
          stripe_session_id?: string | null
          terms_version: string
          updated_at?: string
          user_id: string
        }
        Update: {
          accepted_at?: string
          checkout_key?: string
          created_at?: string
          expires_at?: string
          plan?: string
          return_origin?: string
          stripe_session_id?: string | null
          terms_version?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          id: string
          joined_at: string | null
          role: string | null
          stylist_id: string
          team_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string | null
          role?: string | null
          stylist_id: string
          team_id: string
        }
        Update: {
          id?: string
          joined_at?: string | null
          role?: string | null
          stylist_id?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_stylist"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_team"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          address: string | null
          banner_url: string | null
          color: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          email: string | null
          id: string
          is_active: boolean | null
          is_public: boolean | null
          latitude: number | null
          logo_url: string | null
          longitude: number | null
          name: string
          org_id: string
          phone: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          banner_url?: string | null
          color?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          is_public?: boolean | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name: string
          org_id: string
          phone?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          address?: string | null
          banner_url?: string | null
          color?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          is_public?: boolean | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name?: string
          org_id?: string
          phone?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      time_off: {
        Row: {
          created_at: string
          id: string
          off_date: string
          reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          off_date: string
          reason?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          off_date?: string
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      brand_profiles: {
        Row: {
          booking_link: string | null
          brand_color: string | null
          full_name: string | null
          id: string | null
        }
        ComputedFields: never
        Insert: {
          booking_link?: string | null
          brand_color?: string | null
          full_name?: string | null
          id?: string | null
        }
        Update: {
          booking_link?: string | null
          brand_color?: string | null
          full_name?: string | null
          id?: string | null
        }
        Relationships: []
      }
      diag_orphaned_appointments: {
        Row: {
          appointment_date: string | null
          appointment_time: string | null
          customer_exists: string | null
          customer_id: string | null
          customer_issue: string | null
          id: string | null
          service_exists: string | null
          service_id: string | null
          service_issue: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "diag_orphaned_appointments"
            referencedColumns: ["customer_exists"]
          },
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "diag_orphaned_appointments"
            referencedColumns: ["service_exists"]
          },
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      accept_invitation: { Args: { token_str: string }; Returns: Json }
      apply_to_listing: {
        Args: {
          _full_name?: string
          _listing_id: string
          _message?: string
          _phone?: string
        }
        Returns: Json
      }
      cancel_appointment_by_barber: {
        Args: { _appointment_id: string }
        Returns: Json
      }
      cancel_appointment_by_token: { Args: { _token: string }; Returns: Json }
      cancel_subscription_at_period_end: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      claim_billing_email: {
        Args: { p_key: string; p_kind: string; p_user_id: string }
        Returns: boolean
      }
      claim_referral: { Args: { p_code: string }; Returns: Json }
      claim_subscription_checkout: {
        Args: {
          p_origin: string
          p_plan: string
          p_terms_version: string
          p_user_id: string
        }
        Returns: {
          accepted_at: string
          checkout_key: string
          created_at: string
          expires_at: string
          plan: string
          return_origin: string
          stripe_session_id: string | null
          terms_version: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "subscription_checkout_attempts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      claim_waitlist_offer: { Args: { _token: string }; Returns: Json }
      clean_booking_link: { Args: { raw: string }; Returns: string }
      clean_display_name: { Args: { raw: string }; Returns: string }
      cleanup_expired_stories: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_logs: { Args: Record<PropertyKey, never>; Returns: undefined }
      cleanup_pending_services: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_pending_stylists: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      create_public_booking: {
        Args: {
          p_appointment_date: string
          p_appointment_time: string
          p_business_id: string
          p_customer_email: string
          p_customer_name: string
          p_customer_phone: string
          p_notes?: string
          p_service_id: string
          p_service_ids?: string[]
          p_stylist_id?: string
        }
        Returns: Json
      }
      create_workspace: { Args: { workspace_name: string }; Returns: Json }
      ensure_profile_identity: {
        Args: {
          p_avatar_url?: string
          p_banner_url?: string
          p_business_name?: string
          p_full_name?: string
          p_user_id: string
        }
        Returns: undefined
      }
      expire_waitlist_offers: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      generate_org_slug: { Args: { org_name: string }; Returns: string }
      get_appointment_by_token: { Args: { _token: string }; Returns: Json }
      get_booked_slots: {
        Args: { _business_id: string; _date: string }
        Returns: {
          appointment_time: string
          service_duration: number
          service_id: string
          stylist_id: string
        }[]
      }
      get_business_analytics_summary: {
        Args: { _business_id: string; _end_date: string; _start_date: string }
        Returns: Json
      }
      get_microsite_by_slug: { Args: { _slug: string }; Returns: Json }
      get_mobile_dashboard_metrics: {
        Args: { p_today?: string }
        Returns: Json
      }
      get_most_active_barbers: {
        Args: { _days?: number; _limit?: number }
        Returns: {
          activity_score: number
          bookings: number
          business_name: string
          calendar_updates: number
          clients: number
          full_name: string
          last_active: string
          services: number
          user_id: string
        }[]
      }
      get_my_bookings: {
        Args: Record<PropertyKey, never>
        Returns: {
          appointment_date: string
          appointment_time: string
          barber_id: string
          barber_name: string
          booking_link: string
          cancel_token: string
          has_review: boolean
          id: string
          service_name: string
          status: string
        }[]
      }
      get_my_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_pending_review_requests: {
        Args: Record<PropertyKey, never>
        Returns: {
          appointment_date: string
          appointment_id: string
          appointment_time: string
          brand_color: string
          business_id: string
          business_name: string
          cancel_token: string
          customer_email: string
          customer_name: string
          sender_email: string
          sender_name: string
          service_name: string
        }[]
      }
      get_public_agenda_settings: {
        Args: { _user_id: string }
        Returns: {
          end_hour: string
          service_duration: number
          start_hour: string
          user_id: string
          working_days: number[]
        }[]
      }
      get_public_profile_by_booking_link: {
        Args: { _booking_link: string }
        Returns: {
          address: string
          ask_notes: boolean
          ask_phone: boolean
          avatar_url: string
          banner_url: string
          booking_link: string
          booking_locale: string
          booking_theme: string
          brand_color: string
          currency: string
          description: string
          full_name: string
          id: string
          payments_enabled: boolean
          paypal_enabled: boolean
          phone: string
          rating: number
          rating_count: number
          services_count: number
          stylists_count: number
          total_bookings: number
        }[]
      }
      get_public_stylist_services: {
        Args: { _business_id: string }
        Returns: {
          service_id: string
          stylist_id: string
        }[]
      }
      get_reviews_for_business: {
        Args: { _business_id: string }
        Returns: {
          comment: string
          created_at: string
          id: string
          rating: number
          reviewer_name: string
        }[]
      }
      get_time_off_dates: {
        Args: { _user_id: string }
        Returns: {
          off_date: string
        }[]
      }
      get_total_bookings: { Args: Record<PropertyKey, never>; Returns: number }
      get_user_appointments: {
        Args: { p_end_date?: string; p_start_date?: string }
        Returns: Json
      }
      has_active_subscription: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      increment_story_views: { Args: { _story_id: string }; Returns: Json }
      is_org_admin: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      is_org_creator: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      is_org_owner: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      is_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      join_cancellation_waitlist: {
        Args: { _barber_id: string }
        Returns: Json
      }
      list_active_stories: { Args: Record<PropertyKey, never>; Returns: Json }
      list_boosted_barbers: {
        Args: Record<PropertyKey, never>
        Returns: {
          user_id: string
        }[]
      }
      list_public_profiles: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string
          avatar_url: string
          banner_url: string
          booking_link: string
          brand_color: string
          business_name: string
          description: string
          full_name: string
          home_service: boolean
          id: string
          latitude: number
          longitude: number
          rating: number
          rating_count: number
        }[]
      }
      list_public_shops: { Args: Record<PropertyKey, never>; Returns: Json }
      list_today_booking_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          count: number
          user_id: string
        }[]
      }
      mark_review_email_sent: {
        Args: { _appointment_id: string }
        Returns: undefined
      }
      marketing_email_candidates: {
        Args: { _limit?: number }
        Returns: {
          campaign: string
          cancelled_appointments: number
          full_name: string
          month_appointments: number
          period: string
          priority: number
          total_appointments: number
          user_id: string
          weekly_counts: Json
        }[]
      }
      marketing_emails_sent_today: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      notify_barber_eta: {
        Args: { _appointment_id: string; _kind: string }
        Returns: Json
      }
      reschedule_appointment_by_token: {
        Args: { _new_date: string; _new_time: string; _token: string }
        Returns: Json
      }
      set_subscription_auto_renew: {
        Args: { _enabled: boolean }
        Returns: Json
      }
      soft_delete_account: { Args: { _user_id: string }; Returns: Json }
      submit_review: {
        Args: { _cancel_token: string; _comment?: string; _rating: number }
        Returns: Json
      }
      swap_or_move_appointment: {
        Args: {
          _appointment_id: string
          _new_date: string
          _new_time: string
          _target_id: string
        }
        Returns: Json
      }
      user_organizations: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
