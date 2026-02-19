const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// path to schema file
const schemaPath = 'c:/Users/zeeln/Desktop/db/schema.sql';
const schemaSql = fs.readFileSync(schemaPath, 'utf8');

async function migrate() {
  console.log('Starting migration...');
  
  // Connect to postgres db to create target DB if needed
  const client = new Client({
    user: process.env.PGUSER,
    host: process.env.PGHOST,
    database: 'postgres',
    password: process.env.PGPASSWORD,
    port: process.env.PGPORT,
  });

  try {
    await client.connect();
    console.log('Connected to postgres db.');
    
    // Check if db exists
    const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = '${process.env.PGDATABASE}'`);
    if (res.rowCount === 0) {
      console.log(`Creating database ${process.env.PGDATABASE}...`);
      await client.query(`CREATE DATABASE "${process.env.PGDATABASE}"`);
    } else {
      console.log(`Database ${process.env.PGDATABASE} already exists.`);
    }
    await client.end();

    // Connect to target db
    const targetClient = new Client({
      user: process.env.PGUSER,
      host: process.env.PGHOST,
      database: process.env.PGDATABASE,
      password: process.env.PGPASSWORD,
      port: process.env.PGPORT,
    });

    await targetClient.connect();
    console.log(`Connected to ${process.env.PGDATABASE} db.`);
    
    console.log('Applying schema...');
    await targetClient.query(schemaSql);
    console.log('Schema applied successfully.');
    
    await targetClient.end();
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();
