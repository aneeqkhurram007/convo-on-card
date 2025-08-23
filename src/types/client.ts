export interface Client {
  id: number; // Changed from string to number (BIGINT)
  name: string;
  linkedin_url: string;
  reachout_date?: string | null;
  notes?: string | null;
  client_response?: string | null;
  email_sent?: number | null;
  next_steps?: string | null;
  slack_channel?: string | null;
  ghl_channel?: string | null;
  created_at: string;
  updated_at: string;
  // Additional fields added by migration
  avatar?: string | null;
  last_interaction?: string | null;
}

export interface Message {
  id: string;
  client_id: number; // Changed from string to number to match linkedin_clients.id
  content: string;
  is_sent: boolean;
  timestamp: string;
  created_at: string;
}
export interface Reply {
  id: number;
  content: string;
  primary_message: number;
  created_at: string;
}
