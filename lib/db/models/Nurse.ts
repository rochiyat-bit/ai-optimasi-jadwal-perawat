import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize';
import { INurse, NurseLevel } from '@/lib/types';

interface NurseCreationAttributes extends Optional<INurse, 'id' | 'phone' | 'createdAt' | 'updatedAt'> {}

class Nurse extends Model<INurse, NurseCreationAttributes> implements INurse {
  declare id: string;
  declare name: string;
  declare email: string;
  declare phone?: string;
  declare level: NurseLevel;
  declare max_hours_per_month: number;
  declare is_active: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Nurse.init(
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
        notEmpty: { msg: 'Name is required' },
        len: {
          args: [2, 100],
          msg: 'Name must be between 2 and 100 characters'
        }
      }
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: { msg: 'Must be a valid email address' },
        notEmpty: { msg: 'Email is required' }
      }
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      validate: {
        is: {
          args: /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
          msg: 'Invalid phone number format'
        }
      }
    },
    level: {
      type: DataTypes.ENUM('junior', 'senior', 'head'),
      allowNull: false,
      defaultValue: 'junior',
      validate: {
        isIn: {
          args: [['junior', 'senior', 'head']],
          msg: 'Level must be junior, senior, or head'
        }
      }
    },
    max_hours_per_month: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 180,
      validate: {
        min: {
          args: [80],
          msg: 'Maximum hours per month must be at least 80'
        },
        max: {
          args: [240],
          msg: 'Maximum hours per month cannot exceed 240'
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
    tableName: 'Nurses',
    timestamps: true,
    indexes: [
      { fields: ['email'], unique: true },
      { fields: ['is_active'] },
      { fields: ['level', 'is_active'] }
    ]
  }
);

export default Nurse;
