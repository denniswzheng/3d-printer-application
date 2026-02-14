export type PrinterType = 'FDM' | 'SLA' | 'SLS';

export interface Printer {
  id: string;
  owner_id: string;
  name: string;
  printer_type: PrinterType;
  build_volume_x: number;
  build_volume_y: number;
  build_volume_z: number;
  materials: string[];
  zip_code: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreatePrinterInput {
  name: string;
  printer_type: PrinterType;
  build_volume_x: number;
  build_volume_y: number;
  build_volume_z: number;
  materials: string[];
  zip_code: string;
}

export interface UpdatePrinterInput {
  name?: string;
  printer_type?: PrinterType;
  build_volume_x?: number;
  build_volume_y?: number;
  build_volume_z?: number;
  materials?: string[];
  zip_code?: string;
  is_active?: boolean;
}
