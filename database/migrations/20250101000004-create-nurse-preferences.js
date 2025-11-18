'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('NursePreferences', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      nurse_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'Nurses',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      preferred_shift_ids: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
        comment: 'Array of shift_pattern UUIDs'
      },
      unavailable_dates: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
        comment: 'Array of date strings (YYYY-MM-DD)'
      },
      preferred_days_off: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
        comment: 'Array of integers 0-6 (Sunday-Saturday)'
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

    // Add index
    await queryInterface.addIndex('NursePreferences', ['nurse_id'], {
      name: 'nurse_preferences_nurse_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('NursePreferences');
  }
};
