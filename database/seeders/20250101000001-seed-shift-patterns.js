'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const shiftPatterns = [
      {
        id: uuidv4(),
        name: 'Pagi',
        start_time: '07:00:00',
        end_time: '14:00:00',
        duration_hours: 7,
        color_code: '#FFB347', // Orange
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Siang',
        start_time: '14:00:00',
        end_time: '21:00:00',
        duration_hours: 7,
        color_code: '#87CEEB', // Sky Blue
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Malam',
        start_time: '21:00:00',
        end_time: '07:00:00',
        duration_hours: 10,
        color_code: '#4B0082', // Indigo
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    await queryInterface.bulkInsert('ShiftPatterns', shiftPatterns, {});
    console.log(`✅ Seeded ${shiftPatterns.length} shift patterns`);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('ShiftPatterns', null, {});
  }
};
