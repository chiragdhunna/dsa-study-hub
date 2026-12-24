// Use the same examples as the visual walkthrough. Only trusted lesson data enters the fixture.
import {leetcode} from './sql-leetcode.js';

const setups=[
  ['Products','product_id INTEGER, low_fats TEXT, recyclable TEXT',[[11,'N','N'],[12,'Y','Y']]],
  ['Customer','id INTEGER, name TEXT, referee_id INTEGER',[[4,'Dee',3],[5,'Eve',null],[6,'Fin',2]]],
  ['World','name TEXT, population INTEGER, area INTEGER',[['D',25000000,1],['E',30000000,4000000]]],
  ['Views','author_id INTEGER, viewer_id INTEGER',[[1,1],[4,2],[9,9]]],
  ['Tweets','tweet_id INTEGER, content TEXT',[[3,'Short'],[4,'12345678901234567']]]
];

export function beginner(index){
  const q=leetcode[index];
  const [name,schema,extra]=setups[index];
  const rows=q.frames[0][1].slice(1).map((row,i)=>{
    const values=row.map(x=>x==='NULL'?null:x);
    return index===1?[i+1,...values]:values;
  });
  const quote=v=>v===null?'NULL':"'"+String(v).replaceAll("'","''")+"'";
  const fixture=more=>'CREATE TABLE '+name+' ('+schema+'); INSERT INTO '+name+' VALUES '+
    (more?rows.concat(extra):rows).map(row=>'('+row.map(quote).join(',')+')').join(',')+';';
  return {fixture,task:{solution:q.sql,ordered:index===3}};
}
