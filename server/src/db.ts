import mysql from "mysql2/promise";
export const db = mysql.createPool({
  host: process.env.DB_HOST ?? "127.0.0.1",
  user: process.env.DB_USER ?? "vulnshop",
  password: process.env.DB_PASSWORD ?? "vulnshop",
  database: process.env.DB_NAME ?? "vulnshop",
  decimalNumbers: true,

  // Local development only
  allowPublicKeyRetrieval: true,
});
export const q = async (sql: string, p?: any[]): Promise<any> =>
  (await db.query(sql, p))[0];
