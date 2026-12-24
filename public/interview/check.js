// Keep each attempt in its own transient SQLite database, even the reference query.
export function query(SQL, schema, source) {
  const sql=source.trim().replace(/;$/, '').trim();
  if (!/^(select|with)\b/i.test(sql) || sql.includes(';'))
    throw Error('Write one SELECT or WITH query. Only a final semicolon is supported.');
  const db=new SQL.Database();
  let stmt;
  try {
    // Support the MySQL spelling used in the introductory text-length lesson.
    db.create_function('CHAR_LENGTH', value=>value==null?null:Array.from(String(value)).length);
    db.run(schema);
    db.run('PRAGMA query_only = ON');
    stmt=db.prepare(sql);
    const columns=stmt.getColumnNames();
    const rows=[];
    while(stmt.step()) {
      const row=stmt.get();
      if(rows.length>=100 || row.length>20 || row.some(x=>typeof x==='object' && x!==null || String(x).length>500))
        throw Error('Result too large. Return at most 100 rows of short text or numbers.');
      rows.push(row);
    }
    return {columns,rows};
  } finally {
    stmt?.free();
    db.close();
  }
}

export function matches(got,want,ordered){
  if(got.columns.length!==want.columns.length || got.rows.length!==want.rows.length)return false;
  // Disregard aliases. Preserve duplicate counts, NULL and SQLite value types.
  const keys=result=>result.rows.map(row=>JSON.stringify(row));
  const a=keys(got),b=keys(want);
  if(!ordered){a.sort(); b.sort()}
  return a.every((row,i)=>row===b[i]);
}

export function check(SQL, fixture, drill, source){
  const expected=query(SQL,fixture(),drill.solution);
  if(source===null)return {expected};
  const actual=query(SQL,fixture(),source);
  const first=matches(actual,expected,drill.ordered);
  const passed=first && matches(query(SQL,fixture(true),source),query(SQL,fixture(true),drill.solution),drill.ordered);
  return {actual,expected,first,passed};
}
