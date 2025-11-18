import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize';
import { IUnit } from '@/lib/types';

interface UnitCreationAttributes extends Optional<IUnit, 'id' | 'createdAt' | 'updatedAt'> {}

class Unit extends Model<IUnit, UnitCreationAttributes> implements IUnit {
  declare id: string;
  declare name: string;
  declare unit_type: string;
  declare min_nurses_per_shift: number;
  declare min_senior_nurses: number;
  declare is_active: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Unit.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Unit name is required' },
        len: {
          args: [2, 100],
          msg: 'Unit name must be between 2 and 100 characters'
        }
      }
    },
    unit_type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Unit type is required' }
      }
    },
    min_nurses_per_shift: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 2,
      validate: {
        min: {
          args: [1],
          msg: 'Minimum nurses per shift must be at least 1'
        },
        max: {
          args: [20],
          msg: 'Minimum nurses per shift cannot exceed 20'
        }
      }
    },
    min_senior_nurses: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: {
          args: [0],
          msg: 'Minimum senior nurses cannot be negative'
        },
        isLessThanOrEqualToMinNurses(value: number) {
          if (value > this.min_nurses_per_shift) {
            throw new Error('Minimum senior nurses cannot exceed minimum nurses per shift');
          }
        }
      }
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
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
    tableName: 'Units',
    timestamps: true,
    indexes: [
      { fields: ['is_active'] },
      { fields: ['unit_type', 'is_active'] }
    ]
  }
);

export default Unit;
