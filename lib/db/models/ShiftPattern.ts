import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize';
import { IShiftPattern } from '@/lib/types';

interface ShiftPatternCreationAttributes extends Optional<IShiftPattern, 'id' | 'color_code' | 'createdAt' | 'updatedAt'> {}

class ShiftPattern extends Model<IShiftPattern, ShiftPatternCreationAttributes> implements IShiftPattern {
  declare id: string;
  declare name: string;
  declare start_time: string;
  declare end_time: string;
  declare duration_hours: number;
  declare color_code?: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

ShiftPattern.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: { msg: 'Shift name is required' },
        len: {
          args: [2, 50],
          msg: 'Shift name must be between 2 and 50 characters'
        }
      }
    },
    start_time: {
      type: DataTypes.TIME,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Start time is required' }
      }
    },
    end_time: {
      type: DataTypes.TIME,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'End time is required' }
      }
    },
    duration_hours: {
      type: DataTypes.FLOAT,
      allowNull: false,
      validate: {
        min: {
          args: [1],
          msg: 'Duration must be at least 1 hour'
        },
        max: {
          args: [24],
          msg: 'Duration cannot exceed 24 hours'
        }
      }
    },
    color_code: {
      type: DataTypes.STRING(7),
      allowNull: true,
      validate: {
        is: {
          args: /^#[0-9A-Fa-f]{6}$/,
          msg: 'Color code must be a valid hex color (e.g., #FFB347)'
        }
      }
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'ShiftPatterns',
    timestamps: true,
    indexes: [
      { fields: ['name'], unique: true }
    ]
  }
);

export default ShiftPattern;
