// One-off CLI script to create an admin account.
// Usage: node scripts/createAdmin.js "Admin Name" admin@vitstudent.ac.in somePassword

const bcrypt = require('bcrypt');
const pool = require('../src/config/db');

async function main() {
  const [name, email, password] = process.argv.slice(2);

  if (!name || !email || !password) {
    console.error('Usage: node scripts/createAdmin.js "Admin Name" <email> <password>');
    process.exit(1);
  }
  if (password.length < 6) {
    console.error('Password must be at least 6 characters');
    process.exit(1);
  }

  const password_hash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO admins (name, email, password_hash) VALUES ($1, $2, $3)
     RETURNING admin_id, name, email`,
    [name, email, password_hash]
  );

  console.log('Admin created:', result.rows[0]);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
