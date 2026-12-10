/**
 * دسترسی داده برای درخواست‌های پروژه. فقط prepared statement.
 * @param {import('node:sqlite').DatabaseSync} db
 */
export function createLeadsRepo(db) {
  const insert = db.prepare(`
    INSERT INTO leads (name, contact, project_type, description, budget, timeline, ip_hash, user_agent)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const byId = db.prepare(`
    SELECT id, name, contact, project_type, description, budget, timeline, created_at
    FROM leads WHERE id = ?
  `);
  const page = db.prepare(`
    SELECT id, name, contact, project_type, description, budget, timeline, created_at
    FROM leads ORDER BY id DESC LIMIT ? OFFSET ?
  `);
  const total = db.prepare('SELECT COUNT(*) AS n FROM leads');
  const countOld = db.prepare('SELECT COUNT(*) AS n FROM leads WHERE created_at < datetime(?, ?)');
  const deleteOld = db.prepare('DELETE FROM leads WHERE created_at < datetime(?, ?)');

  /** modifier امن برای datetime؛ فقط عدد صحیح مثبت. */
  function ageModifier(days) {
    if (!Number.isFinite(days) || days <= 0) return null;
    return `-${Math.floor(days)} days`;
  }

  return {
    /** @param {{name:string,contact:string,projectType:string,description:string,budget?:string|null,timeline?:string|null,ipHash?:string|null,userAgent?:string|null}} input */
    create(input) {
      const result = insert.run(
        input.name,
        input.contact,
        input.projectType,
        input.description,
        input.budget ?? null,
        input.timeline ?? null,
        input.ipHash ?? null,
        input.userAgent ?? null,
      );
      return { id: Number(result.lastInsertRowid) };
    },
    get(id) {
      return byId.get(id) ?? null;
    },
    list({ limit = 50, offset = 0 } = {}) {
      return page.all(limit, offset);
    },
    count() {
      return Number(total.get().n);
    },
    /** تعداد درخواست‌های قدیمی‌تر از N روز (برای dry-run). */
    countOlderThan(days) {
      const modifier = ageModifier(days);
      if (!modifier) return 0;
      return Number(countOld.get('now', modifier).n);
    },
    /** حذف درخواست‌های قدیمی‌تر از N روز؛ تعداد حذف‌شده را برمی‌گرداند. */
    deleteOlderThan(days) {
      const modifier = ageModifier(days);
      if (!modifier) return 0;
      return Number(deleteOld.run('now', modifier).changes);
    },
  };
}
