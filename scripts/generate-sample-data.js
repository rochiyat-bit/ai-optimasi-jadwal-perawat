const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

async function generateSampleData() {
  console.log('🎲 Generating additional sample data...\n');

  try {
    console.log('Running seeders...');
    const { stdout, stderr } = await execPromise('npx sequelize-cli db:seed:all');
    console.log(stdout);
    if (stderr) console.error(stderr);

    console.log('✅ Sample data generated successfully!\n');

  } catch (error) {
    console.error('❌ Error generating sample data:', error.message);
    process.exit(1);
  }
}

generateSampleData();
