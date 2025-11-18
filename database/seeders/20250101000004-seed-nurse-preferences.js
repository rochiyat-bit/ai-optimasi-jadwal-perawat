'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Fetch shift patterns and nurses
    const [shiftPatterns] = await queryInterface.sequelize.query(
      `SELECT id, name FROM "ShiftPatterns" ORDER BY name;`
    );

    const [nurses] = await queryInterface.sequelize.query(
      `SELECT id, name FROM "Nurses" WHERE is_active = true LIMIT 10;`
    );

    if (shiftPatterns.length === 0 || nurses.length === 0) {
      console.log('⚠️  Skipping nurse preferences seeding - required data not found');
      return;
    }

    const pagiId = shiftPatterns.find(s => s.name === 'Pagi')?.id;
    const siangId = shiftPatterns.find(s => s.name === 'Siang')?.id;
    const malamId = shiftPatterns.find(s => s.name === 'Malam')?.id;

    const preferences = nurses.map((nurse, index) => {
      // Variasi preferensi
      let preferred_shifts = [];
      let unavailable_dates = [];
      let preferred_days_off = [];

      if (index % 3 === 0) {
        // Prefer pagi dan siang
        preferred_shifts = [pagiId, siangId];
        preferred_days_off = [0, 6]; // Minggu dan Sabtu
      } else if (index % 3 === 1) {
        // Prefer siang dan malam
        preferred_shifts = [siangId, malamId];
        preferred_days_off = [1, 2]; // Senin dan Selasa
      } else {
        // Flexible
        preferred_shifts = [pagiId, siangId, malamId];
        preferred_days_off = [5, 6]; // Jumat dan Sabtu
      }

      // Random unavailable dates (cuti)
      const today = new Date();
      if (index % 4 === 0) {
        const futureDate1 = new Date(today.getFullYear(), today.getMonth() + 1, 15);
        const futureDate2 = new Date(today.getFullYear(), today.getMonth() + 1, 16);
        unavailable_dates = [
          futureDate1.toISOString().split('T')[0],
          futureDate2.toISOString().split('T')[0]
        ];
      }

      return {
        id: uuidv4(),
        nurse_id: nurse.id,
        preferred_shift_ids: JSON.stringify(preferred_shifts.filter(Boolean)),
        unavailable_dates: JSON.stringify(unavailable_dates),
        preferred_days_off: JSON.stringify(preferred_days_off),
        notes: `Sample preferences for ${nurse.name}`,
        createdAt: new Date(),
        updatedAt: new Date()
      };
    });

    await queryInterface.bulkInsert('NursePreferences', preferences, {});
    console.log(`✅ Seeded ${preferences.length} nurse preferences`);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('NursePreferences', null, {});
  }
};
