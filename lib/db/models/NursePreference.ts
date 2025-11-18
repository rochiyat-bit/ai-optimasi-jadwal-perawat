import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize';
import { INursePreference } from '@/lib/types';

interface NursePreferenceCreationAttributes extends Optional<INursePreference, 'id' | 'notes' | 'createdAt' | 'updatedAt'> {}

class NursePreference extends Model<INursePreference, NursePreferenceCreationAttributes> implements INursePreference {
  declare id: string;
  declare nurse_id: string;
  declare preferred_shift_ids: string[];
  declare unavailable_dates: string[];
  declare preferred_days_off: number[];
  declare notes?: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

NursePreference.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    nurse_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Nurses',
        key: 'id'
      }
    },
    preferred_shift_ids: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      get() {
        const value = this.getDataValue('preferred_shift_ids');
        if (typeof value === 'string') {
          try {
            return JSON.parse(value);
          } catch {
            return [];
          }
        }
        return Array.isArray(value) ? value : [];
      },
      set(value: string[]) {
        this.setDataValue('preferred_shift_ids', value as any);
      }
    },
    unavailable_dates: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      get() {
        const value = this.getDataValue('unavailable_dates');
        if (typeof value === 'string') {
          try {
            return JSON.parse(value);
          } catch {
            return [];
          }
        }
        return Array.isArray(value) ? value : [];
      },
      set(value: string[]) {
        this.setDataValue('unavailable_dates', value as any);
      }
    },
    preferred_days_off: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      get() {
        const value = this.getDataValue('preferred_days_off');
        if (typeof value === 'string') {
          try {
            return JSON.parse(value);
          } catch {
            return [];
          }
        }
        return Array.isArray(value) ? value : [];
      },
      set(value: number[]) {
        this.setDataValue('preferred_days_off', value as any);
      },
      validate: {
        isValidDaysArray(value: number[]) {
          if (!Array.isArray(value)) return;
          for (const day of value) {
            if (typeof day !== 'number' || day < 0 || day > 6) {
              throw new Error('Preferred days off must be integers between 0-6 (Sunday-Saturday)');
            }
          }
        }
      }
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
    tableName: 'NursePreferences',
    timestamps: true,
    indexes: [
      { fields: ['nurse_id'] }
    ]
  }
);

export default NursePreference;
