import { z } from 'zod';

// Nurse validation schema
export const nurseSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/, 'Invalid phone number').optional().or(z.literal('')),
  level: z.enum(['junior', 'senior', 'head'], {
    errorMap: () => ({ message: 'Level must be junior, senior, or head' })
  }),
  max_hours_per_month: z.number().min(80, 'Minimum 80 hours').max(240, 'Maximum 240 hours'),
  is_active: z.boolean().default(true)
});

export type NurseFormData = z.infer<typeof nurseSchema>;

// Unit validation schema
export const unitSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  unit_type: z.string().min(2, 'Unit type is required'),
  min_nurses_per_shift: z.number().min(1, 'Minimum 1 nurse').max(20, 'Maximum 20 nurses'),
  min_senior_nurses: z.number().min(0, 'Cannot be negative'),
  is_active: z.boolean().default(true)
}).refine(
  (data) => data.min_senior_nurses <= data.min_nurses_per_shift,
  {
    message: 'Minimum senior nurses cannot exceed minimum nurses per shift',
    path: ['min_senior_nurses']
  }
);

export type UnitFormData = z.infer<typeof unitSchema>;

// Shift Pattern validation schema
export const shiftPatternSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  start_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, 'Invalid time format (HH:MM:SS)'),
  end_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, 'Invalid time format (HH:MM:SS)'),
  duration_hours: z.number().min(1, 'Minimum 1 hour').max(24, 'Maximum 24 hours'),
  color_code: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color code').optional().or(z.literal(''))
});

export type ShiftPatternFormData = z.infer<typeof shiftPatternSchema>;

// Nurse Preference validation schema
export const nursePreferenceSchema = z.object({
  nurse_id: z.string().uuid('Invalid nurse ID'),
  preferred_shift_ids: z.array(z.string().uuid()).default([]),
  unavailable_dates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format')).default([]),
  preferred_days_off: z.array(z.number().min(0).max(6)).default([]),
  notes: z.string().optional()
});

export type NursePreferenceFormData = z.infer<typeof nursePreferenceSchema>;

// Schedule validation schema
export const scheduleSchema = z.object({
  unit_id: z.string().uuid('Invalid unit ID'),
  nurse_id: z.string().uuid('Invalid nurse ID'),
  shift_pattern_id: z.string().uuid('Invalid shift pattern ID'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  status: z.enum(['scheduled', 'confirmed', 'completed', 'cancelled']).default('scheduled'),
  is_manually_adjusted: z.boolean().default(false),
  notes: z.string().optional()
});

export type ScheduleFormData = z.infer<typeof scheduleSchema>;

// Schedule Generation validation schema
export const scheduleGenerationSchema = z.object({
  unit_id: z.string().uuid('Invalid unit ID'),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid start date format'),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid end date format'),
  constraints: z.object({
    maxConsecutiveNightShifts: z.number().min(1).max(5).default(2),
    minRestHoursBetweenShifts: z.number().min(8).max(24).default(11),
    maxConsecutiveWorkDays: z.number().min(3).max(10).default(6),
    preferenceWeight: z.object({
      availability: z.number().min(0).max(1).default(0.5),
      preferredShift: z.number().min(0).max(1).default(0.3),
      preferredDayOff: z.number().min(0).max(1).default(0.2)
    }).optional()
  }).optional()
}).refine(
  (data) => new Date(data.end_date) >= new Date(data.start_date),
  {
    message: 'End date must be after or equal to start date',
    path: ['end_date']
  }
);

export type ScheduleGenerationFormData = z.infer<typeof scheduleGenerationSchema>;

// Shift Swap Request validation schema
export const shiftSwapRequestSchema = z.object({
  requester_schedule_id: z.string().uuid('Invalid requester schedule ID'),
  target_schedule_id: z.string().uuid('Invalid target schedule ID'),
  reason: z.string().min(10, 'Reason must be at least 10 characters').optional()
}).refine(
  (data) => data.requester_schedule_id !== data.target_schedule_id,
  {
    message: 'Cannot swap shift with yourself',
    path: ['target_schedule_id']
  }
);

export type ShiftSwapRequestFormData = z.infer<typeof shiftSwapRequestSchema>;
