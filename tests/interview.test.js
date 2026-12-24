import test from 'node:test';
import assert from 'node:assert/strict';
import init from 'sql.js/dist/sql-asm.js';
import {guides} from '../public/interview/guide.js';
import {recaps} from '../public/interview/recap.js';
import {drills,fixture} from '../public/interview/sql.js';
import {query,matches,check} from '../public/interview/check.js';

test('Each theory lesson includes a complete follow-up, example and references',()=>{
  assert.equal(Object.keys(guides).length,11);
  for(const [id,g] of Object.entries(guides)){
    assert.ok(g.sources.length>=2);
    for(const [,url] of g.sources)assert.equal(new URL(url).protocol,'https:');
    if(id==='sql')continue;
    assert.equal(recaps[id].length,8);
    assert.ok(g.items.length>=12);
    assert.equal(new Set(g.items.map(i=>i.topic)).size,g.items.length);
    for(const q of g.items){
      for(const name of ['question','topic','answer','example','follow','explanation'])
        assert.ok(q[name]?.trim(),id+' '+q.topic+' '+name);
      if(q.flow)assert.ok(q.flow.length>2 && q.flow.every(s=>s.trim()));
    }
  }
});

const SQL=await init();
test('All SQL drills have meaningful output on both datasets',()=>{
  const expectedCounts=[3,1,4,6,6,2,2,4,1,1,1,1,4,9,10,10,2,1,2,6,2,1,1,2];
  assert.equal(drills.length,expectedCounts.length);
  for(const [i,task] of drills.entries()){
    assert.ok(task.question&&task.hint&&task.solution&&task.reason);
    const {expected,passed}=check(SQL,fixture,task,task.solution);
    assert.equal(expected.rows.length,expectedCounts[i],task.topic);
    assert.ok(passed,task.topic);
    assert.ok(query(SQL,fixture(true),task.solution).rows.length>0,task.topic);
  }
  const rows=i=>query(SQL,fixture(),drills[i].solution).rows;
  assert.deepEqual(rows(0),[[13,100],[20,80],[11,60]]);
  assert.deepEqual(rows(5),[[4,'Dev'],[6,'Asha']]);
  assert.deepEqual(rows(12).find(([buyer])=>buyer===5),[5,21,'2026-01-05']);
  assert.deepEqual(rows(17),[[66.7]]);
  assert.deepEqual(rows(23),[[1,'2026-01-01',3],[3,'2026-01-03',3]]);
});
test('Equivalent queries pass. Hard-coded answers and missed ties fail the second check',()=>{
  assert.ok(check(SQL,fixture,drills[1],'SELECT id AS x, name FROM customers WHERE city IS NULL ORDER BY id DESC;').passed);
  for(const [i,q] of [[1,"select 5, 'Noor'"],[11,drills[11].solution+' LIMIT 1']]){
    const result=check(SQL,fixture,drills[i],q);
    assert.equal(result.first,true);
    assert.equal(result.passed,false);
  }
});
test('Checks respect types, duplicates and explicit ordering and reject oversized or writable statements',()=>{
  const result=rows=>({columns:['x'],rows:rows.map(x=>[x])});
  assert.ok(matches(result([1,2]),result([2,1]),false));
  assert.ok(!matches(result([1,2]),result([2,1]),true));
  assert.ok(!matches(result([1,1,2]),result([1,2,2]),false));
  assert.ok(!matches(result([null]),result(['NULL']),false));
  for(const sql of ['delete from orders','select 1; select 2','WITH t AS (SELECT 1) DELETE FROM orders','select * from orders a cross join orders b'])
    assert.throws(()=>query(SQL,fixture(),sql));
});

import {problems} from '../public/interview/sql-course.js';
import {labExamples} from '../public/interview/sql-examples.js';
import {beginner} from '../public/interview/sql-starters.js';

test('SQL sheets have direct destinations and complete visual walkthroughs',()=>{
  assert.equal(problems.length,85);
  assert.equal(new Set(problems.map(q=>q.key)).size,85);
  assert.equal(new Set(problems.map(q=>q.url)).size,85);
  assert.equal(problems.filter(q=>q.day<=12).length,50);
  assert.equal(problems.filter(q=>q.source==='DataLemur' && q.company && q.level!=='Easy').length,30);
  assert.deepEqual([...new Set(problems.map(q=>q.day))],Array.from({length:25},(_,i)=>i+1));
  for(const q of problems){
    assert.match(q.url,/^https:\/\/(leetcode\.com\/problems|datalemur\.com\/questions|www\.hackerrank\.com\/challenges|platform\.stratascratch\.com\/coding)\/[a-z0-9-]+\/?(problem)?$/);
    assert.ok(q.schema.length&&q.schema.every(table=>q.sql.includes(table.split("(")[0])),q.key);
    assert.ok(q.title&&q.goal&&q.pattern&&q.trap&&q.sql.endsWith(';'),q.key);
  }
  for(const frames of [...problems.map(q=>q.frames),...labExamples]){
    assert.equal(frames.length,3);
    for(const [description,[columns,...rows]] of frames){
      assert.ok(description.length>20&&rows.length&&columns.length,description);
      assert.ok(rows.every(row=>row.length===columns.length),description);
    }
  }
});
test('Each SQLite walkthrough ends on the actual sample answer',()=>{
  assert.equal(labExamples.length,drills.length);
  drills.forEach((q,i)=>{
    const {columns,rows}=query(SQL,fixture(),q.solution);
    assert.deepEqual(labExamples[i][2][1],[columns,...rows],q.topic);
  });
  for(let i=0;i<5;i++){
    const {fixture,task}=beginner(i);
    const {passed,expected}=check(SQL,fixture,task,task.solution);
    assert.ok(passed);
    assert.deepEqual([expected.columns,...expected.rows.map(row=>row.map(String))],problems[i].frames[2][1]);
  }
  const {fixture:products,task}=beginner(0);
  assert.ok(!check(SQL,products,task,task.solution.replace('AND','OR')).passed);
  assert.ok(!check(SQL,products,task,'SELECT 8 UNION ALL SELECT 10').passed);
});
