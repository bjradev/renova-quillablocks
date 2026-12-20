export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '17.2';
  };
  public: {
    Tables: {
      affiliate_partners: {
        Row: {
          id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          id: string;
          name: string;
        };
        Update: {
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      affiliate_products: {
        Row: {
          category: string;
          description: string;
          id: string;
          name: string;
          partner_id: string;
          points_cost: number;
          retired_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          description?: string;
          id: string;
          name: string;
          partner_id: string;
          points_cost: number;
          retired_at?: string | null;
        };
        Update: {
          category?: string;
          description?: string;
          id?: string;
          name?: string;
          partner_id?: string;
          points_cost?: number;
          retired_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'affiliate_products_partner_id_fkey';
            columns: ['partner_id'];
            isOneToOne: false;
            referencedRelation: 'affiliate_partners';
            referencedColumns: ['id'];
          },
        ];
      };
      audit_logs: {
        Row: {
          action: string;
          actor_id: string | null;
          created_at: string;
          data: NonNullable<Json>;
          entity_id: string;
          entity_type: string;
          id: number;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_id?: string | null;
          created_at?: string;
          data?: NonNullable<Json>;
          entity_id: string;
          entity_type: string;
          id?: never;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          created_at?: string;
          data?: NonNullable<Json>;
          entity_id?: string;
          entity_type?: string;
          id?: never;
        };
        Relationships: [
          {
            foreignKeyName: 'audit_logs_actor_id_fkey';
            columns: ['actor_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      campaign_budget_items: {
        Row: {
          amount_cop: number;
          campaign_id: string;
          id: string;
          position: number;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          amount_cop: number;
          campaign_id: string;
          id?: string;
          position: number;
          title: string;
        };
        Update: {
          amount_cop?: number;
          campaign_id?: string;
          id?: string;
          position?: number;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'campaign_budget_items_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaign_totals';
            referencedColumns: ['campaign_id'];
          },
          {
            foreignKeyName: 'campaign_budget_items_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaigns';
            referencedColumns: ['id'];
          },
        ];
      };
      campaign_documents: {
        Row: {
          campaign_id: string;
          file_id: string;
          kind: Database['public']['Enums']['campaign_document_kind'];
          response_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          campaign_id: string;
          file_id: string;
          kind: Database['public']['Enums']['campaign_document_kind'];
          response_id?: string | null;
        };
        Update: {
          campaign_id?: string;
          file_id?: string;
          kind?: Database['public']['Enums']['campaign_document_kind'];
          response_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'campaign_documents_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaign_totals';
            referencedColumns: ['campaign_id'];
          },
          {
            foreignKeyName: 'campaign_documents_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaigns';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'campaign_documents_file_id_fkey';
            columns: ['file_id'];
            isOneToOne: true;
            referencedRelation: 'files';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'campaign_documents_response_id_campaign_id_fkey';
            columns: ['response_id', 'campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaign_review_responses';
            referencedColumns: ['id', 'campaign_id'];
          },
        ];
      };
      campaign_milestones: {
        Row: {
          amount_cop: number;
          campaign_id: string;
          id: string;
          position: number;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          amount_cop: number;
          campaign_id: string;
          id?: string;
          position: number;
          title: string;
        };
        Update: {
          amount_cop?: number;
          campaign_id?: string;
          id?: string;
          position?: number;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'campaign_milestones_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaign_totals';
            referencedColumns: ['campaign_id'];
          },
          {
            foreignKeyName: 'campaign_milestones_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaigns';
            referencedColumns: ['id'];
          },
        ];
      };
      campaign_review_issues: {
        Row: {
          detail: string;
          id: string;
          label: string;
          position: number;
          resolved_at: string | null;
          review_id: string;
        };
        ComputedFields: never;
        Insert: {
          detail?: string;
          id?: string;
          label: string;
          position: number;
          resolved_at?: string | null;
          review_id: string;
        };
        Update: {
          detail?: string;
          id?: string;
          label?: string;
          position?: number;
          resolved_at?: string | null;
          review_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'campaign_review_issues_review_id_fkey';
            columns: ['review_id'];
            isOneToOne: false;
            referencedRelation: 'campaign_reviews';
            referencedColumns: ['id'];
          },
        ];
      };
      campaign_review_responses: {
        Row: {
          campaign_id: string;
          id: string;
          kind: Database['public']['Enums']['review_response_kind'];
          message: string;
          review_id: string;
          submitted_at: string;
          submitted_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          campaign_id: string;
          id?: string;
          kind: Database['public']['Enums']['review_response_kind'];
          message: string;
          review_id: string;
          submitted_at?: string;
          submitted_by?: string | null;
        };
        Update: {
          campaign_id?: string;
          id?: string;
          kind?: Database['public']['Enums']['review_response_kind'];
          message?: string;
          review_id?: string;
          submitted_at?: string;
          submitted_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'campaign_review_responses_review_id_campaign_id_fkey';
            columns: ['review_id', 'campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaign_reviews';
            referencedColumns: ['id', 'campaign_id'];
          },
          {
            foreignKeyName: 'campaign_review_responses_submitted_by_fkey';
            columns: ['submitted_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      campaign_reviews: {
        Row: {
          campaign_id: string;
          decided_at: string;
          decision: Database['public']['Enums']['review_decision'];
          details: string;
          id: string;
          previous_status: Database['public']['Enums']['campaign_status'];
          reason: string;
          reviewer_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          campaign_id: string;
          decided_at?: string;
          decision: Database['public']['Enums']['review_decision'];
          details?: string;
          id?: string;
          previous_status: Database['public']['Enums']['campaign_status'];
          reason?: string;
          reviewer_id?: string | null;
        };
        Update: {
          campaign_id?: string;
          decided_at?: string;
          decision?: Database['public']['Enums']['review_decision'];
          details?: string;
          id?: string;
          previous_status?: Database['public']['Enums']['campaign_status'];
          reason?: string;
          reviewer_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'campaign_reviews_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaign_totals';
            referencedColumns: ['campaign_id'];
          },
          {
            foreignKeyName: 'campaign_reviews_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaigns';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'campaign_reviews_reviewer_id_fkey';
            columns: ['reviewer_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      campaigns: {
        Row: {
          address: string;
          cover_image_alt: string | null;
          cover_image_url: string | null;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          department_code: string | null;
          duration_days: number;
          ends_at: string | null;
          goal_cop: number;
          id: string;
          institution_id: string;
          is_featured: boolean;
          municipality_code: string | null;
          published_at: string | null;
          slug: string;
          status: Database['public']['Enums']['campaign_status'];
          submitted_at: string | null;
          summary: string;
          title: string;
          updated_at: string;
          wizard_step: Database['public']['Enums']['campaign_wizard_step'];
        };
        ComputedFields: never;
        Insert: {
          address?: string;
          cover_image_alt?: string | null;
          cover_image_url?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          department_code?: string | null;
          duration_days?: number;
          ends_at?: string | null;
          goal_cop?: number;
          id?: string;
          institution_id: string;
          is_featured?: boolean;
          municipality_code?: string | null;
          published_at?: string | null;
          slug: string;
          status?: Database['public']['Enums']['campaign_status'];
          submitted_at?: string | null;
          summary?: string;
          title?: string;
          updated_at?: string;
          wizard_step?: Database['public']['Enums']['campaign_wizard_step'];
        };
        Update: {
          address?: string;
          cover_image_alt?: string | null;
          cover_image_url?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          department_code?: string | null;
          duration_days?: number;
          ends_at?: string | null;
          goal_cop?: number;
          id?: string;
          institution_id?: string;
          is_featured?: boolean;
          municipality_code?: string | null;
          published_at?: string | null;
          slug?: string;
          status?: Database['public']['Enums']['campaign_status'];
          submitted_at?: string | null;
          summary?: string;
          title?: string;
          updated_at?: string;
          wizard_step?: Database['public']['Enums']['campaign_wizard_step'];
        };
        Relationships: [
          {
            foreignKeyName: 'campaigns_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'campaigns_department_code_fkey';
            columns: ['department_code'];
            isOneToOne: false;
            referencedRelation: 'departments';
            referencedColumns: ['code'];
          },
          {
            foreignKeyName: 'campaigns_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_overview';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'campaigns_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_points';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'campaigns_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institutions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'campaigns_municipality_fk';
            columns: ['municipality_code', 'department_code'];
            isOneToOne: false;
            referencedRelation: 'municipalities';
            referencedColumns: ['code', 'department_code'];
          },
        ];
      };
      chain_transactions: {
        Row: {
          confirmed_at: string | null;
          created_at: string;
          error_message: string | null;
          escrow_id: string;
          id: string;
          indexed_at: string | null;
          kind: Database['public']['Enums']['chain_transaction_kind'];
          milestone_id: string | null;
          requested_by: string | null;
          signer_address: string;
          status: Database['public']['Enums']['chain_transaction_status'];
          tx_hash: string | null;
        };
        ComputedFields: never;
        Insert: {
          confirmed_at?: string | null;
          created_at?: string;
          error_message?: string | null;
          escrow_id: string;
          id?: string;
          indexed_at?: string | null;
          kind: Database['public']['Enums']['chain_transaction_kind'];
          milestone_id?: string | null;
          requested_by?: string | null;
          signer_address: string;
          status?: Database['public']['Enums']['chain_transaction_status'];
          tx_hash?: string | null;
        };
        Update: {
          confirmed_at?: string | null;
          created_at?: string;
          error_message?: string | null;
          escrow_id?: string;
          id?: string;
          indexed_at?: string | null;
          kind?: Database['public']['Enums']['chain_transaction_kind'];
          milestone_id?: string | null;
          requested_by?: string | null;
          signer_address?: string;
          status?: Database['public']['Enums']['chain_transaction_status'];
          tx_hash?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'chain_transactions_escrow_id_fkey';
            columns: ['escrow_id'];
            isOneToOne: false;
            referencedRelation: 'escrows';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'chain_transactions_escrow_id_milestone_id_fkey';
            columns: ['escrow_id', 'milestone_id'];
            isOneToOne: false;
            referencedRelation: 'escrow_milestones';
            referencedColumns: ['escrow_id', 'milestone_id'];
          },
          {
            foreignKeyName: 'chain_transactions_requested_by_fkey';
            columns: ['requested_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      departments: {
        Row: {
          code: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          name: string;
        };
        Update: {
          code?: string;
          name?: string;
        };
        Relationships: [];
      };
      donation_certificates: {
        Row: {
          annulled_at: string | null;
          annulment_reason: string | null;
          donation_id: string;
          file_id: string | null;
          holder_document_number: string;
          holder_document_type: string;
          holder_name: string;
          id: string;
          issued_at: string;
          issued_by: string | null;
          number: number;
        };
        ComputedFields: never;
        Insert: {
          annulled_at?: string | null;
          annulment_reason?: string | null;
          donation_id: string;
          file_id?: string | null;
          holder_document_number: string;
          holder_document_type: string;
          holder_name: string;
          id?: string;
          issued_at?: string;
          issued_by?: string | null;
          number?: never;
        };
        Update: {
          annulled_at?: string | null;
          annulment_reason?: string | null;
          donation_id?: string;
          file_id?: string | null;
          holder_document_number?: string;
          holder_document_type?: string;
          holder_name?: string;
          id?: string;
          issued_at?: string;
          issued_by?: string | null;
          number?: never;
        };
        Relationships: [
          {
            foreignKeyName: 'donation_certificates_donation_id_fkey';
            columns: ['donation_id'];
            isOneToOne: false;
            referencedRelation: 'donation_details';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'donation_certificates_donation_id_fkey';
            columns: ['donation_id'];
            isOneToOne: false;
            referencedRelation: 'donations';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'donation_certificates_file_id_fkey';
            columns: ['file_id'];
            isOneToOne: true;
            referencedRelation: 'files';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'donation_certificates_issued_by_fkey';
            columns: ['issued_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      donations: {
        Row: {
          amount_cop: number;
          amount_usdc: number;
          created_at: string;
          donor_id: string;
          escrow_id: string;
          id: string;
          is_from_renova: boolean;
          transaction_id: string | null;
          wallet_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount_cop: number;
          amount_usdc: number;
          created_at?: string;
          donor_id: string;
          escrow_id: string;
          id?: string;
          is_from_renova?: boolean;
          transaction_id?: string | null;
          wallet_id: string;
        };
        Update: {
          amount_cop?: number;
          amount_usdc?: number;
          created_at?: string;
          donor_id?: string;
          escrow_id?: string;
          id?: string;
          is_from_renova?: boolean;
          transaction_id?: string | null;
          wallet_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'donations_donor_id_fkey';
            columns: ['donor_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'donations_escrow_id_fkey';
            columns: ['escrow_id'];
            isOneToOne: false;
            referencedRelation: 'escrows';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'donations_transaction_id_escrow_id_fkey';
            columns: ['transaction_id', 'escrow_id'];
            isOneToOne: false;
            referencedRelation: 'chain_transactions';
            referencedColumns: ['id', 'escrow_id'];
          },
          {
            foreignKeyName: 'donations_wallet_id_fkey';
            columns: ['wallet_id'];
            isOneToOne: false;
            referencedRelation: 'wallets';
            referencedColumns: ['id'];
          },
        ];
      };
      escrow_milestones: {
        Row: {
          amount_usdc: number;
          campaign_id: string;
          escrow_id: string;
          milestone_id: string;
          onchain_index: number;
          receiver_address: string;
        };
        ComputedFields: never;
        Insert: {
          amount_usdc: number;
          campaign_id: string;
          escrow_id: string;
          milestone_id: string;
          onchain_index: number;
          receiver_address: string;
        };
        Update: {
          amount_usdc?: number;
          campaign_id?: string;
          escrow_id?: string;
          milestone_id?: string;
          onchain_index?: number;
          receiver_address?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'escrow_milestones_escrow_id_campaign_id_fkey';
            columns: ['escrow_id', 'campaign_id'];
            isOneToOne: false;
            referencedRelation: 'escrows';
            referencedColumns: ['id', 'campaign_id'];
          },
          {
            foreignKeyName: 'escrow_milestones_milestone_id_campaign_id_fkey';
            columns: ['milestone_id', 'campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaign_milestones';
            referencedColumns: ['id', 'campaign_id'];
          },
          {
            foreignKeyName: 'escrow_milestones_milestone_id_campaign_id_fkey';
            columns: ['milestone_id', 'campaign_id'];
            isOneToOne: false;
            referencedRelation: 'milestone_progress';
            referencedColumns: ['milestone_id', 'campaign_id'];
          },
        ];
      };
      escrows: {
        Row: {
          approver_address: string;
          asset_code: string;
          asset_issuer: string;
          campaign_id: string;
          contract_id: string | null;
          cop_per_usdc: number;
          created_at: string;
          dispute_resolver_address: string;
          id: string;
          network: Database['public']['Enums']['stellar_network'];
          platform_address: string;
          release_signer_address: string;
          service_provider_address: string;
        };
        ComputedFields: never;
        Insert: {
          approver_address: string;
          asset_code?: string;
          asset_issuer: string;
          campaign_id: string;
          contract_id?: string | null;
          cop_per_usdc: number;
          created_at?: string;
          dispute_resolver_address: string;
          id?: string;
          network?: Database['public']['Enums']['stellar_network'];
          platform_address: string;
          release_signer_address: string;
          service_provider_address: string;
        };
        Update: {
          approver_address?: string;
          asset_code?: string;
          asset_issuer?: string;
          campaign_id?: string;
          contract_id?: string | null;
          cop_per_usdc?: number;
          created_at?: string;
          dispute_resolver_address?: string;
          id?: string;
          network?: Database['public']['Enums']['stellar_network'];
          platform_address?: string;
          release_signer_address?: string;
          service_provider_address?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'escrows_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: true;
            referencedRelation: 'campaign_totals';
            referencedColumns: ['campaign_id'];
          },
          {
            foreignKeyName: 'escrows_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: true;
            referencedRelation: 'campaigns';
            referencedColumns: ['id'];
          },
        ];
      };
      files: {
        Row: {
          bucket: string;
          id: string;
          mime_type: string | null;
          name: string;
          path: string;
          sha256: string | null;
          size_bytes: number;
          uploaded_at: string;
          uploaded_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          bucket: string;
          id?: string;
          mime_type?: string | null;
          name: string;
          path: string;
          sha256?: string | null;
          size_bytes: number;
          uploaded_at?: string;
          uploaded_by?: string | null;
        };
        Update: {
          bucket?: string;
          id?: string;
          mime_type?: string | null;
          name?: string;
          path?: string;
          sha256?: string | null;
          size_bytes?: number;
          uploaded_at?: string;
          uploaded_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'files_uploaded_by_fkey';
            columns: ['uploaded_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      institution_documents: {
        Row: {
          file_id: string;
          institution_id: string;
          kind: Database['public']['Enums']['institution_document_kind'];
        };
        ComputedFields: never;
        Insert: {
          file_id: string;
          institution_id: string;
          kind: Database['public']['Enums']['institution_document_kind'];
        };
        Update: {
          file_id?: string;
          institution_id?: string;
          kind?: Database['public']['Enums']['institution_document_kind'];
        };
        Relationships: [
          {
            foreignKeyName: 'institution_documents_file_id_fkey';
            columns: ['file_id'];
            isOneToOne: true;
            referencedRelation: 'files';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'institution_documents_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_overview';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'institution_documents_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_points';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'institution_documents_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institutions';
            referencedColumns: ['id'];
          },
        ];
      };
      institution_members: {
        Row: {
          institution_id: string;
          joined_at: string;
          role: Database['public']['Enums']['member_role'];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          institution_id: string;
          joined_at?: string;
          role?: Database['public']['Enums']['member_role'];
          user_id: string;
        };
        Update: {
          institution_id?: string;
          joined_at?: string;
          role?: Database['public']['Enums']['member_role'];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'institution_members_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_overview';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'institution_members_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_points';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'institution_members_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institutions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'institution_members_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      institutions: {
        Row: {
          avatar_color: string;
          contact_email: string;
          created_at: string;
          id: string;
          instagram: string | null;
          name: string;
          payout_wallet_id: string | null;
          phone_country: string;
          phone_number: string;
          slug: string;
          suspended_at: string | null;
          suspension_reason: string | null;
          tax_id: string | null;
          updated_at: string;
          website: string | null;
        };
        ComputedFields: never;
        Insert: {
          avatar_color?: string;
          contact_email: string;
          created_at?: string;
          id?: string;
          instagram?: string | null;
          name: string;
          payout_wallet_id?: string | null;
          phone_country: string;
          phone_number: string;
          slug: string;
          suspended_at?: string | null;
          suspension_reason?: string | null;
          tax_id?: string | null;
          updated_at?: string;
          website?: string | null;
        };
        Update: {
          avatar_color?: string;
          contact_email?: string;
          created_at?: string;
          id?: string;
          instagram?: string | null;
          name?: string;
          payout_wallet_id?: string | null;
          phone_country?: string;
          phone_number?: string;
          slug?: string;
          suspended_at?: string | null;
          suspension_reason?: string | null;
          tax_id?: string | null;
          updated_at?: string;
          website?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'institutions_payout_wallet_id_fkey';
            columns: ['payout_wallet_id'];
            isOneToOne: false;
            referencedRelation: 'wallets';
            referencedColumns: ['id'];
          },
        ];
      };
      milestone_submissions: {
        Row: {
          id: string;
          message: string;
          milestone_id: string;
          review_notes: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: Database['public']['Enums']['submission_status'];
          submitted_at: string;
          submitted_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          message?: string;
          milestone_id: string;
          review_notes?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database['public']['Enums']['submission_status'];
          submitted_at?: string;
          submitted_by?: string | null;
        };
        Update: {
          id?: string;
          message?: string;
          milestone_id?: string;
          review_notes?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database['public']['Enums']['submission_status'];
          submitted_at?: string;
          submitted_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'milestone_submissions_milestone_id_fkey';
            columns: ['milestone_id'];
            isOneToOne: false;
            referencedRelation: 'campaign_milestones';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'milestone_submissions_milestone_id_fkey';
            columns: ['milestone_id'];
            isOneToOne: false;
            referencedRelation: 'milestone_progress';
            referencedColumns: ['milestone_id'];
          },
          {
            foreignKeyName: 'milestone_submissions_reviewed_by_fkey';
            columns: ['reviewed_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'milestone_submissions_submitted_by_fkey';
            columns: ['submitted_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      municipalities: {
        Row: {
          code: string;
          department_code: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          department_code: string;
          name: string;
        };
        Update: {
          code?: string;
          department_code?: string;
          name?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'municipalities_department_code_fkey';
            columns: ['department_code'];
            isOneToOne: false;
            referencedRelation: 'departments';
            referencedColumns: ['code'];
          },
        ];
      };
      permissions: {
        Row: {
          description: string;
          id: string;
        };
        ComputedFields: never;
        Insert: {
          description: string;
          id: string;
        };
        Update: {
          description?: string;
          id?: string;
        };
        Relationships: [];
      };
      person_profiles: {
        Row: {
          address: string;
          created_at: string;
          document_number: string;
          document_type: string;
          first_name: string;
          kyc_expires_at: string | null;
          kyc_provider_id: string | null;
          kyc_status: Database['public']['Enums']['kyc_status'];
          kyc_updated_at: string | null;
          last_name: string;
          municipality_code: string;
          rejection_reason: string | null;
          updated_at: string;
          user_id: string;
          verification_status: Database['public']['Enums']['verification_status'];
          verified_at: string | null;
          verified_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          address: string;
          created_at?: string;
          document_number: string;
          document_type: string;
          first_name: string;
          kyc_expires_at?: string | null;
          kyc_provider_id?: string | null;
          kyc_status?: Database['public']['Enums']['kyc_status'];
          kyc_updated_at?: string | null;
          last_name?: string;
          municipality_code: string;
          rejection_reason?: string | null;
          updated_at?: string;
          user_id: string;
          verification_status?: Database['public']['Enums']['verification_status'];
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          address?: string;
          created_at?: string;
          document_number?: string;
          document_type?: string;
          first_name?: string;
          kyc_expires_at?: string | null;
          kyc_provider_id?: string | null;
          kyc_status?: Database['public']['Enums']['kyc_status'];
          kyc_updated_at?: string | null;
          last_name?: string;
          municipality_code?: string;
          rejection_reason?: string | null;
          updated_at?: string;
          user_id?: string;
          verification_status?: Database['public']['Enums']['verification_status'];
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'person_profiles_municipality_code_fkey';
            columns: ['municipality_code'];
            isOneToOne: false;
            referencedRelation: 'municipalities';
            referencedColumns: ['code'];
          },
          {
            foreignKeyName: 'person_profiles_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'person_profiles_verified_by_fkey';
            columns: ['verified_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      point_redemptions: {
        Row: {
          created_at: string;
          id: string;
          institution_id: string;
          points_spent: number;
          product_id: string;
          redeemed_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          institution_id: string;
          points_spent: number;
          product_id: string;
          redeemed_by?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          institution_id?: string;
          points_spent?: number;
          product_id?: string;
          redeemed_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'point_redemptions_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_overview';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'point_redemptions_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_points';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'point_redemptions_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institutions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'point_redemptions_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'affiliate_products';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'point_redemptions_redeemed_by_fkey';
            columns: ['redeemed_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      quiz_attempts: {
        Row: {
          attempted_at: string;
          correct_count: number;
          id: string;
          institution_id: string;
          passed: boolean;
          quiz_id: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          attempted_at?: string;
          correct_count: number;
          id?: string;
          institution_id: string;
          passed: boolean;
          quiz_id: string;
          user_id?: string | null;
        };
        Update: {
          attempted_at?: string;
          correct_count?: number;
          id?: string;
          institution_id?: string;
          passed?: boolean;
          quiz_id?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'quiz_attempts_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_overview';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'quiz_attempts_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_points';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'quiz_attempts_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institutions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'quiz_attempts_quiz_id_fkey';
            columns: ['quiz_id'];
            isOneToOne: false;
            referencedRelation: 'quizzes';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'quiz_attempts_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      quiz_options: {
        Row: {
          id: string;
          is_correct: boolean;
          position: number;
          question_id: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          id: string;
          is_correct?: boolean;
          position: number;
          question_id: string;
          title: string;
        };
        Update: {
          id?: string;
          is_correct?: boolean;
          position?: number;
          question_id?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'quiz_options_question_id_fkey';
            columns: ['question_id'];
            isOneToOne: false;
            referencedRelation: 'quiz_questions';
            referencedColumns: ['id'];
          },
        ];
      };
      quiz_questions: {
        Row: {
          id: string;
          position: number;
          prompt: string;
          quiz_id: string;
        };
        ComputedFields: never;
        Insert: {
          id: string;
          position: number;
          prompt: string;
          quiz_id: string;
        };
        Update: {
          id?: string;
          position?: number;
          prompt?: string;
          quiz_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'quiz_questions_quiz_id_fkey';
            columns: ['quiz_id'];
            isOneToOne: false;
            referencedRelation: 'quizzes';
            referencedColumns: ['id'];
          },
        ];
      };
      quizzes: {
        Row: {
          id: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          id: string;
          title: string;
        };
        Update: {
          id?: string;
          title?: string;
        };
        Relationships: [];
      };
      role_permissions: {
        Row: {
          permission_id: string;
          role_id: string;
        };
        ComputedFields: never;
        Insert: {
          permission_id: string;
          role_id: string;
        };
        Update: {
          permission_id?: string;
          role_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'role_permissions_permission_id_fkey';
            columns: ['permission_id'];
            isOneToOne: false;
            referencedRelation: 'permissions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'role_permissions_role_id_fkey';
            columns: ['role_id'];
            isOneToOne: false;
            referencedRelation: 'roles';
            referencedColumns: ['id'];
          },
        ];
      };
      roles: {
        Row: {
          description: string;
          id: string;
          is_superuser: boolean;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          description?: string;
          id: string;
          is_superuser?: boolean;
          name: string;
        };
        Update: {
          description?: string;
          id?: string;
          is_superuser?: boolean;
          name?: string;
        };
        Relationships: [];
      };
      seal_applications: {
        Row: {
          id: string;
          institution_id: string;
          review_notes: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: Database['public']['Enums']['submission_status'];
          submitted_at: string;
          submitted_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          institution_id: string;
          review_notes?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database['public']['Enums']['submission_status'];
          submitted_at?: string;
          submitted_by?: string | null;
        };
        Update: {
          id?: string;
          institution_id?: string;
          review_notes?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database['public']['Enums']['submission_status'];
          submitted_at?: string;
          submitted_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'seal_applications_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_overview';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'seal_applications_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_points';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'seal_applications_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institutions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'seal_applications_reviewed_by_fkey';
            columns: ['reviewed_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'seal_applications_submitted_by_fkey';
            columns: ['submitted_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      seals: {
        Row: {
          application_id: string;
          credential_tx_hash: string | null;
          id: string;
          institution_id: string;
          issued_at: string;
          issued_by: string | null;
          revocation_reason: string | null;
          revoked_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          application_id: string;
          credential_tx_hash?: string | null;
          id?: string;
          institution_id: string;
          issued_at?: string;
          issued_by?: string | null;
          revocation_reason?: string | null;
          revoked_at?: string | null;
        };
        Update: {
          application_id?: string;
          credential_tx_hash?: string | null;
          id?: string;
          institution_id?: string;
          issued_at?: string;
          issued_by?: string | null;
          revocation_reason?: string | null;
          revoked_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'seals_application_id_institution_id_fkey';
            columns: ['application_id', 'institution_id'];
            isOneToOne: false;
            referencedRelation: 'seal_applications';
            referencedColumns: ['id', 'institution_id'];
          },
          {
            foreignKeyName: 'seals_issued_by_fkey';
            columns: ['issued_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      social_posts: {
        Row: {
          campaign_id: string;
          caption: string;
          consent_confirmed_at: string;
          created_at: string;
          created_by: string | null;
          error_message: string | null;
          file_ids: string[];
          id: string;
          media_id: string | null;
          permalink: string | null;
          platform: string;
          published_at: string | null;
          status: Database['public']['Enums']['social_post_status'];
        };
        ComputedFields: never;
        Insert: {
          campaign_id: string;
          caption: string;
          consent_confirmed_at: string;
          created_at?: string;
          created_by?: string | null;
          error_message?: string | null;
          file_ids: string[];
          id?: string;
          media_id?: string | null;
          permalink?: string | null;
          platform?: string;
          published_at?: string | null;
          status?: Database['public']['Enums']['social_post_status'];
        };
        Update: {
          campaign_id?: string;
          caption?: string;
          consent_confirmed_at?: string;
          created_at?: string;
          created_by?: string | null;
          error_message?: string | null;
          file_ids?: string[];
          id?: string;
          media_id?: string | null;
          permalink?: string | null;
          platform?: string;
          published_at?: string | null;
          status?: Database['public']['Enums']['social_post_status'];
        };
        Relationships: [
          {
            foreignKeyName: 'social_posts_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaign_totals';
            referencedColumns: ['campaign_id'];
          },
          {
            foreignKeyName: 'social_posts_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaigns';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'social_posts_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      submission_files: {
        Row: {
          file_id: string;
          is_public: boolean;
          submission_id: string;
        };
        ComputedFields: never;
        Insert: {
          file_id: string;
          is_public?: boolean;
          submission_id: string;
        };
        Update: {
          file_id?: string;
          is_public?: boolean;
          submission_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'submission_files_file_id_fkey';
            columns: ['file_id'];
            isOneToOne: true;
            referencedRelation: 'files';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'submission_files_submission_id_fkey';
            columns: ['submission_id'];
            isOneToOne: false;
            referencedRelation: 'milestone_progress';
            referencedColumns: ['last_submission_id'];
          },
          {
            foreignKeyName: 'submission_files_submission_id_fkey';
            columns: ['submission_id'];
            isOneToOne: false;
            referencedRelation: 'milestone_submissions';
            referencedColumns: ['id'];
          },
        ];
      };
      training_modules: {
        Row: {
          activity: string;
          deliverable: string;
          id: string;
          objective: string;
          position: number;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          activity?: string;
          deliverable?: string;
          id: string;
          objective?: string;
          position: number;
          title: string;
        };
        Update: {
          activity?: string;
          deliverable?: string;
          id?: string;
          objective?: string;
          position?: number;
          title?: string;
        };
        Relationships: [];
      };
      training_video_progress: {
        Row: {
          institution_id: string;
          video_id: string;
          watched_at: string;
          watched_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          institution_id: string;
          video_id: string;
          watched_at?: string;
          watched_by?: string | null;
        };
        Update: {
          institution_id?: string;
          video_id?: string;
          watched_at?: string;
          watched_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'training_video_progress_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_overview';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'training_video_progress_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institution_points';
            referencedColumns: ['institution_id'];
          },
          {
            foreignKeyName: 'training_video_progress_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institutions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'training_video_progress_video_id_fkey';
            columns: ['video_id'];
            isOneToOne: false;
            referencedRelation: 'training_videos';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'training_video_progress_watched_by_fkey';
            columns: ['watched_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      training_videos: {
        Row: {
          duration_minutes: number;
          id: string;
          module_id: string;
          position: number;
          retired_at: string | null;
          summary: string;
          title: string;
          video_url: string | null;
        };
        ComputedFields: never;
        Insert: {
          duration_minutes: number;
          id: string;
          module_id: string;
          position: number;
          retired_at?: string | null;
          summary?: string;
          title: string;
          video_url?: string | null;
        };
        Update: {
          duration_minutes?: number;
          id?: string;
          module_id?: string;
          position?: number;
          retired_at?: string | null;
          summary?: string;
          title?: string;
          video_url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'training_videos_module_id_fkey';
            columns: ['module_id'];
            isOneToOne: false;
            referencedRelation: 'training_modules';
            referencedColumns: ['id'];
          },
        ];
      };
      user_roles: {
        Row: {
          granted_at: string;
          granted_by: string | null;
          role_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          granted_at?: string;
          granted_by?: string | null;
          role_id: string;
          user_id: string;
        };
        Update: {
          granted_at?: string;
          granted_by?: string | null;
          role_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'user_roles_granted_by_fkey';
            columns: ['granted_by'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'user_roles_role_id_fkey';
            columns: ['role_id'];
            isOneToOne: false;
            referencedRelation: 'roles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'user_roles_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      users: {
        Row: {
          created_at: string;
          disabled_at: string | null;
          display_name: string | null;
          email: string | null;
          id: string;
          pollar_user_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          disabled_at?: string | null;
          display_name?: string | null;
          email?: string | null;
          id?: string;
          pollar_user_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          disabled_at?: string | null;
          display_name?: string | null;
          email?: string | null;
          id?: string;
          pollar_user_id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      wallets: {
        Row: {
          address: string;
          created_at: string;
          custody: Database['public']['Enums']['wallet_custody'];
          id: string;
          is_primary: boolean;
          network: Database['public']['Enums']['stellar_network'];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          address: string;
          created_at?: string;
          custody: Database['public']['Enums']['wallet_custody'];
          id?: string;
          is_primary?: boolean;
          network?: Database['public']['Enums']['stellar_network'];
          user_id: string;
        };
        Update: {
          address?: string;
          created_at?: string;
          custody?: Database['public']['Enums']['wallet_custody'];
          id?: string;
          is_primary?: boolean;
          network?: Database['public']['Enums']['stellar_network'];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'wallets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      campaign_totals: {
        Row: {
          campaign_id: string | null;
          donors_count: number | null;
          raised_cop: number | null;
          raised_usdc: number | null;
          released_cop: number | null;
          released_usdc: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      donation_details: {
        Row: {
          amount_cop: number | null;
          amount_usdc: number | null;
          campaign_id: string | null;
          confirmed_at: string | null;
          created_at: string | null;
          donor_id: string | null;
          escrow_id: string | null;
          id: string | null;
          status:
            Database['public']['Enums']['chain_transaction_status'] | null;
          tx_hash: string | null;
          wallet_id: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'donations_donor_id_fkey';
            columns: ['donor_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'donations_escrow_id_fkey';
            columns: ['escrow_id'];
            isOneToOne: false;
            referencedRelation: 'escrows';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'donations_wallet_id_fkey';
            columns: ['wallet_id'];
            isOneToOne: false;
            referencedRelation: 'wallets';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'escrows_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: true;
            referencedRelation: 'campaign_totals';
            referencedColumns: ['campaign_id'];
          },
          {
            foreignKeyName: 'escrows_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: true;
            referencedRelation: 'campaigns';
            referencedColumns: ['id'];
          },
        ];
      };
      institution_overview: {
        Row: {
          finance_passed: boolean | null;
          institution_id: string | null;
          seal_issued_at: string | null;
          seal_submitted: boolean | null;
          status: string | null;
          training_completed: boolean | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      institution_points: {
        Row: {
          balance: number | null;
          earned: number | null;
          institution_id: string | null;
          spent: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      milestone_progress: {
        Row: {
          amount_cop: number | null;
          amount_usdc: number | null;
          approve_tx_hash: string | null;
          approved_at: string | null;
          campaign_id: string | null;
          is_funded: boolean | null;
          last_submission_id: string | null;
          milestone_id: string | null;
          onchain_index: number | null;
          position: number | null;
          release_tx_hash: string | null;
          released_at: string | null;
          status: string | null;
          title: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'campaign_milestones_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaign_totals';
            referencedColumns: ['campaign_id'];
          },
          {
            foreignKeyName: 'campaign_milestones_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: false;
            referencedRelation: 'campaigns';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Functions: {
      attach_campaign_documents: {
        Args: {
          p_campaign_id: string;
          p_file_ids: string[];
          p_institution_id: string;
          p_kind: Database['public']['Enums']['campaign_document_kind'];
          p_response_id: string;
        };
        Returns: undefined;
      };
      campaign_json: {
        Args: { p_campaign_id: string; p_private: boolean };
        Returns: Json;
      };
      confirm_chain_transaction: {
        Args: {
          p_contract_id: string;
          p_transaction_id: string;
          p_tx_hash: string;
        };
        Returns: undefined;
      };
      create_donation: {
        Args: {
          p_amount_cop: number;
          p_campaign_id: string;
          p_network: Database['public']['Enums']['stellar_network'];
          p_tx_hash?: string;
          p_user_id: string;
        };
        Returns: Json;
      };
      create_renova_donation: {
        Args: {
          p_amount_cop: number;
          p_campaign_id: string;
          p_network: Database['public']['Enums']['stellar_network'];
          p_tx_hash?: string;
          p_user_id: string;
        };
        Returns: Json;
      };
      create_social_post: {
        Args: {
          p_campaign_id: string;
          p_caption: string;
          p_consent: boolean;
          p_file_ids: string[];
          p_institution_id: string;
          p_user_id: string;
        };
        Returns: Json;
      };
      delete_campaign_draft: {
        Args: { p_campaign_id: string; p_institution_id: string };
        Returns: undefined;
      };
      fail_chain_transaction: {
        Args: { p_message: string; p_transaction_id: string };
        Returns: undefined;
      };
      finish_campaign: {
        Args: {
          p_campaign_id: string;
          p_institution_id: string;
          p_user_id: string;
        };
        Returns: undefined;
      };
      finish_social_post: {
        Args: {
          p_error: string;
          p_media_id: string;
          p_permalink: string;
          p_post_id: string;
        };
        Returns: undefined;
      };
      get_admin_institution: {
        Args: { p_institution_id: string };
        Returns: Json;
      };
      get_admin_overview: { Args: Record<PropertyKey, never>; Returns: Json };
      get_institution_points: {
        Args: { p_institution_id: string };
        Returns: Json;
      };
      get_milestone_evidence_proof: {
        Args: {
          p_campaign_id: string;
          p_institution_id: string;
          p_milestone_id: string;
        };
        Returns: Json;
      };
      get_milestone_payment: {
        Args: {
          p_network: Database['public']['Enums']['stellar_network'];
          p_reviewer_id: string;
          p_submission_id: string;
        };
        Returns: Json;
      };
      get_platform_stats: { Args: Record<PropertyKey, never>; Returns: Json };
      get_public_institution: { Args: { p_slug: string }; Returns: Json };
      get_seal_application_history: {
        Args: { p_application_id: string; p_limit?: number; p_offset?: number };
        Returns: Json;
      };
      get_user_session: {
        Args: {
          p_network: Database['public']['Enums']['stellar_network'];
          p_pollar_user_id: string;
        };
        Returns: Json;
      };
      institution_json: { Args: { p_institution_id: string }; Returns: Json };
      issue_donation_certificate: {
        Args: {
          p_document_number: string;
          p_document_type: string;
          p_donation_id: string;
          p_name: string;
          p_user_id: string;
        };
        Returns: undefined;
      };
      list_evidence_queue: { Args: Record<PropertyKey, never>; Returns: Json };
      list_institution_campaigns: {
        Args: { p_institution_id: string };
        Returns: Json;
      };
      list_municipalities: { Args: Record<PropertyKey, never>; Returns: Json };
      list_public_campaigns: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      list_renova_donations: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      list_review_campaigns: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      list_seal_applications: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      list_social_posts: {
        Args: { p_campaign_id: string; p_institution_id: string };
        Returns: Json;
      };
      list_user_donations: { Args: { p_user_id: string }; Returns: Json };
      lock_institution_campaign: {
        Args: {
          p_campaign_id: string;
          p_institution_id: string;
          p_statuses: Database['public']['Enums']['campaign_status'][];
        };
        Returns: {
          address: string;
          cover_image_alt: string | null;
          cover_image_url: string | null;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          department_code: string | null;
          duration_days: number;
          ends_at: string | null;
          goal_cop: number;
          id: string;
          institution_id: string;
          is_featured: boolean;
          municipality_code: string | null;
          published_at: string | null;
          slug: string;
          status: Database['public']['Enums']['campaign_status'];
          submitted_at: string | null;
          summary: string;
          title: string;
          updated_at: string;
          wizard_step: Database['public']['Enums']['campaign_wizard_step'];
        };
        SetofOptions: {
          from: '*';
          to: 'campaigns';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      lock_open_submission: {
        Args: { p_submission_id: string };
        Returns: {
          amount_cop: number | null;
          amount_usdc: number | null;
          approve_tx_hash: string | null;
          approved_at: string | null;
          campaign_id: string | null;
          is_funded: boolean | null;
          last_submission_id: string | null;
          milestone_id: string | null;
          onchain_index: number | null;
          position: number | null;
          release_tx_hash: string | null;
          released_at: string | null;
          status: string | null;
          title: string | null;
        };
        SetofOptions: {
          from: '*';
          to: 'milestone_progress';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      prepare_escrow: {
        Args: {
          p_asset_issuer: string;
          p_campaign_id: string;
          p_cop_per_usdc: number;
          p_network: Database['public']['Enums']['stellar_network'];
          p_reviewer_id: string;
        };
        Returns: Json;
      };
      redeem_product: {
        Args: {
          p_institution_id: string;
          p_product_id: string;
          p_user_id: string;
        };
        Returns: undefined;
      };
      register_institution: {
        Args: {
          p_contact_email: string;
          p_instagram: string;
          p_name: string;
          p_network: Database['public']['Enums']['stellar_network'];
          p_phone_country: string;
          p_phone_number: string;
          p_slug: string;
          p_user_id: string;
          p_website: string;
        };
        Returns: string;
      };
      request_evidence_changes: {
        Args: {
          p_notes: string;
          p_reviewer_id: string;
          p_submission_id: string;
        };
        Returns: undefined;
      };
      respond_campaign_review: {
        Args: {
          p_campaign_id: string;
          p_file_ids: string[];
          p_institution_id: string;
          p_message: string;
          p_user_id: string;
        };
        Returns: undefined;
      };
      review_campaign: {
        Args: {
          p_campaign_id: string;
          p_decision: Database['public']['Enums']['review_decision'];
          p_details?: string;
          p_issues?: Json;
          p_reason?: string;
          p_reviewer_id: string;
        };
        Returns: undefined;
      };
      review_seal_application: {
        Args: {
          p_application_id: string;
          p_approve: boolean;
          p_notes: string;
          p_reviewer_id: string;
        };
        Returns: undefined;
      };
      save_campaign_draft: {
        Args: {
          p_campaign_id: string;
          p_draft: Json;
          p_institution_id: string;
          p_user_id: string;
        };
        Returns: string;
      };
      save_person_profile: {
        Args: {
          p_address: string;
          p_document_number: string;
          p_document_type: string;
          p_first_name: string;
          p_last_name: string;
          p_municipality_code: string;
          p_user_id: string;
        };
        Returns: undefined;
      };
      set_evidence_visibility: {
        Args: {
          p_file_id: string;
          p_is_public: boolean;
          p_reviewer_id: string;
        };
        Returns: undefined;
      };
      set_institution_seal: {
        Args: {
          p_active: boolean;
          p_institution_id: string;
          p_reason: string;
          p_reviewer_id: string;
        };
        Returns: undefined;
      };
      set_institution_suspension: {
        Args: {
          p_institution_id: string;
          p_reason: string;
          p_reviewer_id: string;
          p_suspended: boolean;
        };
        Returns: undefined;
      };
      submit_campaign: {
        Args: {
          p_campaign_id: string;
          p_institution_id: string;
          p_user_id: string;
        };
        Returns: undefined;
      };
      submit_milestone_evidence: {
        Args: {
          p_campaign_id: string;
          p_file_ids: string[];
          p_institution_id: string;
          p_message: string;
          p_milestone_id: string;
          p_user_id: string;
        };
        Returns: undefined;
      };
      submit_quiz: {
        Args: {
          p_answers: Json;
          p_institution_id: string;
          p_quiz_id: string;
          p_user_id: string;
        };
        Returns: Json;
      };
      submit_seal_application: {
        Args: {
          p_institution_id: string;
          p_require_kyc: boolean;
          p_user_id: string;
        };
        Returns: string;
      };
      sync_user_session: {
        Args: {
          p_display_name: string;
          p_email: string;
          p_network: Database['public']['Enums']['stellar_network'];
          p_pollar_user_id: string;
          p_wallet_address: string;
          p_wallet_custody: Database['public']['Enums']['wallet_custody'];
        };
        Returns: string;
      };
    };
    Enums: {
      campaign_document_kind:
        'budget_support' | 'additional_document' | 'appeal_support';
      campaign_status:
        | 'draft'
        | 'in_review'
        | 'changes_requested'
        | 'active'
        | 'awaiting_evidence'
        | 'completed'
        | 'rejected'
        | 'cancelled';
      campaign_wizard_step: 'project' | 'money' | 'results' | 'review';
      chain_transaction_kind:
        | 'deploy'
        | 'fund'
        | 'submit_evidence'
        | 'approve'
        | 'release'
        | 'dispute'
        | 'resolve';
      chain_transaction_status: 'pending' | 'confirmed' | 'failed';
      institution_document_kind: 'chamber_of_commerce' | 'rut' | 'other';
      kyc_status: 'none' | 'pending' | 'approved' | 'rejected' | 'expired';
      member_role: 'owner' | 'member';
      review_decision:
        'approved' | 'changes_requested' | 'rejected' | 'cancelled';
      review_response_kind: 'appeal' | 'documentation_response';
      social_post_status: 'publishing' | 'published' | 'failed';
      stellar_network: 'testnet' | 'mainnet';
      submission_status:
        'submitted' | 'approved' | 'changes_requested' | 'rejected';
      verification_status: 'pending' | 'verified' | 'rejected';
      wallet_custody: 'internal' | 'smart' | 'external';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  'public'
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      campaign_document_kind: [
        'budget_support',
        'additional_document',
        'appeal_support',
      ],
      campaign_status: [
        'draft',
        'in_review',
        'changes_requested',
        'active',
        'awaiting_evidence',
        'completed',
        'rejected',
        'cancelled',
      ],
      campaign_wizard_step: ['project', 'money', 'results', 'review'],
      chain_transaction_kind: [
        'deploy',
        'fund',
        'submit_evidence',
        'approve',
        'release',
        'dispute',
        'resolve',
      ],
      chain_transaction_status: ['pending', 'confirmed', 'failed'],
      institution_document_kind: ['chamber_of_commerce', 'rut', 'other'],
      kyc_status: ['none', 'pending', 'approved', 'rejected', 'expired'],
      member_role: ['owner', 'member'],
      review_decision: [
        'approved',
        'changes_requested',
        'rejected',
        'cancelled',
      ],
      review_response_kind: ['appeal', 'documentation_response'],
      social_post_status: ['publishing', 'published', 'failed'],
      stellar_network: ['testnet', 'mainnet'],
      submission_status: [
        'submitted',
        'approved',
        'changes_requested',
        'rejected',
      ],
      verification_status: ['pending', 'verified', 'rejected'],
      wallet_custody: ['internal', 'smart', 'external'],
    },
  },
} as const;
