import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/database.js';

export function createNotification(
  userId: string,
  type: string,
  title: string,
  body: string,
  link?: string
): void {
  try {
    db.prepare(`
      INSERT INTO notifications (id, user_id, type, title, body, link, is_read, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?)
    `).run(uuidv4(), userId, type, title, body, link || '', new Date().toISOString());
  } catch (error) {
    console.error('Failed to create notification:', error);
  }
}
