import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize';
import { ISchedule, ScheduleStatus } from '@/lib/types';

interface ScheduleCreationAttributes extends Optional<ISchedule, 'id' | 'notes' | 'createdAt' | 'updatedAt'> {}

class Schedule extends Model<ISchedule, ScheduleCreationAttributes> implements ISchedule {
  declare id: string;
  declare unit_id: string;
  declare nurse_id: string;
  declare shift_pattern_id: string;
  declare date: string;
  declare status: ScheduleStatus;
  declare is_manually_adjusted: boolean;
  declare notes?: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Schedule.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    unit_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Units',
        key: 'id'
      }
    },
    nurse_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Nurses',
        key: 'id'
      }
    },
    shift_pattern_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'ShiftPatterns',
        key: 'id'
      }
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Date is required' },
        isDate: { msg: 'Invalid date format' }
      }
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'confirmed', 'completed', 'cancelled'),
      allowNull: false,
      defaultValue: 'scheduled',
      validate: {
        isIn: {
          args: [['scheduled', 'confirmed', 'completed', 'cancelled']],
          msg: 'Status must be scheduled, confirmed, completed, or cancelled'
        }
      }
    },
    is_manually_adjusted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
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
    tableName: 'Schedules',
    timestamps: true,
    indexes: [
      { fields: ['date', 'unit_id'] },
      { fields: ['nurse_id', 'date'] },
      { fields: ['status'] },
      { fields: ['unit_id', 'date', 'status'] },
      { fields: ['shift_pattern_id', 'date'] }
    ]
  }
);

export default Schedule;
