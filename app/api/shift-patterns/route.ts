import { NextRequest, NextResponse } from 'next/server';
import { ShiftPattern } from '@/lib/db/models';
import { shiftPatternSchema } from '@/lib/utils/validators';
import { ApiResponse } from '@/lib/types';

// GET /api/shift-patterns - Get all shift patterns
export async function GET(request: NextRequest) {
  try {
    const shiftPatterns = await ShiftPattern.findAll({
      order: [['start_time', 'ASC']]
    });

    const response: ApiResponse<typeof shiftPatterns> = {
      success: true,
      data: shiftPatterns
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching shift patterns:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to fetch shift patterns'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// POST /api/shift-patterns - Create new shift pattern
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = shiftPatternSchema.parse(body);

    const shiftPattern = await ShiftPattern.create(validatedData as any);

    const response: ApiResponse<typeof shiftPattern> = {
      success: true,
      data: shiftPattern,
      message: 'Shift pattern created successfully'
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error: any) {
    console.error('Error creating shift pattern:', error);

    if (error.name === 'ZodError') {
      const response: ApiResponse<null> = {
        success: false,
        error: error.errors[0].message
      };
      return NextResponse.json(response, { status: 400 });
    }

    const response: ApiResponse<null> = {
      success: false,
      error: error.message || 'Failed to create shift pattern'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
