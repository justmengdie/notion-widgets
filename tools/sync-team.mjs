// Pulls the Notion "Команда" database and writes team/data.json (only name, cat, status, dates).
// Env: NOTION_TOKEN (integration secret), NOTION_TEAM_DB (database id)
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const token = process.env.NOTION_TOKEN, db = process.env.NOTION_TEAM_DB;
if (!token || !db) { console.log('NOTION_TOKEN / NOTION_TEAM_DB not set — skip'); process.exit(0); }
const H = { Authorization: `Bearer ${token}`, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' };
const rows = []; let cursor;
do {
  const r = await fetch(`https://api.notion.com/v1/databases/${db}/query`, { method: 'POST', headers: H, body: JSON.stringify({ start_cursor: cursor, page_size: 100 }) });
  if (!r.ok) { console.error(r.status, await r.text()); process.exit(1); }
  const j = await r.json(); rows.push(...j.results); cursor = j.has_more ? j.next_cursor : undefined;
} while (cursor);
const prop = (p, ...names) => { for (const n of names) if (p[n]) return p[n]; return null; };
const text = v => !v ? '' : v.type === 'title' ? v.title.map(t => t.plain_text).join('') : v.type === 'rich_text' ? v.rich_text.map(t => t.plain_text).join('') : v.type === 'select' ? (v.select?.name || '') : v.type === 'status' ? (v.status?.name || '') : '';
const date = v => v && v.type === 'date' && v.date ? v.date.start : null;
const people = rows.map(r => { const p = r.properties; return {
  name: text(prop(p, 'Імʼя', "Ім'я", 'Name')).trim(),
  cat: text(prop(p, 'Котик', 'Кіт', 'Cat')) || 'Рудий',
  status: text(prop(p, 'Статус', 'Status')) || 'У команді',
  joined: date(prop(p, 'Прийшов', 'Дата приходу')),
  left: date(prop(p, 'Пішов', 'Дата виходу')) }; }).filter(p => p.name)
  .sort((a, b) => (a.joined || '').localeCompare(b.joined || ''));
const out = 'team/data.json';
const next = JSON.stringify({ people }, null, 1);
const prev = existsSync(out) ? JSON.stringify({ people: JSON.parse(readFileSync(out, 'utf8')).people }, null, 1) : '';
if (prev === next) { console.log('no changes'); process.exit(0); }
writeFileSync(out, JSON.stringify({ updated: new Date().toISOString(), people }, null, 1));
console.log('updated', people.length);
