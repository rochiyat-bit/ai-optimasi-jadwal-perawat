const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

async function setupDatabase() {
  console.log('🚀 Starting database setup...\n');

  try {
    // Run migrations
    console.log('📦 Running migrations...');
    const { stdout: migrateOut, stderr: migrateErr } = await execPromise('npx sequelize-cli db:migrate');
    console.log(migrateOut);
    if (migrateErr) console.error(migrateErr);

    // Run seeders
    console.log('\n🌱 Running seeders...');
    const { stdout: seedOut, stderr: seedErr } = await execPromise('npx sequelize-cli db:seed:all');
    console.log(seedOut);
    if (seedErr) console.error(seedErr);

    console.log('\n✅ Database setup completed successfully!');
    console.log('\n📊 Summary:');
    console.log('   - All migrations executed');
    console.log('   - Sample data seeded');
    console.log('   - Database is ready for use');
    console.log('\n🎉 You can now run: npm run dev\n');

  } catch (error) {
    console.error('\n❌ Error during database setup:');
    console.error(error.message);
    if (error.stdout) console.log('\nStdout:', error.stdout);
    if (error.stderr) console.error('\nStderr:', error.stderr);
    console.log('\n💡 Troubleshooting tips:');
    console.log('   1. Check your DATABASE_URL in .env file');
    console.log('   2. Ensure PostgreSQL is running');
    console.log('   3. Verify database exists and is accessible');
    console.log('   4. Check database credentials are correct\n');
    process.exit(1);
  }
}

setupDatabase();
