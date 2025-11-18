import { NextRequest, NextResponse } from 'next/server';
import { Nurse } from '@/lib/db/models';
import { nurseSchema } from '@/lib/utils/validators';
import { ApiResponse } from '@/lib/types';

// GET /api/nurses/[id] - Get single nurse
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const nurse = await Nurse.findByPk(params.id);

    if (!nurse) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Nurse not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse<typeof nurse> = {
      success: true,
      data: nurse
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching nurse:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to fetch nurse'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// PUT /api/nurses/[id] - Update nurse
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const nurse = await Nurse.findByPk(params.id);

    if (!nurse) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Nurse not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const body = await request.json();
    const validatedData = nurseSchema.parse(body);

    await nurse.update(validatedData as any);

    const response: ApiResponse<typeof nurse> = {
      success: true,
      data: nurse,
      message: 'Nurse updated successfully'
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error updating nurse:', error);

    if (error.name === 'ZodError') {
      const response: ApiResponse<null> = {
        success: false,
        error: error.errors[0].message
      };
      return NextResponse.json(response, { status: 400 });
    }

    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to update nurse'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// DELETE /api/nurses/[id] - Delete nurse
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const nurse = await Nurse.findByPk(params.id);

    if (!nurse) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Nurse not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Soft delete - set is_active to false
    await nurse.update({ is_active: false });

    const response: ApiResponse<null> = {
      success: true,
      message: 'Nurse deactivated successfully'
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error deleting nurse:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to delete nurse'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
