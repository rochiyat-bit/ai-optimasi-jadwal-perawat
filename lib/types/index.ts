// Enum Types
export enum NurseLevel {
  JUNIOR = 'junior',
  SENIOR = 'senior',
  HEAD = 'head'
}

export enum ScheduleStatus {
  SCHEDULED = 'scheduled',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum SwapRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  GENERATE_SCHEDULE = 'GENERATE_SCHEDULE'
}

// Model Interfaces
export interface INurse {
  id: string;
  name: string;
  email: string;
  phone?: string;
  level: NurseLevel;
  max_hours_per_month: number;
  is_active: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUnit {
  id: string;
  name: string;
  unit_type: string;
  min_nurses_per_shift: number;
  min_senior_nurses: number;
  is_active: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IShiftPattern {
  id: string;
  name: string;
  start_time: string;
  end_time: string;
  duration_hours: number;
  color_code?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface INursePreference {
  id: string;
  nurse_id: string;
  preferred_shift_ids: string[];
  unavailable_dates: string[];
  preferred_days_off: number[];
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ISchedule {
  id: string;
  unit_id: string;
  nurse_id: string;
  shift_pattern_id: string;
  date: string;
  status: ScheduleStatus;
  is_manually_adjusted: boolean;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IShiftSwapRequest {
  id: string;
  requester_schedule_id: string;
  target_schedule_id: string;
  status: SwapRequestStatus;
  reason?: string;
  approved_by?: string;
  approved_at?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IAuditLog {
  id: string;
  action: AuditAction;
  entity_type: string;
  entity_id: string;
  old_value?: any;
  new_value?: any;
  changed_by?: string;
  ip_address?: string;
  createdAt?: Date;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Schedule Generation Types
export interface ScheduleConstraints {
  maxConsecutiveNightShifts: number;
  minRestHoursBetweenShifts: number;
  maxConsecutiveWorkDays: number;
  preferenceWeight: {
    availability: number;
    preferredShift: number;
    preferredDayOff: number;
  };
}

export interface ScheduleGenerationRequest {
  unit_id: string;
  start_date: string;
  end_date: string;
  constraints?: Partial<ScheduleConstraints>;
}

export interface WorkloadReport {
  nurse_id: string;
  nurse_name: string;
  total_shifts: number;
  total_hours: number;
  shift_distribution: {
    pagi: number;
    siang: number;
    malam: number;
  };
  overtime_hours: number;
}

export interface CoverageReport {
  date: string;
  unit_id: string;
  shift_pattern_id: string;
  required_nurses: number;
  assigned_nurses: number;
  coverage_percentage: number;
  is_understaffed: boolean;
}
