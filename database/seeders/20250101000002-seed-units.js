'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const units = [
      {
        id: uuidv4(),
        name: 'ICU (Intensive Care Unit)',
        unit_type: 'Critical Care',
        min_nurses_per_shift: 4,
        min_senior_nurses: 2,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Emergency Room',
        unit_type: 'Emergency',
        min_nurses_per_shift: 5,
        min_senior_nurses: 1,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Pediatric Ward',
        unit_type: 'General Ward',
        min_nurses_per_shift: 3,
        min_senior_nurses: 1,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Maternity Ward',
        unit_type: 'Specialty',
        min_nurses_per_shift: 3,
        min_senior_nurses: 1,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    await queryInterface.bulkInsert('Units', units, {});
    console.log(`✅ Seeded ${units.length} units`);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Units', null, {});
  }
};
