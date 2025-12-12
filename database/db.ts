import * as SQLite from "expo-sqlite";

let db: SQLite.SQLiteDatabase | null = null;

// Initialize database (async)
export const initDB = async () => {
  if (!db) {
    db = await SQLite.openDatabaseAsync("gym.db");

    // Create members table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT,
        startDate TEXT,
        endDate TEXT,
        amount REAL,
        photoUri TEXT
      );
    `);

    // Create payment history table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        memberId INTEGER NOT NULL,
        amount REAL,
        date TEXT NOT NULL,
        FOREIGN KEY(memberId) REFERENCES members(id)
      );
    `);
  }
  return db;
};

// Helper to ensure DB is always ready
const getDB = async () => {
  if (!db) await initDB();
  return db!;
};

/* -------------------------------------------------
    ADD MEMBER
--------------------------------------------------*/
export const addMember = async (member: {
  name: string;
  phone?: string;
  startDate: string;
  endDate: string;
  amount: number;
  photoUri?: string;
}) => {
  const database = await getDB();
  await database.runAsync(
    `INSERT INTO members (name, phone, startDate, endDate, amount, photoUri)
     VALUES (?, ?, ?, ?, ?, ?);`,
    [
      member.name,
      member.phone ?? "",
      member.startDate,
      member.endDate,
      member.amount,
      member.photoUri ?? "",
    ]
  );
};

/* -------------------------------------------------
    GET ALL MEMBERS
--------------------------------------------------*/
export const getAllMembers = async () => {
  const database = await getDB();
  return await database.getAllAsync(
    `SELECT * FROM members ORDER BY endDate ASC;`
  );
};

/* -------------------------------------------------
    GET MEMBER BY ID
--------------------------------------------------*/
export const getMemberById = async (id: number) => {
  const database = await getDB();
  return await database.getFirstAsync(`SELECT * FROM members WHERE id = ?;`, [
    id,
  ]);
};

/* -------------------------------------------------
    UPDATE MEMBER (RENEW)
--------------------------------------------------*/
export const renewMember = async (
  id: number,
  newEndDate: string,
  amount: number
) => {
  const database = await getDB();
  await database.runAsync(
    `UPDATE members SET endDate = ?, amount = ? WHERE id = ?;`,
    [newEndDate, amount, id]
  );

  // also record payment history
  await database.runAsync(
    `INSERT INTO payments (memberId, amount, date)
     VALUES (?, ?, DATE('now'));`,
    [id, amount]
  );
};

/* -------------------------------------------------
    DELETE MEMBER
--------------------------------------------------*/
export const deleteMember = async (id: number) => {
  const database = await getDB();

  // delete payments first
  await database.runAsync(`DELETE FROM payments WHERE memberId = ?;`, [id]);

  // delete member
  await database.runAsync(`DELETE FROM members WHERE id = ?;`, [id]);
};

/* -------------------------------------------------
    GET PAYMENT HISTORY FOR A MEMBER
--------------------------------------------------*/
export const getPaymentHistory = async (memberId: number) => {
  const database = await getDB();
  return await database.getAllAsync(
    `SELECT * FROM payments WHERE memberId = ? ORDER BY date DESC;`,
    [memberId]
  );
};

//Upcoming members
export const getUpcomingMembers = async (daysAhead: number | null = null) => {
  const database = await getDB();

  const today = new Date().toISOString().split("T")[0];

  if (daysAhead) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);

    const futureDateStr = futureDate.toISOString().split("T")[0];

    return await database.getAllAsync(
      `
      SELECT * FROM members 
      WHERE endDate BETWEEN ? AND ?
      ORDER BY endDate ASC;
      `,
      [today, futureDateStr]
    );
  }

  // All upcoming (future only)
  return await database.getAllAsync(
    `
    SELECT * FROM members
    WHERE endDate >= ?
    ORDER BY endDate ASC;
    `,
    [today]
  );
};

// exp members
export const getExpiredMembers = async (daysBack: number | null = null) => {
  const database = await getDB();

  const today = new Date().toISOString().split("T")[0];

  if (daysBack) {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - daysBack);

    const pastDateStr = pastDate.toISOString().split("T")[0];

    return await database.getAllAsync(
      `
      SELECT * FROM members
      WHERE endDate BETWEEN ? AND ?
      ORDER BY endDate DESC;
      `,
      [pastDateStr, today]
    );
  }

  // ALL expired
  return await database.getAllAsync(
    `
    SELECT * FROM members
    WHERE endDate < ?
    ORDER BY endDate DESC;
    `,
    [today]
  );
};

export default db;
