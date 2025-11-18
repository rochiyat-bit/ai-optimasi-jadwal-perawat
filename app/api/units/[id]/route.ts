import { NextRequest, NextResponse } from 'next/server';
import { Unit } from '@/lib/db/models';
import { unitSchema } from '@/lib/utils/validators';
import { ApiResponse } from '@/lib/types';

// GET /api/units/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const unit = await Unit.findByPk(params.id);

    if (!unit) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Unit not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse<typeof unit> = {
      success: true,
      data: unit
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching unit:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to fetch unit'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// PUT /api/units/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const unit = await Unit.findByPk(params.id);

    if (!unit) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Unit not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const body = await request.json();
    const validatedData = unitSchema.parse(body);

    await unit.update(validatedData as any);

    const response: ApiResponse<typeof unit> = {
      success: true,
      data: unit,
      message: 'Unit updated successfully'
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error updating unit:', error);

    if (error.name === 'ZodError') {
      const response: ApiResponse<null> = {
        success: false,
        error: error.errors[0].message
      };
      return NextResponse.json(response, { status: 400 });
    }

    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to update unit'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// DELETE /api/units/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const unit = await Unit.findByPk(params.id);

    if (!unit) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Unit not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    await unit.update({ is_active: false });

    const response: ApiResponse<null> = {
      success: true,
      message: 'Unit deactivated successfully'
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error deleting unit:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to delete unit'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
