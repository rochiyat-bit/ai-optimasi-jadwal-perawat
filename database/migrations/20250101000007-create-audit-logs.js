'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AuditLogs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      action: {
        type: Sequelize.STRING(50),
        allowNull: false,
        comment: 'CREATE, UPDATE, DELETE, GENERATE_SCHEDULE'
      },
      entity_type: {
        type: Sequelize.STRING(50),
        allowNull: false,
        comment: 'Schedule, Nurse, Unit, etc'
      },
      entity_id: {
        type: Sequelize.UUID,
        allowNull: false
      },
      old_value: {
        type: Sequelize.JSON,
        allowNull: true
      },
      new_value: {
        type: Sequelize.JSON,
        allowNull: true
      },
      changed_by: {
        type: Sequelize.STRING(100),
        allowNull: true,
        comment: 'User identifier (email or ID)'
      },
      ip_address: {
        type: Sequelize.STRING(45),
        allowNull: true,
        comment: 'IPv4 or IPv6 address'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });

    // Add indexes for efficient querying
    await queryInterface.addIndex('AuditLogs', ['entity_type', 'entity_id'], {
      name: 'audit_logs_entity_idx'
    });

    await queryInterface.addIndex('AuditLogs', ['createdAt'], {
      name: 'audit_logs_created_idx'
    });

    await queryInterface.addIndex('AuditLogs', ['action'], {
      name: 'audit_logs_action_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('AuditLogs');
  }
};
