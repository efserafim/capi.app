export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type PatientStatus = "active" | "inactive";
export type AppointmentStatus =
  | "scheduled"
  | "completed"
  | "cancelled"
  | "no_show";
export type PaymentMethod = "pix" | "cash" | "card";
export type PhotoKind = "before" | "after";
export type TermType = "consent" | "image_use" | "lgpd";
export type TermSource = "text" | "pdf";
export type ExpenseCategory =
  | "produto"
  | "aluguel"
  | "marketing"
  | "equipamento"
  | "outro";
export type ProfileRole = "user" | "admin";
export type AccessStatus = "pending" | "active" | "blocked";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          clinic_name: string | null;
          phone: string | null;
          logo_path: string | null;
          banner_path: string | null;
          professional_title: string | null;
          professional_registry: string | null;
          role: ProfileRole;
          access_status: AccessStatus;
          access_note: string | null;
          liberated_at: string | null;
          liberated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          clinic_name?: string | null;
          phone?: string | null;
          logo_path?: string | null;
          banner_path?: string | null;
          professional_title?: string | null;
          professional_registry?: string | null;
          role?: ProfileRole;
          access_status?: AccessStatus;
          access_note?: string | null;
          liberated_at?: string | null;
          liberated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          clinic_name?: string | null;
          phone?: string | null;
          logo_path?: string | null;
          banner_path?: string | null;
          professional_title?: string | null;
          professional_registry?: string | null;
          role?: ProfileRole;
          access_status?: AccessStatus;
          access_note?: string | null;
          liberated_at?: string | null;
          liberated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      app_settings: {
        Row: {
          user_id: string;
          whatsapp_reminder_template: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          whatsapp_reminder_template?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          whatsapp_reminder_template?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      patients: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          phone: string;
          birth_date: string | null;
          cpf: string | null;
          email: string | null;
          address: string | null;
          notes: string | null;
          status: PatientStatus;
          archived_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          phone: string;
          birth_date?: string | null;
          cpf?: string | null;
          email?: string | null;
          address?: string | null;
          notes?: string | null;
          status?: PatientStatus;
          archived_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          phone?: string;
          birth_date?: string | null;
          cpf?: string | null;
          email?: string | null;
          address?: string | null;
          notes?: string | null;
          status?: PatientStatus;
          archived_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      anamneses: {
        Row: {
          id: string;
          user_id: string;
          patient_id: string;
          answers: Json;
          updated_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          patient_id: string;
          answers?: Json;
          updated_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          patient_id?: string;
          answers?: Json;
          updated_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      services: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          price_cents: number;
          duration_minutes: number;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          price_cents: number;
          duration_minutes: number;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          price_cents?: number;
          duration_minutes?: number;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      appointments: {
        Row: {
          id: string;
          user_id: string;
          patient_id: string;
          service_id: string;
          starts_at: string;
          ends_at: string;
          status: AppointmentStatus;
          charged_cents: number | null;
          payment_method: PaymentMethod | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          patient_id: string;
          service_id: string;
          starts_at: string;
          ends_at: string;
          status?: AppointmentStatus;
          charged_cents?: number | null;
          payment_method?: PaymentMethod | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          patient_id?: string;
          service_id?: string;
          starts_at?: string;
          ends_at?: string;
          status?: AppointmentStatus;
          charged_cents?: number | null;
          payment_method?: PaymentMethod | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      evolutions: {
        Row: {
          id: string;
          user_id: string;
          patient_id: string;
          appointment_id: string | null;
          service_id: string | null;
          performed_at: string;
          procedure_description: string;
          products_used: string | null;
          notes: string | null;
          next_steps: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          patient_id: string;
          appointment_id?: string | null;
          service_id?: string | null;
          performed_at?: string;
          procedure_description?: string;
          products_used?: string | null;
          notes?: string | null;
          next_steps?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          patient_id?: string;
          appointment_id?: string | null;
          service_id?: string | null;
          performed_at?: string;
          procedure_description?: string;
          products_used?: string | null;
          notes?: string | null;
          next_steps?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      evolution_photos: {
        Row: {
          id: string;
          user_id: string;
          evolution_id: string;
          kind: PhotoKind;
          storage_path: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          evolution_id: string;
          kind: PhotoKind;
          storage_path: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          evolution_id?: string;
          kind?: PhotoKind;
          storage_path?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      term_templates: {
        Row: {
          id: string;
          user_id: string;
          type: TermType;
          title: string;
          body: string | null;
          source: TermSource;
          pdf_path: string | null;
          signature_page: number | null;
          signature_x: number | null;
          signature_y: number | null;
          signature_w: number | null;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: TermType;
          title: string;
          body?: string | null;
          source?: TermSource;
          pdf_path?: string | null;
          signature_page?: number | null;
          signature_x?: number | null;
          signature_y?: number | null;
          signature_w?: number | null;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: TermType;
          title?: string;
          body?: string | null;
          source?: TermSource;
          pdf_path?: string | null;
          signature_page?: number | null;
          signature_x?: number | null;
          signature_y?: number | null;
          signature_w?: number | null;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      patient_terms: {
        Row: {
          id: string;
          user_id: string;
          patient_id: string;
          template_id: string | null;
          title: string;
          filled_content: string;
          signature_path: string | null;
          professional_signature_path: string | null;
          signed_pdf_path: string | null;
          signed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          patient_id: string;
          template_id?: string | null;
          title: string;
          filled_content: string;
          signature_path?: string | null;
          professional_signature_path?: string | null;
          signed_pdf_path?: string | null;
          signed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          patient_id?: string;
          template_id?: string | null;
          title?: string;
          filled_content?: string;
          signature_path?: string | null;
          professional_signature_path?: string | null;
          signed_pdf_path?: string | null;
          signed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      expenses: {
        Row: {
          id: string;
          user_id: string;
          description: string;
          amount_cents: number;
          category: ExpenseCategory;
          spent_on: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          description: string;
          amount_cents: number;
          category?: ExpenseCategory;
          spent_on: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          description?: string;
          amount_cents?: number;
          category?: ExpenseCategory;
          spent_on?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
