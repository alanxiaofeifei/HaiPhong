import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { origin } from '../../worker/http.mjs';

// 测试只用内存 SQLite，运行真实迁移与 SQL，模拟 D1 的批处理事务。
export function database(t) {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  const dir = new URL('../../migrations/', import.meta.url);
  for (const file of readdirSync(dir).filter(name => name.endsWith('.sql')).sort()) {
    const migration = readFileSync(new URL(file, dir), 'utf8');
    sql.exec(migration);
    sql.exec(migration);
  }
  return {
    sql,
    prepare(query) {
      const statement = sql.prepare(query);
      let values = [];
      return {
        bind(...args) { values = args; return this; },
        first() { return statement.get(...values) ?? null; },
        all() { return { results: statement.all(...values) }; },
        run() { return { meta: statement.run(...values) }; },
        execute() { return statement.columns().length ? this.all() : this.run(); },
      };
    },
    batch(statements) {
      sql.exec('BEGIN');
      try {
        const results = statements.map(statement => statement.execute());
        sql.exec('COMMIT');
        return results;
      } catch (error) {
        sql.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

export function post(path, data, headers = {}) {
  return new Request(origin + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin, 'CF-Connecting-IP': '192.0.2.1', ...headers },
    body: JSON.stringify(data),
  });
}
