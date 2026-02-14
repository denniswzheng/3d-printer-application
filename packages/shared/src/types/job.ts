export type JobStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';

export interface Job {
  id: string;
  requester_id: string;
  title: string;
  description: string;
  stl_file_url: string | null;
  budget_min: number;
  budget_max: number;
  zip_code: string;
  status: JobStatus;
  accepted_bid_id: string | null;
  created_at: string;
  updated_at: string;
  requester_name?: string;
  bid_count?: number;
}

export interface CreateJobInput {
  title: string;
  description: string;
  stl_file_url?: string;
  budget_min: number;
  budget_max: number;
  zip_code: string;
}

export interface UpdateJobInput {
  title?: string;
  description?: string;
  stl_file_url?: string;
  budget_min?: number;
  budget_max?: number;
  zip_code?: string;
}
