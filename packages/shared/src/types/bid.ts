export type BidStatus = 'pending' | 'accepted' | 'rejected' | 'withdrawn';

export interface Bid {
  id: string;
  job_id: string;
  printer_owner_id: string;
  printer_id: string;
  price: number;
  estimated_days: number;
  message: string;
  status: BidStatus;
  created_at: string;
  updated_at: string;
  printer_owner_name?: string;
  printer_name?: string;
  job_title?: string;
}

export interface CreateBidInput {
  printer_id: string;
  price: number;
  estimated_days: number;
  message: string;
}

export interface UpdateBidInput {
  price?: number;
  estimated_days?: number;
  message?: string;
}
