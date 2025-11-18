'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Fetch required data
    const [units] = await queryInterface.sequelize.query(
      `SELECT id, name, min_nurses_per_shift, min_senior_nurses FROM "Units" WHERE is_active = true LIMIT 1;`
    );

    const [nurses] = await queryInterface.sequelize.query(
      `SELECT id, level FROM "Nurses" WHERE is_active = true;`
    );

    const [shiftPatterns] = await queryInterface.sequelize.query(
      `SELECT id, name FROM "ShiftPatterns" ORDER BY name;`
    );

    if (units.length === 0 || nurses.length === 0 || shiftPatterns.length === 0) {
      console.log('⚠️  Skipping schedule seeding - required data not found');
      return;
    }

    const unit = units[0];
    const schedules = [];

    // Generate schedule untuk 7 hari (3 hari lalu, hari ini, 3 hari ke depan)
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 3);
    const daysToGenerate = 7;

    // Categorize nurses by level
    const seniorNurses = nurses.filter(n => n.level === 'senior' || n.level === 'head');
    const juniorNurses = nurses.filter(n => n.level === 'junior');

    for (let day = 0; day < daysToGenerate; day++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + day);
      const dateStr = currentDate.toISOString().split('T')[0];

      // Determine status based on date
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const scheduleDate = new Date(currentDate);
      scheduleDate.setHours(0, 0, 0, 0);

      let status = 'scheduled';
      if (scheduleDate < today) {
        status = 'completed';
      } else if (scheduleDate.getTime() === today.getTime()) {
        status = 'confirmed';
      }

      // Untuk setiap shift pattern
      for (const shift of shiftPatterns) {
        const selectedNurses = [];
        const usedNurseIds = new Set();

        // Ambil senior nurses terlebih dahulu (minimal sesuai requirement)
        const minSenior = unit.min_senior_nurses || 1;
        const availableSeniors = seniorNurses.filter(n => !usedNurseIds.has(n.id));

        for (let i = 0; i < minSenior && i < availableSeniors.length; i++) {
          const randomIndex = Math.floor(Math.random() * availableSeniors.length);
          const selectedSenior = availableSeniors.splice(randomIndex, 1)[0];
          selectedNurses.push(selectedSenior);
          usedNurseIds.add(selectedSenior.id);
        }

        // Ambil sisanya dari junior atau senior yang tersisa
        const remainingCount = unit.min_nurses_per_shift - selectedNurses.length;
        const availableNurses = [...seniorNurses, ...juniorNurses]
          .filter(n => !usedNurseIds.has(n.id));

        for (let i = 0; i < remainingCount && i < availableNurses.length; i++) {
          const randomIndex = Math.floor(Math.random() * availableNurses.length);
          const selectedNurse = availableNurses.splice(randomIndex, 1)[0];
          selectedNurses.push(selectedNurse);
          usedNurseIds.add(selectedNurse.id);
        }

        // Create schedules for selected nurses
        for (const nurse of selectedNurses) {
          schedules.push({
            id: uuidv4(),
            unit_id: unit.id,
            nurse_id: nurse.id,
            shift_pattern_id: shift.id,
            date: dateStr,
            status: status,
            is_manually_adjusted: false,
            notes: status === 'completed' ? 'Sample past schedule' : null,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        }
      }
    }

    if (schedules.length > 0) {
      await queryInterface.bulkInsert('Schedules', schedules, {});
      console.log(`✅ Seeded ${schedules.length} sample schedules for ${daysToGenerate} days`);
    } else {
      console.log('⚠️  No schedules to seed');
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Schedules', null, {});
  }
};
