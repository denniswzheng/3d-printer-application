export const JOB_STATUSES = ['open', 'in_progress', 'completed', 'cancelled'] as const;

export const BID_STATUSES = ['pending', 'accepted', 'rejected', 'withdrawn'] as const;

export const PRINTER_TYPES = ['FDM', 'SLA', 'SLS'] as const;

export const USER_ROLES = ['requester', 'printer_owner', 'both'] as const;

export const MATERIALS = [
  'PLA',
  'ABS',
  'PETG',
  'TPU',
  'Nylon',
  'Resin (Standard)',
  'Resin (Tough)',
  'Resin (Flexible)',
  'ASA',
  'Polycarbonate',
] as const;

export const MAX_STL_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export const DEFAULT_PAGE_SIZE = 20;
