const { Pool, Client } = require("pg");
const path = require("path");
process.loadEnvFile(path.resolve(__dirname, "../.env"));

const pgPool = new Pool({
  connectionString: process.env.INTERNAL_DATABASE_URL,
});

async function insertCredentialsIntoDb(
  firstName,
  lastName,
  email,
  hashedPassword,
) {
  const membershipStatus = "Newbie";
  const result = await pgPool.query(
    "INSERT INTO Users (first_name, last_name, email, password_hash, membership_status, admin_status) VALUES ($1, $2, $3, $4, $5, FALSE) RETURNING *",
    [firstName, lastName, email, hashedPassword, membershipStatus],
  );
  return result.rows[0];
}

async function insertMessageIntoDb(title, messageText, authorId) {
  await pgPool.query(
    `
    INSERT INTO Messages (title, message_text, author_id)
    VALUES ($1, $2, $3)`,
    [title, messageText, authorId],
  );
}

async function updateMembershipStatusInDb(userId) {
  await pgPool.query(
    `
    UPDATE users
    SET membership_status = 'Member'
    WHERE id = $1;
    `,
    [userId],
  );
}

async function updateAdminStatusInDb(userId) {
  await pgPool.query(
    `
    UPDATE users
    SET admin_status = TRUE
    WHERE id = $1;
    `,
    [userId],
  );
}

async function getMessagesBasedOnStatus(membershipStatus) {
  if (membershipStatus === false) {
    const result = await pgPool.query(
      `
      SELECT Messages.id, title, message_text
      FROM messages;
      `,
    );
    return result;
  } else {
    const result = await pgPool.query(
      `
      SELECT Messages.id, title, to_char(created_at, 'DD/MM/YY HH24:MI TZ') AS date_sent, message_text, users.first_name AS author
      FROM messages
      INNER JOIN users ON messages.author_id = users.id;
      `,
    );
    return result;
  }
}

async function deleteSpecificMessageFromDb(messageId) {
  await pgPool.query(
    `
    DELETE FROM Messages
    WHERE id = $1;
    `,
    [messageId],
  );
}

module.exports = {
  pgPool,
  insertCredentialsIntoDb,
  insertMessageIntoDb,
  updateMembershipStatusInDb,
  updateAdminStatusInDb,
  getMessagesBasedOnStatus,
  deleteSpecificMessageFromDb,
};
