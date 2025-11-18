'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Additional performance indexes for common queries

    // Schedules - compound index for date range queries
    await queryInterface.addIndex('Schedules', ['unit_id', 'date', 'status'], {
      name: 'schedules_unit_date_status_idx'
    });

    // Schedules - index for shift pattern queries
    await queryInterface.addIndex('Schedules', ['shift_pattern_id', 'date'], {
      name: 'schedules_shift_date_idx'
    });

    // Nurses - index for level-based queries
    await queryInterface.addIndex('Nurses', ['level', 'is_active'], {
      name: 'nurses_level_active_idx'
    });

    // Units - index for unit type queries
    await queryInterface.addIndex('Units', ['unit_type', 'is_active'], {
      name: 'units_type_active_idx'
    });

    console.log('✅ Additional performance indexes created successfully');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeIndex('Schedules', 'schedules_unit_date_status_idx');
    await queryInterface.removeIndex('Schedules', 'schedules_shift_date_idx');
    await queryInterface.removeIndex('Nurses', 'nurses_level_active_idx');
    await queryInterface.removeIndex('Units', 'units_type_active_idx');
  }
};
