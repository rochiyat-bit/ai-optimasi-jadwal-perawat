import { INurse, IUnit, IShiftPattern, INursePreference, ISchedule } from '@/lib/types';
import { getDatesBetween, getDayOfWeek } from '@/lib/utils/dateHelpers';
import { ConstraintChecker, ScheduleConstraints } from './constraintChecker';
import { ScoreCalculator, PreferenceWeights } from './scoreCalculator';
import { v4 as uuidv4 } from 'uuid';

export interface OptimizationResult {
  schedules: Partial<ISchedule>[];
  score: number;
  violations: any[];
  stats: {
    totalShifts: number;
    coveragePercentage: number;
    fairnessScore: number;
    preferenceScore: number;
  };
}

export interface OptimizationOptions {
  constraints?: Partial<ScheduleConstraints>;
  preferenceWeights?: Partial<PreferenceWeights>;
  maxIterations?: number;
}

export class ScheduleOptimizer {
  private constraintChecker: ConstraintChecker;
  private scoreCalculator: ScoreCalculator;
  private maxIterations: number;

  constructor(options?: OptimizationOptions) {
    this.constraintChecker = new ConstraintChecker(options?.constraints);
    this.scoreCalculator = new ScoreCalculator(options?.preferenceWeights);
    this.maxIterations = options?.maxIterations || 100;
  }

  /**
   * Generate optimized schedule for a unit within a date range
   */
  async generateSchedule(
    unit: IUnit,
    startDate: string,
    endDate: string,
    nurses: INurse[],
    shiftPatterns: IShiftPattern[],
    preferences: INursePreference[],
    existingSchedules?: ISchedule[]
  ): Promise<OptimizationResult> {
    const dates = getDatesBetween(startDate, endDate);
    let bestSchedules: Partial<ISchedule>[] = [];
    let bestScore = 0;

    // Filter active nurses only
    const activeNurses = nurses.filter(n => n.is_active);

    // Try multiple iterations to find best solution
    for (let iteration = 0; iteration < this.maxIterations; iteration++) {
      const schedules = await this.generateSingleAttempt(
        unit,
        dates,
        activeNurses,
        shiftPatterns,
        preferences,
        existingSchedules || []
      );

      // Calculate score
      const scoreResult = this.scoreCalculator.calculateOverallScore(
        schedules as ISchedule[],
        activeNurses,
        shiftPatterns,
        preferences
      );

      if (scoreResult.overallScore > bestScore) {
        bestScore = scoreResult.overallScore;
        bestSchedules = schedules;
      }

      // If we found a near-perfect solution, stop early
      if (scoreResult.overallScore > 95) {
        break;
      }
    }

    // Validate final schedules
    const violations = this.constraintChecker.validateSchedules(
      bestSchedules as ISchedule[],
      activeNurses,
      [unit],
      shiftPatterns,
      preferences
    );

    // Calculate statistics
    const totalRequiredShifts = dates.length * shiftPatterns.length * unit.min_nurses_per_shift;
    const coveragePercentage = (bestSchedules.length / totalRequiredShifts) * 100;
    const finalScore = this.scoreCalculator.calculateOverallScore(
      bestSchedules as ISchedule[],
      activeNurses,
      shiftPatterns,
      preferences
    );

    return {
      schedules: bestSchedules,
      score: bestScore,
      violations,
      stats: {
        totalShifts: bestSchedules.length,
        coveragePercentage,
        fairnessScore: finalScore.fairnessScore,
        preferenceScore: finalScore.preferenceScore
      }
    };
  }

  /**
   * Generate a single attempt at creating a schedule
   */
  private async generateSingleAttempt(
    unit: IUnit,
    dates: string[],
    nurses: INurse[],
    shiftPatterns: IShiftPattern[],
    preferences: INursePreference[],
    existingSchedules: ISchedule[]
  ): Promise<Partial<ISchedule>[]> {
    const schedules: Partial<ISchedule>[] = [];
    const nurseWorkload: { [nurseId: string]: number } = {};

    // Initialize workload tracking
    nurses.forEach(nurse => {
      nurseWorkload[nurse.id] = 0;
    });

    // Process each date and shift
    for (const date of dates) {
      for (const shiftPattern of shiftPatterns) {
        const assignedNurses = this.assignNursesToShift(
          unit,
          date,
          shiftPattern,
          nurses,
          preferences,
          nurseWorkload,
          schedules,
          existingSchedules
        );

        schedules.push(...assignedNurses);
      }
    }

    return schedules;
  }

  /**
   * Assign nurses to a specific shift
   */
  private assignNursesToShift(
    unit: IUnit,
    date: string,
    shiftPattern: IShiftPattern,
    nurses: INurse[],
    preferences: INursePreference[],
    nurseWorkload: { [nurseId: string]: number },
    existingSchedules: Partial<ISchedule>[],
    historicalSchedules: ISchedule[]
  ): Partial<ISchedule>[] {
    const assignments: Partial<ISchedule>[] = [];

    // Get candidates for this shift
    const candidates = this.getCandidatesForShift(
      nurses,
      date,
      shiftPattern,
      preferences,
      existingSchedules,
      historicalSchedules
    );

    if (candidates.length === 0) {
      return assignments;
    }

    // Separate senior and junior nurses
    const seniorCandidates = candidates.filter(c =>
      c.nurse.level === 'senior' || c.nurse.level === 'head'
    );
    const juniorCandidates = candidates.filter(c =>
      c.nurse.level === 'junior'
    );

    // Assign senior nurses first (at least min_senior_nurses)
    const selectedSeniors = this.selectBestCandidates(
      seniorCandidates,
      unit.min_senior_nurses,
      nurseWorkload
    );

    // Assign remaining spots
    const remainingSpots = unit.min_nurses_per_shift - selectedSeniors.length;
    const remainingCandidates = [
      ...seniorCandidates.filter(c => !selectedSeniors.find(s => s.nurse.id === c.nurse.id)),
      ...juniorCandidates
    ];

    const selectedRemaining = this.selectBestCandidates(
      remainingCandidates,
      remainingSpots,
      nurseWorkload
    );

    const allSelected = [...selectedSeniors, ...selectedRemaining];

    // Create schedule entries
    for (const candidate of allSelected) {
      assignments.push({
        id: uuidv4(),
        unit_id: unit.id,
        nurse_id: candidate.nurse.id,
        shift_pattern_id: shiftPattern.id,
        date,
        status: 'scheduled',
        is_manually_adjusted: false
      });

      // Update workload
      nurseWorkload[candidate.nurse.id] += shiftPattern.duration_hours;
    }

    return assignments;
  }

  /**
   * Get candidates for a specific shift
   */
  private getCandidatesForShift(
    nurses: INurse[],
    date: string,
    shiftPattern: IShiftPattern,
    preferences: INursePreference[],
    existingSchedules: Partial<ISchedule>[],
    historicalSchedules: ISchedule[]
  ): Array<{ nurse: INurse; score: number }> {
    const candidates: Array<{ nurse: INurse; score: number }> = [];

    for (const nurse of nurses) {
      // Check if nurse is already scheduled for this date
      const alreadyScheduled = existingSchedules.some(
        s => s.nurse_id === nurse.id && s.date === date
      );
      if (alreadyScheduled) continue;

      // Get nurse preference
      const preference = preferences.find(p => p.nurse_id === nurse.id);

      // Check availability
      if (!this.constraintChecker.checkNurseAvailability(preference, date)) {
        continue;
      }

      // Calculate preference score
      const score = this.scoreCalculator.calculatePreferenceScore(
        nurse,
        date,
        shiftPattern.id,
        preference
      );

      candidates.push({ nurse, score });
    }

    return candidates;
  }

  /**
   * Select best candidates based on score and workload balance
   */
  private selectBestCandidates(
    candidates: Array<{ nurse: INurse; score: number }>,
    count: number,
    nurseWorkload: { [nurseId: string]: number }
  ): Array<{ nurse: INurse; score: number }> {
    if (candidates.length <= count) {
      return candidates;
    }

    // Sort by combined score (preference + workload balance)
    const sorted = candidates.sort((a, b) => {
      // Preference score (60% weight)
      const preferenceScore = b.score - a.score;

      // Workload balance (40% weight) - prefer nurses with less workload
      const workloadScore = (nurseWorkload[a.nurse.id] || 0) - (nurseWorkload[b.nurse.id] || 0);

      return preferenceScore * 0.6 + workloadScore * 0.4;
    });

    return sorted.slice(0, count);
  }

  /**
   * Optimize existing schedule by swapping assignments
   */
  async optimizeExisting(
    schedules: ISchedule[],
    nurses: INurse[],
    units: IUnit[],
    shiftPatterns: IShiftPattern[],
    preferences: INursePreference[]
  ): Promise<OptimizationResult> {
    let currentSchedules = [...schedules];
    let currentScore = this.scoreCalculator.calculateOverallScore(
      currentSchedules,
      nurses,
      shiftPatterns,
      preferences
    ).overallScore;

    // Try swaps to improve score
    for (let i = 0; i < 50; i++) {
      // Try random swap
      const newSchedules = this.tryRandomSwap(currentSchedules, nurses, preferences);

      if (!newSchedules) continue;

      const newScore = this.scoreCalculator.calculateOverallScore(
        newSchedules,
        nurses,
        shiftPatterns,
        preferences
      ).overallScore;

      if (newScore > currentScore) {
        currentSchedules = newSchedules;
        currentScore = newScore;
      }
    }

    const violations = this.constraintChecker.validateSchedules(
      currentSchedules,
      nurses,
      units,
      shiftPatterns,
      preferences
    );

    const finalScore = this.scoreCalculator.calculateOverallScore(
      currentSchedules,
      nurses,
      shiftPatterns,
      preferences
    );

    return {
      schedules: currentSchedules,
      score: currentScore,
      violations,
      stats: {
        totalShifts: currentSchedules.length,
        coveragePercentage: 100,
        fairnessScore: finalScore.fairnessScore,
        preferenceScore: finalScore.preferenceScore
      }
    };
  }

  /**
   * Try swapping two random assignments
   */
  private tryRandomSwap(
    schedules: ISchedule[],
    nurses: INurse[],
    preferences: INursePreference[]
  ): ISchedule[] | null {
    if (schedules.length < 2) return null;

    const newSchedules = [...schedules];
    const idx1 = Math.floor(Math.random() * schedules.length);
    let idx2 = Math.floor(Math.random() * schedules.length);

    // Ensure different indices
    while (idx2 === idx1 && schedules.length > 1) {
      idx2 = Math.floor(Math.random() * schedules.length);
    }

    // Swap nurse assignments
    const temp = newSchedules[idx1].nurse_id;
    newSchedules[idx1] = { ...newSchedules[idx1], nurse_id: newSchedules[idx2].nurse_id };
    newSchedules[idx2] = { ...newSchedules[idx2], nurse_id: temp };

    return newSchedules;
  }
}
