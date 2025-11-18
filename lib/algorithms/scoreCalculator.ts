import { ISchedule, INurse, IShiftPattern, INursePreference } from '@/lib/types';
import { getDayOfWeek } from '@/lib/utils/dateHelpers';

export interface PreferenceWeights {
  availability: number;
  preferredShift: number;
  preferredDayOff: number;
}

const DEFAULT_WEIGHTS: PreferenceWeights = {
  availability: 0.5,
  preferredShift: 0.3,
  preferredDayOff: 0.2
};

export class ScoreCalculator {
  private weights: PreferenceWeights;

  constructor(weights?: Partial<PreferenceWeights>) {
    this.weights = { ...DEFAULT_WEIGHTS, ...weights };
  }

  /**
   * Calculate preference score for assigning a nurse to a shift
   * Higher score = better match
   * Range: 0-100
   */
  calculatePreferenceScore(
    nurse: INurse,
    date: string,
    shiftPatternId: string,
    preference?: INursePreference
  ): number {
    if (!preference) {
      return 50; // Neutral score if no preference
    }

    let score = 0;
    const maxScore = 100;

    // Check availability (highest weight)
    if (preference.unavailable_dates.includes(date)) {
      return 0; // Cannot assign if unavailable
    }
    score += this.weights.availability * maxScore;

    // Check preferred shift
    if (preference.preferred_shift_ids.includes(shiftPatternId)) {
      score += this.weights.preferredShift * maxScore;
    }

    // Check preferred day off
    const dayOfWeek = getDayOfWeek(date);
    if (!preference.preferred_days_off.includes(dayOfWeek)) {
      score += this.weights.preferredDayOff * maxScore;
    }

    return score;
  }

  /**
   * Calculate fairness score based on shift distribution
   * Higher score = more fair distribution
   * Range: 0-100
   */
  calculateFairnessScore(
    schedules: ISchedule[],
    nurses: INurse[],
    shiftPatterns: IShiftPattern[]
  ): number {
    const shiftCounts: { [nurseId: string]: number } = {};
    const hourCounts: { [nurseId: string]: number } = {};

    // Initialize counts
    nurses.forEach(nurse => {
      shiftCounts[nurse.id] = 0;
      hourCounts[nurse.id] = 0;
    });

    // Count shifts and hours per nurse
    schedules.forEach(schedule => {
      shiftCounts[schedule.nurse_id] = (shiftCounts[schedule.nurse_id] || 0) + 1;

      const shift = shiftPatterns.find(sp => sp.id === schedule.shift_pattern_id);
      if (shift) {
        hourCounts[schedule.nurse_id] = (hourCounts[schedule.nurse_id] || 0) + shift.duration_hours;
      }
    });

    // Calculate standard deviation for shifts
    const shiftValues = Object.values(shiftCounts);
    const avgShifts = shiftValues.reduce((a, b) => a + b, 0) / shiftValues.length;
    const shiftVariance = shiftValues.reduce((sum, val) => sum + Math.pow(val - avgShifts, 2), 0) / shiftValues.length;
    const shiftStdDev = Math.sqrt(shiftVariance);

    // Calculate standard deviation for hours
    const hourValues = Object.values(hourCounts);
    const avgHours = hourValues.reduce((a, b) => a + b, 0) / hourValues.length;
    const hourVariance = hourValues.reduce((sum, val) => sum + Math.pow(val - avgHours, 2), 0) / hourValues.length;
    const hourStdDev = Math.sqrt(hourVariance);

    // Normalize standard deviations to 0-100 scale (lower std dev = higher score)
    // Assuming max acceptable std dev is 3 shifts and 20 hours
    const shiftScore = Math.max(0, 100 - (shiftStdDev / 3) * 100);
    const hourScore = Math.max(0, 100 - (hourStdDev / 20) * 100);

    // Average of both scores
    return (shiftScore + hourScore) / 2;
  }

  /**
   * Calculate workload balance score for a specific nurse
   * Range: 0-100
   */
  calculateNurseWorkloadScore(
    nurseSchedules: ISchedule[],
    nurse: INurse,
    shiftPatterns: IShiftPattern[]
  ): number {
    const totalHours = nurseSchedules.reduce((sum, schedule) => {
      const shift = shiftPatterns.find(sp => sp.id === schedule.shift_pattern_id);
      return sum + (shift?.duration_hours || 0);
    }, 0);

    // Ideal range: 70-90% of max hours
    const idealMin = nurse.max_hours_per_month * 0.7;
    const idealMax = nurse.max_hours_per_month * 0.9;

    if (totalHours < idealMin) {
      // Under-utilized
      return (totalHours / idealMin) * 50;
    } else if (totalHours > idealMax) {
      // Over-worked
      const overwork = totalHours - idealMax;
      const maxOverwork = nurse.max_hours_per_month - idealMax;
      return Math.max(0, 100 - (overwork / maxOverwork) * 50);
    } else {
      // In ideal range
      return 100;
    }
  }

  /**
   * Calculate coverage score for a unit
   * Range: 0-100
   */
  calculateCoverageScore(
    schedules: ISchedule[],
    requiredNurses: number
  ): number {
    if (schedules.length === 0) return 0;
    if (schedules.length >= requiredNurses) return 100;

    return (schedules.length / requiredNurses) * 100;
  }

  /**
   * Calculate overall schedule quality score
   * Range: 0-100
   */
  calculateOverallScore(
    schedules: ISchedule[],
    nurses: INurse[],
    shiftPatterns: IShiftPattern[],
    preferences: INursePreference[]
  ): {
    overallScore: number;
    fairnessScore: number;
    preferenceScore: number;
    workloadScore: number;
  } {
    // Calculate fairness score
    const fairnessScore = this.calculateFairnessScore(schedules, nurses, shiftPatterns);

    // Calculate average preference score
    let totalPreferenceScore = 0;
    schedules.forEach(schedule => {
      const nurse = nurses.find(n => n.id === schedule.nurse_id);
      const preference = preferences.find(p => p.nurse_id === schedule.nurse_id);
      if (nurse) {
        totalPreferenceScore += this.calculatePreferenceScore(
          nurse,
          schedule.date,
          schedule.shift_pattern_id,
          preference
        );
      }
    });
    const preferenceScore = schedules.length > 0 ? totalPreferenceScore / schedules.length : 0;

    // Calculate average workload score
    let totalWorkloadScore = 0;
    nurses.forEach(nurse => {
      const nurseSchedules = schedules.filter(s => s.nurse_id === nurse.id);
      totalWorkloadScore += this.calculateNurseWorkloadScore(nurseSchedules, nurse, shiftPatterns);
    });
    const workloadScore = nurses.length > 0 ? totalWorkloadScore / nurses.length : 0;

    // Overall score (weighted average)
    const overallScore = (
      fairnessScore * 0.4 +
      preferenceScore * 0.35 +
      workloadScore * 0.25
    );

    return {
      overallScore,
      fairnessScore,
      preferenceScore,
      workloadScore
    };
  }
}
