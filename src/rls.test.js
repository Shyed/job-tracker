import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { expect, it } from 'vitest'

// Run the schema against a temporary in-memory Postgres database. The fixtures
// stand in for Supabase's auth schema and two signed-in test sessions.
it('keeps reads and writes separate for two sample users', async () => {
  const db = new PGlite()
  try {
    const schema = await readFile(new URL('../supabase/schema.sql', import.meta.url), 'utf8')
    const first = '00000000-0000-4000-8000-000000000001'
    const second = '00000000-0000-4000-8000-000000000002'
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
        $$ select current_setting('test.user_id', true)::uuid $$;
      grant usage on schema auth to authenticated;
    `)
    await db.query('insert into auth.users values ($1), ($2)', [first, second])
    await db.exec(schema)
    await db.exec('set role authenticated')
    const signIn = id => db.query("select set_config('test.user_id', $1, false)", [id])
    const add = id => db.query("insert into applications (user_id, company, job_title) values ($1, 'Example', 'Developer') returning id", [id])
    await signIn(first)
    const { rows: [application] } = await add(first)
    await signIn(second)
    expect((await db.query('select * from applications')).rows).toHaveLength(0)
    expect((await db.query("update applications set status = 'Offer' where id = $1 returning id", [application.id])).rows).toHaveLength(0)
    expect((await db.query('delete from applications where id = $1 returning id', [application.id])).rows).toHaveLength(0)
    await expect(add(first)).rejects.toMatchObject({ code: '42501' })
    await add(second)
    await signIn(first)
    expect((await db.query('select id, status from applications')).rows)
      .toEqual([{ id: application.id, status: 'Applied' }])
  } finally {
    await db.close()
  }
}, 30000)
