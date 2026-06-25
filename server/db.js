import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new Database(join(__dirname, 'portfolio.db'));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL DEFAULT '',
    tagline     TEXT DEFAULT '',
    category    TEXT DEFAULT 'other',
    tech        TEXT DEFAULT '[]',
    role        TEXT DEFAULT '',
    github      TEXT DEFAULT '',
    liveUrl     TEXT DEFAULT '',
    preferred   TEXT DEFAULT 'desktop',
    color       TEXT DEFAULT '#2563EB',
    hotspots    TEXT DEFAULT '[]',
    logs        TEXT DEFAULT '[]',
    demoCredentials TEXT DEFAULT '[]',
    sortOrder   INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS about (
    id           INTEGER PRIMARY KEY CHECK (id = 1),
    name         TEXT DEFAULT '',
    title        TEXT DEFAULT '',
    bio          TEXT DEFAULT '',
    avatarUrl    TEXT DEFAULT '',
    location     TEXT DEFAULT '',
    availability TEXT DEFAULT 'none',
    skills       TEXT DEFAULT '[]',
    links        TEXT DEFAULT '[]',
    experience   TEXT DEFAULT '[]',
    education    TEXT DEFAULT '[]'
  );
`);

db.prepare('INSERT OR IGNORE INTO about (id) VALUES (1)').run();

function toProject(row) {
  if (!row) return null;
  const { sortOrder: _so, ...rest } = row;
  return {
    ...rest,
    tech: JSON.parse(rest.tech),
    hotspots: JSON.parse(rest.hotspots),
    logs: JSON.parse(rest.logs),
    demoCredentials: JSON.parse(rest.demoCredentials),
  };
}

function toAbout(row) {
  if (!row) return null;
  const { id: _id, ...rest } = row;
  return {
    ...rest,
    skills: JSON.parse(rest.skills),
    links: JSON.parse(rest.links),
    experience: JSON.parse(rest.experience),
    education: JSON.parse(rest.education),
  };
}

export const projectsDB = {
  count: () => db.prepare('SELECT COUNT(*) as c FROM projects').get().c,
  getAll: () => db.prepare('SELECT * FROM projects ORDER BY sortOrder, rowid').all().map(toProject),
  getById: (id) => toProject(db.prepare('SELECT * FROM projects WHERE id = ?').get(id)),

  create(p) {
    const sortOrder = this.count();
    db.prepare(`
      INSERT INTO projects
        (id, name, tagline, category, tech, role, github, liveUrl, preferred, color, hotspots, logs, demoCredentials, sortOrder)
      VALUES
        (@id, @name, @tagline, @category, @tech, @role, @github, @liveUrl, @preferred, @color, @hotspots, @logs, @demoCredentials, @sortOrder)
    `).run({
      id: p.id,
      name: p.name ?? '',
      tagline: p.tagline ?? '',
      category: p.category ?? 'other',
      tech: JSON.stringify(p.tech ?? []),
      role: p.role ?? '',
      github: p.github ?? '',
      liveUrl: p.liveUrl ?? '',
      preferred: p.preferred ?? 'desktop',
      color: p.color ?? '#2563EB',
      hotspots: JSON.stringify(p.hotspots ?? []),
      logs: JSON.stringify(p.logs ?? []),
      demoCredentials: JSON.stringify(p.demoCredentials ?? []),
      sortOrder,
    });
    return this.getById(p.id);
  },

  update(id, data) {
    const cur = this.getById(id);
    if (!cur) return null;
    const m = { ...cur, ...data };
    db.prepare(`
      UPDATE projects SET
        name=@name, tagline=@tagline, category=@category, tech=@tech, role=@role,
        github=@github, liveUrl=@liveUrl, preferred=@preferred, color=@color,
        hotspots=@hotspots, logs=@logs, demoCredentials=@demoCredentials
      WHERE id=@id
    `).run({
      id,
      name: m.name,
      tagline: m.tagline,
      category: m.category,
      tech: JSON.stringify(m.tech),
      role: m.role,
      github: m.github,
      liveUrl: m.liveUrl,
      preferred: m.preferred,
      color: m.color,
      hotspots: JSON.stringify(m.hotspots),
      logs: JSON.stringify(m.logs),
      demoCredentials: JSON.stringify(m.demoCredentials),
    });
    return this.getById(id);
  },

  delete: (id) => db.prepare('DELETE FROM projects WHERE id = ?').run(id),
};

export const aboutDB = {
  get: () => toAbout(db.prepare('SELECT * FROM about WHERE id = 1').get()),

  update(data) {
    db.prepare(`
      UPDATE about SET
        name=@name, title=@title, bio=@bio, avatarUrl=@avatarUrl, location=@location,
        availability=@availability, skills=@skills, links=@links, experience=@experience, education=@education
      WHERE id=1
    `).run({
      name: data.name ?? '',
      title: data.title ?? '',
      bio: data.bio ?? '',
      avatarUrl: data.avatarUrl ?? '',
      location: data.location ?? '',
      availability: data.availability ?? 'none',
      skills: JSON.stringify(data.skills ?? []),
      links: JSON.stringify(data.links ?? []),
      experience: JSON.stringify(data.experience ?? []),
      education: JSON.stringify(data.education ?? []),
    });
    return this.get();
  },
};
