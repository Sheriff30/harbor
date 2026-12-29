export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  harbor: {
    Tables: {
      appeals: {
        Row: {
          id: string;
          slug: string;
          position: number;
          title: string;
          title_ar: string;
          goal: number;
          already: number;
          line: string;
          line_ar: string;
          body: string;
          body_ar: string;
          buys: Json;
        };
        Insert: {
          id?: string;
          slug: string;
          position: number;
          title: string;
          title_ar: string;
          goal: number;
          already?: number;
          line: string;
          line_ar: string;
          body: string;
          body_ar: string;
          buys: Json;
        };
        Update: {
          id?: string;
          slug?: string;
          position?: number;
          title?: string;
          title_ar?: string;
          goal?: number;
          already?: number;
          line?: string;
          line_ar?: string;
          body?: string;
          body_ar?: string;
          buys?: Json;
        };
        Relationships: [];
      };
      gifts: {
        Row: {
          id: string;
          number: string;
          user_id: string;
          appeal_id: string;
          promise_id: string | null;
          amount: number;
          name: string;
          message: string;
          at: string;
        };
        Insert: {
          id?: string;
          number?: string;
          user_id: string;
          appeal_id: string;
          promise_id?: string | null;
          amount: number;
          name?: string;
          message?: string;
          at?: string;
        };
        Update: {
          id?: string;
          number?: string;
          user_id?: string;
          appeal_id?: string;
          promise_id?: string | null;
          amount?: number;
          name?: string;
          message?: string;
          at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'gifts_appeal_id_fkey';
            columns: ['appeal_id'];
            isOneToOne: false;
            referencedRelation: 'appeals';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'gifts_promise_id_fkey';
            columns: ['promise_id'];
            isOneToOne: false;
            referencedRelation: 'promises';
            referencedColumns: ['id'];
          },
        ];
      };
      launches: {
        Row: {
          id: string;
          at: string;
          minutes: number;
          people: number;
          force: number;
          text: string;
          text_ar: string;
        };
        Insert: {
          id?: string;
          at: string;
          minutes: number;
          people: number;
          force: number;
          text: string;
          text_ar: string;
        };
        Update: {
          id?: string;
          at?: string;
          minutes?: number;
          people?: number;
          force?: number;
          text?: string;
          text_ar?: string;
        };
        Relationships: [];
      };
      promises: {
        Row: {
          id: string;
          user_id: string;
          appeal_id: string;
          amount: number;
          name: string;
          status: 'on' | 'paused' | 'over';
          next_on: string;
          made_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          appeal_id: string;
          amount: number;
          name?: string;
          status?: 'on' | 'paused' | 'over';
          next_on: string;
          made_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          appeal_id?: string;
          amount?: number;
          name?: string;
          status?: 'on' | 'paused' | 'over';
          next_on?: string;
          made_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'promises_appeal_id_fkey';
            columns: ['appeal_id'];
            isOneToOne: false;
            referencedRelation: 'appeals';
            referencedColumns: ['id'];
          },
        ];
      };
      supporters: {
        Row: {
          id: string;
          appeal_id: string;
          name: string;
          name_ar: string;
          amount: number;
          message: string;
          message_ar: string;
          at: string;
        };
        Insert: {
          id?: string;
          appeal_id: string;
          name: string;
          name_ar: string;
          amount: number;
          message?: string;
          message_ar?: string;
          at: string;
        };
        Update: {
          id?: string;
          appeal_id?: string;
          name?: string;
          name_ar?: string;
          amount?: number;
          message?: string;
          message_ar?: string;
          at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'supporters_appeal_id_fkey';
            columns: ['appeal_id'];
            isOneToOne: false;
            referencedRelation: 'appeals';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      change_promise: {
        Args: { promise: string; status: string; amount: number };
        Returns: boolean;
      };
      fill_demo: {
        Args: { language: string };
        Returns: undefined;
      };
      give: {
        Args: { appeal: string; amount: number; monthly: boolean; name: string; message: string };
        Returns: string;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
