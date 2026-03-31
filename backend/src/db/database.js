import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { env } from "../config/env.js";
import { mapRow, mapRows, toNumber } from "../utils/serialization.js";

fs.mkdirSync(env.uploadsDir, { recursive: true });
fs.mkdirSync(path.dirname(env.databasePath), { recursive: true });

export const db = new DatabaseSync(env.databasePath);

db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;
`);

function normalizeParams(params) {
  return Array.isArray(params) ? params : [params];
}

export function all(sql, params = []) {
  const statement = db.prepare(sql);
  return mapRows(statement.all(...normalizeParams(params)));
}

export function get(sql, params = []) {
  const statement = db.prepare(sql);
  return mapRow(statement.get(...normalizeParams(params)));
}

export function run(sql, params = []) {
  const statement = db.prepare(sql);
  const result = statement.run(...normalizeParams(params));
  return {
    changes: toNumber(result.changes),
    lastInsertRowid: toNumber(result.lastInsertRowid),
  };
}

export function exec(sql) {
  db.exec(sql);
}

export function transaction(callback) {
  db.exec("BEGIN IMMEDIATE");

  try {
    const result = callback();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // Ignore rollback failures so the original error can bubble up.
    }
    throw error;
  }
}
