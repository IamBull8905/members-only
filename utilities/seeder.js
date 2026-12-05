const { Pool, Client } = require("pg");
const path = require("path");
process.loadEnvFile(path.resolve(__dirname, "../.env"));

const SQL = `CREATE TABLE IF NOT EXISTS Users (
   id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
   first_name VARCHAR(75),
   last_name VARCHAR(75),
   email VARCHAR(255) UNIQUE,
   password_hash VARCHAR(255),
   membership_status TEXT,
   admin_status BOOLEAN
);

CREATE TABLE IF NOT EXISTS Messages (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    title VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    message_text TEXT,
    author_id INTEGER REFERENCES Users(id)
);`;

async function main() {
  console.log("seeding...");
  const client = new Client({
    connectionString: process.env.EXTERNAL_DATABASE_URL,
    ssl: {
      rejectUnauthorized: false,
    },
  });
  await client.connect();
  await client.query(SQL);
  await client.end();
  console.log("done");
}

main();
