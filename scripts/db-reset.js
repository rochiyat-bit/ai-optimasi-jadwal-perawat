const { exec } = require('child_process');
const util = require('util');
const readline = require('readline');
const execPromise = util.promisify(exec);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function resetDatabase() {
  console.log('⚠️  WARNING: This will delete ALL data in the database!\n');

  const answer = await question('Are you sure you want to continue? (yes/no): ');

  if (answer.toLowerCase() !== 'yes') {
    console.log('❌ Operation cancelled');
    rl.close();
    return;
  }

  console.log('\n🔄 Resetting database...\n');

  try {
    // Undo all seeders
    console.log('🧹 Removing seed data...');
    try {
      const { stdout: seedUndoOut } = await execPromise('npx sequelize-cli db:seed:undo:all');
      console.log(seedUndoOut);
    } catch (error) {
      console.log('⚠️  No seeders to undo or error occurred:', error.message);
    }

    // Undo all migrations
    console.log('\n📦 Reverting migrations...');
    try {
      const { stdout: migrateUndoOut } = await execPromise('npx sequelize-cli db:migrate:undo:all');
      console.log(migrateUndoOut);
    } catch (error) {
      console.log('⚠️  No migrations to undo or error occurred:', error.message);
    }

    // Run migrations again
    console.log('\n📦 Running migrations...');
    const { stdout: migrateOut } = await execPromise('npx sequelize-cli db:migrate');
    console.log(migrateOut);

    // Run seeders again
    console.log('\n🌱 Seeding data...');
    const { stdout: seedOut } = await execPromise('npx sequelize-cli db:seed:all');
    console.log(seedOut);

    console.log('\n✅ Database reset completed successfully!');
    console.log('\n📊 Database is now fresh with sample data\n');

  } catch (error) {
    console.error('\n❌ Error during database reset:');
    console.error(error.message);
    if (error.stdout) console.log('\nStdout:', error.stdout);
    if (error.stderr) console.error('\nStderr:', error.stderr);
    console.log('\n💡 Try running: npm run db:setup\n');
    process.exit(1);
  } finally {
    rl.close();
  }
}

resetDatabase();
