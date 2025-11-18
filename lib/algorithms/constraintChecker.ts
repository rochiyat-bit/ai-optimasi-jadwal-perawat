import { ISchedule, INurse, IUnit, IShiftPattern, INursePreference } from '@/lib/types';
import { calculateHoursBetween, getEndDateTime, getDayOfWeek } from '@/lib/utils/dateHelpers';

export interface ConstraintViolation {
  type: string;
  severity: 'error' | 'warning';
  message: string;
  nurseId?: string;
  date?: string;
}

export interface ScheduleConstraints {
  maxConsecutiveNightShifts: number;
  minRestHoursBetweenShifts: number;
  maxConsecutiveWorkDays: number;
}

const DEFAULT_CONSTRAINTS: ScheduleConstraints = {
  maxConsecutiveNightShifts: 2,
  minRestHoursBetweenShifts: 11,
  maxConsecutiveWorkDays: 6
};

export class ConstraintChecker {
  private constraints: ScheduleConstraints;

  constructor(constraints?: Partial<ScheduleConstraints>) {
    this.constraints = { ...DEFAULT_CONSTRAINTS, ...constraints };
  }

  /**
   * Check if a unit has minimum required nurses for a specific shift
   */
  checkMinimumNursesPerShift(
    schedules: ISchedule[],
    unit: IUnit,
    date: string,
    shiftPatternId: string
  ): ConstraintViolation | null {
    const shiftsForDateAndPattern = schedules.filter(
      s => s.unit_id === unit.id && s.date === date && s.shift_pattern_id === shiftPatternId
    );

    if (shiftsForDateAndPattern.length < unit.min_nurses_per_shift) {
      return {
        type: 'INSUFFICIENT_NURSES',
        severity: 'error',
        message: `Insufficient nurses: ${shiftsForDateAndPattern.length}/${unit.min_nurses_per_shift} for ${unit.name} on ${date}`,
        date
      };
    }

    return null;
  }

  /**
   * Check if a unit has minimum required senior nurses for a specific shift
   */
  checkMinimumSeniorNurses(
    schedules: ISchedule[],
    nurses: INurse[],
    unit: IUnit,
    date: string,
    shiftPatternId: string
  ): ConstraintViolation | null {
    const shiftsForDateAndPattern = schedules.filter(
      s => s.unit_id === unit.id && s.date === date && s.shift_pattern_id === shiftPatternId
    );

    const seniorCount = shiftsForDateAndPattern.filter(s => {
      const nurse = nurses.find(n => n.id === s.nurse_id);
      return nurse && (nurse.level === 'senior' || nurse.level === 'head');
    }).length;

    if (seniorCount < unit.min_senior_nurses) {
      return {
        type: 'INSUFFICIENT_SENIOR_NURSES',
        severity: 'error',
        message: `Insufficient senior nurses: ${seniorCount}/${unit.min_senior_nurses} for ${unit.name} on ${date}`,
        date
      };
    }

    return null;
  }

  /**
   * Check if nurse exceeds maximum hours per month
   */
  checkMaxHoursPerMonth(
    schedules: ISchedule[],
    nurse: INurse,
    shiftPatterns: IShiftPattern[],
    month: string // YYYY-MM format
  ): ConstraintViolation | null {
    const nurseSchedules = schedules.filter(
      s => s.nurse_id === nurse.id && s.date.startsWith(month)
    );

    const totalHours = nurseSchedules.reduce((sum, schedule) => {
      const shift = shiftPatterns.find(sp => sp.id === schedule.shift_pattern_id);
      return sum + (shift?.duration_hours || 0);
    }, 0);

    if (totalHours > nurse.max_hours_per_month) {
      return {
        type: 'EXCEEDED_MAX_HOURS',
        severity: 'error',
        message: `${nurse.name} exceeds maximum hours: ${totalHours}/${nurse.max_hours_per_month}`,
        nurseId: nurse.id
      };
    }

    return null;
  }

  /**
   * Check for consecutive night shifts
   */
  checkConsecutiveNightShifts(
    schedules: ISchedule[],
    nurse: INurse,
    shiftPatterns: IShiftPattern[]
  ): ConstraintViolation | null {
    // Sort schedules by date
    const nurseSchedules = schedules
      .filter(s => s.nurse_id === nurse.id)
      .sort((a, b) => a.date.localeCompare(b.date));

    // Find night shift pattern
    const nightShift = shiftPatterns.find(sp => sp.name.toLowerCase().includes('malam'));
    if (!nightShift) return null;

    let consecutiveNights = 0;
    let previousDate: string | null = null;

    for (const schedule of nurseSchedules) {
      if (schedule.shift_pattern_id === nightShift.id) {
        // Check if this is consecutive
        if (previousDate) {
          const prevDate = new Date(previousDate);
          const currDate = new Date(schedule.date);
          const dayDiff = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));

          if (dayDiff === 1) {
            consecutiveNights++;
          } else {
            consecutiveNights = 1;
          }
        } else {
          consecutiveNights = 1;
        }

        if (consecutiveNights > this.constraints.maxConsecutiveNightShifts) {
          return {
            type: 'EXCESSIVE_CONSECUTIVE_NIGHTS',
            severity: 'warning',
            message: `${nurse.name} has ${consecutiveNights} consecutive night shifts (max: ${this.constraints.maxConsecutiveNightShifts})`,
            nurseId: nurse.id,
            date: schedule.date
          };
        }

        previousDate = schedule.date;
      } else {
        consecutiveNights = 0;
        previousDate = null;
      }
    }

    return null;
  }

  /**
   * Check for minimum rest hours between shifts
   */
  checkRestHoursBetweenShifts(
    schedules: ISchedule[],
    nurse: INurse,
    shiftPatterns: IShiftPattern[]
  ): ConstraintViolation | null {
    const nurseSchedules = schedules
      .filter(s => s.nurse_id === nurse.id)
      .sort((a, b) => a.date.localeCompare(b.date));

    for (let i = 0; i < nurseSchedules.length - 1; i++) {
      const currentSchedule = nurseSchedules[i];
      const nextSchedule = nurseSchedules[i + 1];

      const currentShift = shiftPatterns.find(sp => sp.id === currentSchedule.shift_pattern_id);
      const nextShift = shiftPatterns.find(sp => sp.id === nextSchedule.shift_pattern_id);

      if (!currentShift || !nextShift) continue;

      // Calculate end time of current shift
      const currentEnd = getEndDateTime(
        currentSchedule.date,
        currentShift.start_time,
        currentShift.duration_hours
      );

      // Calculate hours between current shift end and next shift start
      const restHours = calculateHoursBetween(
        currentEnd.date,
        currentEnd.time,
        nextSchedule.date,
        nextShift.start_time
      );

      if (restHours < this.constraints.minRestHoursBetweenShifts) {
        return {
          type: 'INSUFFICIENT_REST',
          severity: 'error',
          message: `${nurse.name} has only ${restHours} hours rest between shifts (min: ${this.constraints.minRestHoursBetweenShifts})`,
          nurseId: nurse.id,
          date: nextSchedule.date
        };
      }
    }

    return null;
  }

  /**
   * Check for consecutive working days
   */
  checkConsecutiveWorkDays(
    schedules: ISchedule[],
    nurse: INurse
  ): ConstraintViolation | null {
    const nurseSchedules = schedules
      .filter(s => s.nurse_id === nurse.id)
      .sort((a, b) => a.date.localeCompare(b.date));

    // Get unique dates
    const workDates = Array.from(new Set(nurseSchedules.map(s => s.date))).sort();

    let consecutiveDays = 1;
    for (let i = 1; i < workDates.length; i++) {
      const prevDate = new Date(workDates[i - 1]);
      const currDate = new Date(workDates[i]);
      const dayDiff = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));

      if (dayDiff === 1) {
        consecutiveDays++;
        if (consecutiveDays > this.constraints.maxConsecutiveWorkDays) {
          return {
            type: 'EXCESSIVE_CONSECUTIVE_DAYS',
            severity: 'warning',
            message: `${nurse.name} has ${consecutiveDays} consecutive work days (max: ${this.constraints.maxConsecutiveWorkDays})`,
            nurseId: nurse.id,
            date: workDates[i]
          };
        }
      } else {
        consecutiveDays = 1;
      }
    }

    return null;
  }

  /**
   * Check if nurse is available on a specific date
   */
  checkNurseAvailability(
    preference: INursePreference | undefined,
    date: string
  ): boolean {
    if (!preference) return true;

    // Check unavailable dates
    if (preference.unavailable_dates.includes(date)) {
      return false;
    }

    return true;
  }

  /**
   * Check all constraints for a set of schedules
   */
  validateSchedules(
    schedules: ISchedule[],
    nurses: INurse[],
    units: IUnit[],
    shiftPatterns: IShiftPattern[],
    preferences?: INursePreference[]
  ): ConstraintViolation[] {
    const violations: ConstraintViolation[] = [];

    // Check each nurse
    for (const nurse of nurses) {
      // Check max hours per month (current month)
      const currentMonth = new Date().toISOString().slice(0, 7);
      const hoursViolation = this.checkMaxHoursPerMonth(schedules, nurse, shiftPatterns, currentMonth);
      if (hoursViolation) violations.push(hoursViolation);

      // Check consecutive night shifts
      const nightsViolation = this.checkConsecutiveNightShifts(schedules, nurse, shiftPatterns);
      if (nightsViolation) violations.push(nightsViolation);

      // Check rest hours
      const restViolation = this.checkRestHoursBetweenShifts(schedules, nurse, shiftPatterns);
      if (restViolation) violations.push(restViolation);

      // Check consecutive work days
      const workDaysViolation = this.checkConsecutiveWorkDays(schedules, nurse);
      if (workDaysViolation) violations.push(workDaysViolation);
    }

    // Check each unit's shifts
    const uniqueDates = Array.from(new Set(schedules.map(s => s.date)));
    for (const unit of units) {
      for (const date of uniqueDates) {
        for (const shiftPattern of shiftPatterns) {
          const minNursesViolation = this.checkMinimumNursesPerShift(
            schedules,
            unit,
            date,
            shiftPattern.id
          );
          if (minNursesViolation) violations.push(minNursesViolation);

          const minSeniorViolation = this.checkMinimumSeniorNurses(
            schedules,
            nurses,
            unit,
            date,
            shiftPattern.id
          );
          if (minSeniorViolation) violations.push(minSeniorViolation);
        }
      }
    }

    return violations;
  }
}
