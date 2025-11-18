import { NextRequest, NextResponse } from 'next/server';
import { Schedule, Nurse, Unit, ShiftPattern, NursePreference } from '@/lib/db/models';
import { ApiResponse } from '@/lib/types';
import { ScheduleOptimizer } from '@/lib/algorithms/scheduleOptimizer';
import { scheduleGenerationSchema } from '@/lib/utils/validators';
import { Op } from 'sequelize';

// POST /api/schedules/generate - Generate optimized schedule
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validatedData = scheduleGenerationSchema.parse(body);
    const { unit_id, start_date, end_date, constraints } = validatedData;

    // Fetch required data
    const unit = await Unit.findByPk(unit_id);
    if (!unit) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Unit not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const nurses = await Nurse.findAll({
      where: { is_active: true }
    });

    const shiftPatterns = await ShiftPattern.findAll();

    const preferences = await NursePreference.findAll();

    // Get existing schedules for context
    const existingSchedules = await Schedule.findAll({
      where: {
        unit_id,
        date: {
          [Op.lt]: start_date
        }
      },
      order: [['date', 'DESC']],
      limit: 100
    });

    // Initialize optimizer
    const optimizer = new ScheduleOptimizer({
      constraints: constraints as any,
      preferenceWeights: constraints?.preferenceWeight
    });

    // Generate schedule
    const result = await optimizer.generateSchedule(
      unit.toJSON(),
      start_date,
      end_date,
      nurses.map(n => n.toJSON()),
      shiftPatterns.map(sp => sp.toJSON()),
      preferences.map(p => p.toJSON()),
      existingSchedules.map(s => s.toJSON())
    );

    // Check if there are critical violations
    const criticalViolations = result.violations.filter(v => v.severity === 'error');
    if (criticalViolations.length > 0) {
      const response: ApiResponse<typeof result> = {
        success: false,
        error: `Schedule generation failed: ${criticalViolations.length} critical constraint violations`,
        data: result
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Delete existing schedules in the date range (optional - based on requirements)
    await Schedule.destroy({
      where: {
        unit_id,
        date: {
          [Op.between]: [start_date, end_date]
        }
      }
    });

    // Save generated schedules
    const savedSchedules = await Schedule.bulkCreate(result.schedules as any);

    const response: ApiResponse<{
      schedules: typeof savedSchedules;
      stats: typeof result.stats;
      violations: typeof result.violations;
      score: number;
    }> = {
      success: true,
      data: {
        schedules: savedSchedules,
        stats: result.stats,
        violations: result.violations,
        score: result.score
      },
      message: `Successfully generated ${savedSchedules.length} shifts with score ${result.score.toFixed(2)}`
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error: any) {
    console.error('Error generating schedule:', error);

    if (error.name === 'ZodError') {
      const response: ApiResponse<null> = {
        success: false,
        error: error.errors[0].message
      };
      return NextResponse.json(response, { status: 400 });
    }

    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to generate schedule'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
