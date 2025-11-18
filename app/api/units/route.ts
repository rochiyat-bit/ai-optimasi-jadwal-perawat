import { NextRequest, NextResponse } from 'next/server';
import { Unit } from '@/lib/db/models';
import { unitSchema } from '@/lib/utils/validators';
import { ApiResponse } from '@/lib/types';

// GET /api/units - Get all units
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const isActive = searchParams.get('is_active');

    const where: any = {};
    if (isActive !== null) {
      where.is_active = isActive === 'true';
    }

    const units = await Unit.findAll({
      where,
      order: [['name', 'ASC']]
    });

    const response: ApiResponse<typeof units> = {
      success: true,
      data: units
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching units:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to fetch units'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// POST /api/units - Create new unit
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = unitSchema.parse(body);

    const unit = await Unit.create(validatedData as any);

    const response: ApiResponse<typeof unit> = {
      success: true,
      data: unit,
      message: 'Unit created successfully'
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error: any) {
    console.error('Error creating unit:', error);

    if (error.name === 'ZodError') {
      const response: ApiResponse<null> = {
        success: false,
        error: error.errors[0].message
      };
      return NextResponse.json(response, { status: 400 });
    }

    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to create unit'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
