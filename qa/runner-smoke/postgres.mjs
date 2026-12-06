import assert from 'node:assert/strict';
import {PostgreSqlContainer} from '@testcontainers/postgresql';
import pg from 'pg';
const {Client}=pg;
// Synthetic only; the two containers must be independently clean.
const ids=new Set();
for(let cycle=1;cycle<=2;cycle++){
  const db=await new PostgreSqlContainer('postgres:16-alpine').withStartupTimeout(90_000).start();
  const client=new Client({connectionString:db.getConnectionUri(),connectionTimeoutMillis:10000});
  try {
    assert.ok(!ids.has(db.getId()));
    ids.add(db.getId());
    await client.connect();
    assert.equal((await client.query("select to_regclass('public.fixture_jobs') as t")).rows[0].t,null);
    await client.query('create table fixture_jobs(id integer primary key, title text not null)');
    for(const i of [1,1,2]) await client.query("insert into fixture_jobs values ($1,$2) on conflict do nothing",[i,'synthetic']);
    assert.deepEqual((await client.query('select id,title from fixture_jobs order by id')).rows,[{id:1,title:'synthetic'},{id:2,title:'synthetic'}]);
    console.log(JSON.stringify({cycle,id:db.getId(),server:(await client.query('show server_version')).rows[0].server_version,fresh:true,rows:2,duplicates:0}));
  } finally { try { await client.end(); } finally { await db.stop(); } }
}
assert.equal(ids.size,2);
