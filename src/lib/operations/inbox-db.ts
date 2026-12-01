import { isAbsolute } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Decision, Observation, Task, TaskKind } from './inbox';

let database: DatabaseSync | undefined;

function db() {
  if (database) return database;
  const path = process.env.OPERATIONS_DB_PATH;
  if (!path || !isAbsolute(path)) throw new Error('Set an absolute OPERATIONS_DB_PATH');
  const connection = new DatabaseSync(path);
  try {
    connection.exec(`
      PRAGMA busy_timeout = 3000;
      PRAGMA foreign_keys = ON;
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS observations (
        id TEXT PRIMARY KEY, site_id TEXT NOT NULL, temperature REAL NOT NULL, robot_online INTEGER NOT NULL,
        received_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS tasks (
        event_id TEXT NOT NULL REFERENCES observations(id),
        kind TEXT NOT NULL CHECK(kind IN ('heat', 'robot')),
        decision TEXT CHECK(decision IN ('approved', 'rejected')),
        decided_at TEXT,
        PRIMARY KEY (event_id, kind)
      );
    `);
  } catch (error) {
    connection.close();
    throw error;
  }
  database = connection;
  return database;
}

export function receive(event: Observation) {
  const connection = db();
  connection.exec('BEGIN IMMEDIATE');
  try {
    const result = connection.prepare('INSERT OR IGNORE INTO observations VALUES (?, ?, ?, ?, ?)')
      .run(event.id, event.siteId, event.temperature, Number(event.robotOnline), new Date().toISOString());
    if (result.changes) {
      const insert = connection.prepare('INSERT INTO tasks (event_id, kind) VALUES (?, ?)');
      if (event.temperature >= 30) insert.run(event.id, 'heat');
      if (!event.robotOnline) insert.run(event.id, 'robot');
    }
    const previous = connection.prepare('SELECT site_id, temperature, robot_online FROM observations WHERE id = ?').get(event.id);
    const same = previous?.site_id === event.siteId && previous.temperature === event.temperature && previous.robot_online === Number(event.robotOnline);
    connection.exec('COMMIT');
    return result.changes ? 'created' : same ? 'duplicate' : 'conflict';
  } catch (error) {
    connection.exec('ROLLBACK');
    throw error;
  }
}

export function listTasks() {
  return db().prepare(`
    SELECT t.event_id AS eventId, t.kind, t.decision, t.decided_at AS decidedAt,
           o.site_id AS siteId, o.temperature, o.robot_online AS robotOnline, o.received_at AS receivedAt
    FROM tasks t JOIN observations o ON o.id = t.event_id
    ORDER BY t.decision IS NOT NULL,
             CASE WHEN t.decision IS NULL THEN o.received_at END ASC,
             t.decided_at DESC, t.event_id, t.kind
    LIMIT 100
  `).all() as unknown as Task[];
}

export function decide(eventId: string, kind: TaskKind, decision: Decision) {
  const connection = db();
  const result = connection.prepare(`
    UPDATE tasks SET decision = ?, decided_at = ?
    WHERE event_id = ? AND kind = ? AND decision IS NULL
  `).run(decision, new Date().toISOString(), eventId, kind);
  if (result.changes) return 'saved';
  const existing = connection.prepare('SELECT decision FROM tasks WHERE event_id = ? AND kind = ?').get(eventId, kind);
  if (!existing) return 'missing';
  return existing.decision === decision ? 'saved' : 'conflict';
}
