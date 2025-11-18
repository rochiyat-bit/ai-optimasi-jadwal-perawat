'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const nurses = [
      // Head Nurses (2)
      {
        id: uuidv4(),
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@hospital.com',
        phone: '+6281234567801',
        level: 'head',
        max_hours_per_month: 160,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Dr. Michael Chen',
        email: 'michael.chen@hospital.com',
        phone: '+6281234567802',
        level: 'head',
        max_hours_per_month: 160,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // Senior Nurses (5)
      {
        id: uuidv4(),
        name: 'Maria Garcia',
        email: 'maria.garcia@hospital.com',
        phone: '+6281234567803',
        level: 'senior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'John Davis',
        email: 'john.davis@hospital.com',
        phone: '+6281234567804',
        level: 'senior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Lisa Anderson',
        email: 'lisa.anderson@hospital.com',
        phone: '+6281234567805',
        level: 'senior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Robert Wilson',
        email: 'robert.wilson@hospital.com',
        phone: '+6281234567806',
        level: 'senior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Emily Brown',
        email: 'emily.brown@hospital.com',
        phone: '+6281234567807',
        level: 'senior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // Junior Nurses (10)
      {
        id: uuidv4(),
        name: 'Jessica Martinez',
        email: 'jessica.martinez@hospital.com',
        phone: '+6281234567808',
        level: 'junior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'David Lee',
        email: 'david.lee@hospital.com',
        phone: '+6281234567809',
        level: 'junior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Amanda Taylor',
        email: 'amanda.taylor@hospital.com',
        phone: '+6281234567810',
        level: 'junior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Christopher White',
        email: 'christopher.white@hospital.com',
        phone: '+6281234567811',
        level: 'junior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Jennifer Harris',
        email: 'jennifer.harris@hospital.com',
        phone: '+6281234567812',
        level: 'junior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Matthew Clark',
        email: 'matthew.clark@hospital.com',
        phone: '+6281234567813',
        level: 'junior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Ashley Lewis',
        email: 'ashley.lewis@hospital.com',
        phone: '+6281234567814',
        level: 'junior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Daniel Walker',
        email: 'daniel.walker@hospital.com',
        phone: '+6281234567815',
        level: 'junior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Stephanie Hall',
        email: 'stephanie.hall@hospital.com',
        phone: '+6281234567816',
        level: 'junior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Ryan Young',
        email: 'ryan.young@hospital.com',
        phone: '+6281234567817',
        level: 'junior',
        max_hours_per_month: 180,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    await queryInterface.bulkInsert('Nurses', nurses, {});
    console.log(`✅ Seeded ${nurses.length} nurses (2 head, 5 senior, 10 junior)`);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Nurses', null, {});
  }
};
