import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE play_events(event_id TEXT,kind TEXT); CREATE TABLE play_challenge_results(challenge_id TEXT,score INTEGER,critical_count INTEGER)');
db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const origin='https://hanekatsu-pra.github.io';
const env={GAME_ORIGIN:origin, PLAY_DB:{
  prepare(sql){
    const query=db.prepare(sql);
    let args=[];
    return {bind(...values){args=values;return this},all(){
      return sql.startsWith('SELECT')?{results:query.all(...args)}:{meta:query.run(...args)};
    }};
  },batch(items){return items.map(x=>x.all())}
}};
const call=(data,method=data?'POST':'GET',site=origin)=>worker.fetch(new Request('https://example.org/leaderboard',{method,headers:{Origin:site,'Content-Type':'application/json'},body:JSON.stringify(data)}),env);
const row={submissionId:crypto.randomUUID(),challengeId:crypto.randomUUID(),name:'test',score:100,criticalCount:2};
assert.equal((await call(undefined,'OPTIONS')).status,204);
assert.equal((await call(undefined,'GET','https://example.org')).status,403);
assert.equal((await call({})).status,400);
assert.equal((await call(row)).status,409);
db.prepare("INSERT INTO play_events VALUES (?,'challenge_start')").run(row.challengeId);
db.prepare('INSERT INTO play_challenge_results VALUES (?,100,2)').run(row.challengeId);
assert.equal((await call({...row,score:101})).status,409);
assert.equal((await (await call(row)).json()).saved,true);
assert.equal((await (await call(row)).json()).saved,false);
assert.equal((await call({...row,submissionId:crypto.randomUUID()})).status,409);
for(let i=0;i<101;i++)db.prepare("INSERT INTO v2_leaderboard VALUES (?,?,'item',?,0,'2027')").run(String(i),String(i),i);
const {entries}=await (await call()).json();
assert.equal(entries.length,100);
assert.deepEqual(entries[0],{id:row.submissionId,name:'test',score:100,criticalCount:2});
assert.equal(entries.at(-1).score,2);
console.log('PASS: origin, preflight, validation, matching challenge, duplicate, tie, top 100');
