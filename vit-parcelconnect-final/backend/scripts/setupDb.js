const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = Number(process.env.DB_PORT) || 5435;
const dbUser = process.env.DB_USER || 'postgres';
const dbPassword = process.env.DB_PASSWORD || '';
const dbName = process.env.DB_NAME || 'parcelconnect_db';

function getClientConfig(databaseName) {
  const config = {
    host: dbHost,
    port: dbPort,
    user: dbUser,
    database: databaseName,
  };
  if (dbPassword) {
    config.password = dbPassword;
  }
  return config;
}

async function init() {
  console.log(`Connecting to PostgreSQL at ${dbHost}:${dbPort} as ${dbUser}...`);
  
  // 1. Connect to default 'postgres' database to ensure target DB exists
  const rootClient = new Client(getClientConfig('postgres'));

  try {
    await rootClient.connect();
    const res = await rootClient.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [dbName]);
    if (res.rows.length === 0) {
      console.log(`Database "${dbName}" does not exist. Creating...`);
      await rootClient.query(`CREATE DATABASE "${dbName}"`);
      console.log(`Database "${dbName}" created successfully.`);
    } else {
      console.log(`Database "${dbName}" already exists.`);
    }
  } catch (err) {
    console.error('Error connecting to root postgres database:', err);
    process.exit(1);
  } finally {
    await rootClient.end();
  }

  // 2. Connect to parcelconnect_db
  const targetClient = new Client(getClientConfig(dbName));

  try {
    await targetClient.connect();
    console.log(`Connected to database "${dbName}". Applying schema.sql...`);

    const schemaPath = path.join(__dirname, '../../database/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await targetClient.query(schemaSql);
    console.log('Schema applied successfully.');

    const seedPath = path.join(__dirname, '../../database/seed.sql');
    if (fs.existsSync(seedPath)) {
      console.log('Applying seed.sql...');
      const seedSql = fs.readFileSync(seedPath, 'utf8');
      await targetClient.query(seedSql);
      console.log('Seed data inserted successfully.');
    }

    console.log('\n✅ Database setup complete!');
  } catch (err) {
    console.error('Error executing database scripts:', err.message);
    process.exit(1);
  } finally {
    await targetClient.end();
  }
}

init();
