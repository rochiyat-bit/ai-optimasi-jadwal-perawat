import { NextRequest, NextResponse } from 'next/server';
import { Schedule, Nurse, Unit, ShiftPattern } from '@/lib/db/models';
import { ApiResponse } from '@/lib/types';
import { Op } from 'sequelize';

// GET /api/schedules - Get schedules with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const unitId = searchParams.get('unit_id');
    const nurseId = searchParams.get('nurse_id');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    const status = searchParams.get('status');

    const where: any = {};

    if (unitId) where.unit_id = unitId;
    if (nurseId) where.nurse_id = nurseId;
    if (status) where.status = status;

    if (startDate && endDate) {
      where.date = {
        [Op.between]: [startDate, endDate]
      };
    } else if (startDate) {
      where.date = {
        [Op.gte]: startDate
      };
    } else if (endDate) {
      where.date = {
        [Op.lte]: endDate
      };
    }

    const schedules = await Schedule.findAll({
      where,
      include: [
        {
          model: Nurse,
          as: 'nurse',
          attributes: ['id', 'name', 'email', 'level']
        },
        {
          model: Unit,
          as: 'unit',
          attributes: ['id', 'name', 'unit_type']
        },
        {
          model: ShiftPattern,
          as: 'shiftPattern',
          attributes: ['id', 'name', 'start_time', 'end_time', 'duration_hours', 'color_code']
        }
      ],
      order: [['date', 'ASC'], ['createdAt', 'ASC']]
    });

    const response: ApiResponse<typeof schedules> = {
      success: true,
      data: schedules
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching schedules:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to fetch schedules'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// POST /api/schedules - Create new schedule
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const schedule = await Schedule.create(body);

    const response: ApiResponse<typeof schedule> = {
      success: true,
      data: schedule,
      message: 'Schedule created successfully'
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error: any) {
    console.error('Error creating schedule:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to create schedule'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// DELETE /api/schedules - Bulk delete schedules
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const unitId = searchParams.get('unit_id');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');

    if (!unitId || !startDate || !endDate) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'unit_id, start_date, and end_date are required'
      };
      return NextResponse.json(response, { status: 400 });
    }

    const deletedCount = await Schedule.destroy({
      where: {
        unit_id: unitId,
        date: {
          [Op.between]: [startDate, endDate]
        }
      }
    });

    const response: ApiResponse<{ deletedCount: number }> = {
      success: true,
      data: { deletedCount },
      message: `${deletedCount} schedules deleted successfully`
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error deleting schedules:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to delete schedules'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
