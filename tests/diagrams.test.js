import {readdirSync,readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stage} from '../public/visuals.js';
import {lessons} from '../public/lessons.js';

const path=new URL('../public/problems/',import.meta.url);
test('Every approach renders a start, multiple steps and the computed output',()=>{
  let approaches=0, frames=0;
  for(const file of readdirSync(path)){
    const problem=JSON.parse(readFileSync(new URL(file,path),'utf8'));
    assert.ok(problem.goal?.length>=10,file);
    const runs=new Set(problem.methods.map(m=>JSON.stringify(m.demo.events)));
    assert.equal(runs.size,problem.methods.length,'Repeated sequence in '+file);
    for(const method of problem.methods){
      const d=method.demo;
      const label=file+' '+method.label;
      approaches++;
      assert.ok(d.events.length>=2,label);
      assert.ok(Object.keys(d.input).length>0,label);
      assert.ok(Object.hasOwn(d,'output'),label);
      for(const [line,mode,title,note,data] of d.events){
        assert.ok(line>=0 && line<=method.python.split('\n').length,label);
        assert.ok(mode&&title&&note&&data,label);
      }
      for(let i=0;i<=d.events.length+1;i++){
        const html=stage(d,i);
        assert.ok(html.includes('class="scene'),label);
        assert.doesNotMatch(html,/\[object Object\]|<script|>undefined<|>NaN<|0x[0-9a-f]{9,}/,label);
        frames++;
      }
    }
  }
  assert.equal(approaches,1399);
  console.log('Rendered',frames,'frames');
});
test('Every concept lesson has its own example and practice question',()=>{
  const catalog=JSON.parse(readFileSync(new URL('../public/catalog.json',import.meta.url),'utf8'));
  const entries=catalog.flatMap(s=>s.rows).filter(q=>q.theory);
  assert.equal(entries.length,42);
  for(const item of entries){
    const lesson=lessons[item.key];
    assert.ok(lesson?.length>=6,item.name);
    assert.ok(lesson.slice(2,-1).every(step=>step.split('|').length===2));
  }
});
