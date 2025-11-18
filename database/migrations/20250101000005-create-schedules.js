'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Schedules', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      unit_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'Units',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      nurse_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'Nurses',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      shift_pattern_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'ShiftPatterns',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('scheduled', 'confirmed', 'completed', 'cancelled'),
        allowNull: false,
        defaultValue: 'scheduled'
      },
      is_manually_adjusted: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });

    // Add composite indexes
    await queryInterface.addIndex('Schedules', ['date', 'unit_id'], {
      name: 'schedules_date_unit_idx'
    });

    await queryInterface.addIndex('Schedules', ['nurse_id', 'date'], {
      name: 'schedules_nurse_date_idx'
    });

    await queryInterface.addIndex('Schedules', ['status'], {
      name: 'schedules_status_idx'
    });

    // Add unique constraint to prevent double booking
    await queryInterface.addConstraint('Schedules', {
      fields: ['nurse_id', 'date', 'shift_pattern_id'],
      type: 'unique',
      name: 'unique_nurse_date_shift'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Schedules');
  }
};
