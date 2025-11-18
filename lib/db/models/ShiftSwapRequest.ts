import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize';
import { IShiftSwapRequest, SwapRequestStatus } from '@/lib/types';

interface ShiftSwapRequestCreationAttributes extends Optional<IShiftSwapRequest, 'id' | 'reason' | 'approved_by' | 'approved_at' | 'createdAt' | 'updatedAt'> {}

class ShiftSwapRequest extends Model<IShiftSwapRequest, ShiftSwapRequestCreationAttributes> implements IShiftSwapRequest {
  declare id: string;
  declare requester_schedule_id: string;
  declare target_schedule_id: string;
  declare status: SwapRequestStatus;
  declare reason?: string;
  declare approved_by?: string;
  declare approved_at?: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

ShiftSwapRequest.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    requester_schedule_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Schedules',
        key: 'id'
      }
    },
    target_schedule_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Schedules',
        key: 'id'
      },
      validate: {
        notSameAsRequester(value: string) {
          if (value === this.requester_schedule_id) {
            throw new Error('Target schedule cannot be the same as requester schedule');
          }
        }
      }
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: {
          args: [['pending', 'approved', 'rejected']],
          msg: 'Status must be pending, approved, or rejected'
        }
      }
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    approved_by: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'Nurses',
        key: 'id'
      }
    },
    approved_at: {
      type: DataTypes.DATE,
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
    tableName: 'ShiftSwapRequests',
    timestamps: true,
    indexes: [
      { fields: ['status'] },
      { fields: ['requester_schedule_id'] },
      { fields: ['target_schedule_id'] }
    ]
  }
);

export default ShiftSwapRequest;
