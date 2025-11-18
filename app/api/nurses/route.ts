import { NextRequest, NextResponse } from 'next/server';
import { Nurse } from '@/lib/db/models';
import { nurseSchema } from '@/lib/utils/validators';
import { ApiResponse } from '@/lib/types';

// GET /api/nurses - Get all nurses
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const isActive = searchParams.get('is_active');
    const level = searchParams.get('level');

    const where: any = {};
    if (isActive !== null) {
      where.is_active = isActive === 'true';
    }
    if (level) {
      where.level = level;
    }

    const nurses = await Nurse.findAll({
      where,
      order: [['name', 'ASC']]
    });

    const response: ApiResponse<typeof nurses> = {
      success: true,
      data: nurses
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching nurses:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to fetch nurses'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// POST /api/nurses - Create new nurse
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validatedData = nurseSchema.parse(body);

    // Create nurse
    const nurse = await Nurse.create(validatedData as any);

    const response: ApiResponse<typeof nurse> = {
      success: true,
      data: nurse,
      message: 'Nurse created successfully'
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error: any) {
    console.error('Error creating nurse:', error);

    if (error.name === 'ZodError') {
      const response: ApiResponse<null> = {
        success: false,
        error: error.errors[0].message
      };
      return NextResponse.json(response, { status: 400 });
    }

    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to create nurse'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
