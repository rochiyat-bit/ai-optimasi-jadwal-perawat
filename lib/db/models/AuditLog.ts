import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize';
import { IAuditLog, AuditAction } from '@/lib/types';

interface AuditLogCreationAttributes extends Optional<IAuditLog, 'id' | 'old_value' | 'new_value' | 'changed_by' | 'ip_address' | 'createdAt'> {}

class AuditLog extends Model<IAuditLog, AuditLogCreationAttributes> implements IAuditLog {
  declare id: string;
  declare action: AuditAction;
  declare entity_type: string;
  declare entity_id: string;
  declare old_value?: any;
  declare new_value?: any;
  declare changed_by?: string;
  declare ip_address?: string;
  declare readonly createdAt: Date;
}

AuditLog.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    action: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        isIn: {
          args: [['CREATE', 'UPDATE', 'DELETE', 'GENERATE_SCHEDULE']],
          msg: 'Action must be CREATE, UPDATE, DELETE, or GENERATE_SCHEDULE'
        }
      }
    },
    entity_type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Entity type is required' }
      }
    },
    entity_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    old_value: {
      type: DataTypes.JSON,
      allowNull: true,
      get() {
        const value = this.getDataValue('old_value');
        if (typeof value === 'string') {
          try {
            return JSON.parse(value);
          } catch {
            return null;
          }
        }
        return value;
      }
    },
    new_value: {
      type: DataTypes.JSON,
      allowNull: true,
      get() {
        const value = this.getDataValue('new_value');
        if (typeof value === 'string') {
          try {
            return JSON.parse(value);
          } catch {
            return null;
          }
        }
        return value;
      }
    },
    changed_by: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    ip_address: {
      type: DataTypes.STRING(45),
      allowNull: true,
      validate: {
        isIP: { msg: 'Invalid IP address format' }
      }
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'AuditLogs',
    timestamps: false,
    indexes: [
      { fields: ['entity_type', 'entity_id'] },
      { fields: ['createdAt'] },
      { fields: ['action'] }
    ]
  }
);

export default AuditLog;
