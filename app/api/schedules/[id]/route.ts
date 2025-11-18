import { NextRequest, NextResponse } from 'next/server';
import { Schedule } from '@/lib/db/models';
import { ApiResponse } from '@/lib/types';

// GET /api/schedules/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const schedule = await Schedule.findByPk(params.id);

    if (!schedule) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Schedule not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse<typeof schedule> = {
      success: true,
      data: schedule
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching schedule:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to fetch schedule'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// PUT /api/schedules/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const schedule = await Schedule.findByPk(params.id);

    if (!schedule) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Schedule not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const body = await request.json();
    await schedule.update({
      ...body,
      is_manually_adjusted: true
    });

    const response: ApiResponse<typeof schedule> = {
      success: true,
      data: schedule,
      message: 'Schedule updated successfully'
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error updating schedule:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to update schedule'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// DELETE /api/schedules/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const schedule = await Schedule.findByPk(params.id);

    if (!schedule) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Schedule not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    await schedule.destroy();

    const response: ApiResponse<null> = {
      success: true,
      message: 'Schedule deleted successfully'
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error deleting schedule:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to delete schedule'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
