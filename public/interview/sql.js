export const tables = {
  customers: {
    schema:'id INTEGER PRIMARY KEY, name TEXT, city TEXT, joined TEXT',
    rows:[
      [1,'Asha','Delhi','2026-01-01'],[2,'Ravi','Pune','2026-01-01'],
      [3,'Mina','Pune','2026-01-02'],[4,'Dev','Delhi','2026-01-03'],
      [5,'Noor',null,'2026-01-04'],[6,'Asha','Delhi','2026-01-04']
    ],
    extra:[[7,'Kabir','Delhi','2026-02-01'],[8,'Lee','Pune','2026-01-31'],[9,'Dev',null,'2026-01-30']]
  },
  orders: {
    schema:'id INTEGER PRIMARY KEY, customer_id INTEGER, day TEXT, amount INTEGER, status TEXT',
    rows:[
      [11,1,'2026-01-01',60,'paid'],[12,1,'2026-01-02',40,'paid'],
      [13,2,'2026-01-02',100,'paid'],[14,2,'2026-01-02',70,'cancelled'],
      [15,3,'2026-01-03',30,'paid'],[16,4,'2026-01-04',90,'cancelled'],
      [17,3,'2026-01-04',30,'paid'],[18,1,'2026-01-03',20,'paid'],
      [19,3,'2026-01-05',40,'paid'],[20,5,'2026-01-05',80,'paid'],
      [21,5,'2026-01-05',40,'paid'],[22,2,'2026-02-01',50,'paid']
    ],
    extra:[
      [23,7,'2026-02-02',120,'paid'],[24,7,'2026-02-03',50,'paid'],
      [25,7,'2026-02-05',10,'paid'],[26,8,'2026-02-01',150,'paid'],
      [27,8,'2026-02-02',60,'paid'],[28,8,'2026-02-03',10,'paid'],
      [29,8,'2026-02-03',10,'paid'],[30,6,'2026-02-04',45,'cancelled'],
      [31,1,'2026-02-07',30,'paid'],[32,7,'2026-02-01',60,'paid'],
      [33,2,'2026-02-07',60,'paid'],[34,8,'2026-02-04',10,'paid']
    ]
  }
};

export function fixture(extra=false){
  return Object.entries(tables).map(([name,t])=>{
    const rows=extra ? t.rows.concat(t.extra) : t.rows;
    const values=rows.map(row=>'('+row.map(x=>typeof x==='string'?"'"+x+"'":x??'NULL').join(', ')+')');
    return 'CREATE TABLE '+name+' ('+t.schema+');\nINSERT INTO '+name+' VALUES\n'+values.join(',\n')+';';
  }).join('\n');
}

// Each session introduces a pattern, then tests a variation on the same data.
export const sessions = ['Filter & group','Join without overcounting','Subqueries & CTEs','Window functions','Dates & retention','Mixed mock'];
export const drills = [
  ['Filter a date range','Return id, amount for paid January 2026 orders of at least 50. Sort by amount descending, then id ascending.',
   'Combine conditions with AND. Use an inclusive start and exclusive end.',
   "SELECT id, amount\nFROM orders\nWHERE status = 'paid' AND amount >= 50\n  AND day >= '2026-01-01' AND day < '2026-02-01'\nORDER BY amount DESC, id",
   'The upper bound excludes February even with timestamps. A second sort key fixes ties.',true],
  ['Missing cities','Return id, name for customers with no recorded city.',
   'SQL uses three-valued logic. A comparison with NULL is unknown.',
   'SELECT id, name FROM customers\nWHERE city IS NULL',
   'WHERE retains true conditions only. Even NULL = NULL is unknown. An empty string is a different value.'],
  ['Repeat buyers','Return customer_id, paid_count, total for customers with at least two paid orders.',
   'Filter individual orders before grouping. Filter group counts afterward.',
   "SELECT customer_id, COUNT(*) AS paid_count, SUM(amount) AS total\nFROM orders WHERE status = 'paid'\nGROUP BY customer_id\nHAVING COUNT(*) >= 2",
   'WHERE removes cancelled orders. GROUP BY changes the output to one row per buyer. HAVING tests the completed groups.'],
  ['Payment rate','For each day with orders, return day, paid_pct as a percentage from 0 to 100 rounded to one decimal. Include cancelled orders in the denominator.',
   'Turn each order into 1 or 0, then average. Round only at the end.',
   "SELECT day, ROUND(100.0 * AVG(CASE WHEN status = 'paid'\n  THEN 1 ELSE 0 END), 1) AS paid_pct\nFROM orders GROUP BY day",
   'Filtering to paid rows first would always produce 100%. ELSE 0 keeps the failed cases in the average.'],
  ['Customer totals','Return customer id, name, total paid amount for every customer, including zero spenders.',
   'Keep customers on the left. Put the status test in ON and convert a missing sum to zero.',
   "SELECT c.id, c.name, COALESCE(SUM(o.amount), 0) AS total\nFROM customers c LEFT JOIN orders o\n  ON c.id = o.customer_id AND o.status = 'paid'\nGROUP BY c.id, c.name",
   'A right-side WHERE filter would discard unmatched customers. Grouping only by name merges the two Ashas.'],
  ['Never paid','Return id, name for customers who have never placed a paid order, even if they placed cancelled orders.',
   'Look for the absence of a matching paid row. Try NOT EXISTS.',
   "SELECT c.id, c.name FROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id AND o.status = 'paid'\n)",
   'Each candidate customer survives only if there is no paid match. NOT EXISTS also avoids the NULL trap of NOT IN.'],
  ['Buyers by city','For each known city return city, number of distinct paying customers, number of paid orders. Include known cities with zero sales.',
   'One customer may match several orders. Count distinct buyer IDs and non-null order IDs.',
   "SELECT c.city, COUNT(DISTINCT o.customer_id) AS buyers,\n       COUNT(o.id) AS paid_orders\nFROM customers c LEFT JOIN orders o\n  ON c.id = o.customer_id AND o.status = 'paid'\nWHERE c.city IS NOT NULL GROUP BY c.city",
   'COUNT(*) would count a placeholder row for every unmatched customer. COUNT(o.id) ignores those NULLs.'],
  ['Customer pairs','Return each distinct pair of customer IDs living in the same known city. Put the smaller ID first. Do not repeat pairs.',
   'Use two aliases for customers. Compare IDs using < instead of !=.',
   'SELECT a.id, b.id FROM customers a\nJOIN customers b ON a.city = b.city AND a.id < b.id',
   'The inequality removes self-pairs and mirror images. Equality does not match two NULL cities.'],
  ['Second distinct amount','Return the second-highest distinct paid order amount as one row. Return NULL if there is no second amount.',
   'Find the maximum strictly below the maximum.',
   "SELECT MAX(amount) AS second_amount FROM orders\nWHERE status = 'paid' AND amount < (\n  SELECT MAX(amount) FROM orders WHERE status = 'paid'\n)",
   'The strict comparison skips ties at first place. A scalar MAX over an empty set still returns one NULL.'],
  ['Above-average spend','Return customer_id, total for buyers whose total paid spend is above the average total among paying customers.',
   'Compute one total per buyer in a common table expression (CTE). Average those totals.',
   "WITH totals AS (\n  SELECT customer_id, SUM(amount) AS total\n  FROM orders WHERE status = 'paid' GROUP BY customer_id\n)\nSELECT customer_id, total FROM totals\nWHERE total > (SELECT AVG(total) FROM totals)",
   'An average across orders gives extra weight to frequent buyers. The CTE makes the unit a buyer.'],
  ['Both outcomes','Return each customer_id with at least one paid and one cancelled order, once.',
   'Intersect two one-column sets. You can also count distinct matching statuses.',
   "SELECT customer_id FROM orders WHERE status = 'paid'\nINTERSECT\nSELECT customer_id FROM orders WHERE status = 'cancelled'",
   'INTERSECT keeps common values once. UNION keeps either set, and UNION ALL also retains repeated rows.'],
  ['Top buyers with ties','Return customer_id, total for every buyer tied for the highest total paid spend.',
   'Aggregate first. Compare with the maximum total instead of limiting to one row.',
   "WITH spend AS (\n  SELECT customer_id, SUM(amount) AS total\n  FROM orders WHERE status = 'paid' GROUP BY customer_id\n)\nSELECT customer_id, total FROM spend\nWHERE total = (SELECT MAX(total) FROM spend)",
   'LIMIT 1 hides tied winners. A rank of 1 over the totals also works.'],
  ['Latest order per buyer','Return customer_id, id, day for the latest paid order per buyer. For the same day take the largest order ID.',
   'Number rows separately per customer. Filter the numbers in the outer query.',
   "WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY customer_id ORDER BY day DESC, id DESC\n  ) AS rn FROM orders WHERE status = 'paid'\n)\nSELECT customer_id, id, day FROM ranked WHERE rn = 1",
   'MAX(day) cannot choose one of two same-day orders. ROW_NUMBER with a unique tiebreaker chooses exactly one.'],
  ['Two highest amounts','Return customer_id, order id, amount for all paid orders in each buyer’s top two distinct amount levels. Include ties.',
   'Use DENSE_RANK and order by amount only within each buyer.',
   "WITH ranked AS (\n  SELECT *, DENSE_RANK() OVER (\n    PARTITION BY customer_id ORDER BY amount DESC\n  ) AS tier FROM orders WHERE status = 'paid'\n)\nSELECT customer_id, id, amount FROM ranked WHERE tier <= 2",
   'Amounts 60, 60, 40 receive dense ranks 1, 1, 2 and ordinary ranks 1, 1, 3. Adding id to the rank would break ties.'],
  ['Running revenue','Return order id, cumulative paid revenue across all buyers ordered by day, then id. Include paid orders only.',
   'Keep each order. Use SUM as a window with an explicit ROWS frame.',
   "SELECT id, SUM(amount) OVER (\n  ORDER BY day, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n) AS running_total\nFROM orders WHERE status = 'paid' ORDER BY day, id",
   'The window order controls calculation. The outer ORDER BY controls display. A date-only default range frame can merge same-day peers.',true],
  ['Previous purchase','Return customer_id, order id and change in amount from that buyer’s previous paid order. Order purchases by day, then id. Keep NULL for each first purchase.',
   'Subtract LAG(amount) using one partition per customer.',
   "SELECT customer_id, id, amount - LAG(amount) OVER (\n  PARTITION BY customer_id ORDER BY day, id\n) AS change FROM orders WHERE status = 'paid'",
   'LAG looks backward without dropping rows. LEAD looks ahead. Missing predecessors return NULL by default.'],
  ['Monthly sales','Return month as YYYY-MM, paid revenue and unique paying customers for months with paid orders.',
   'SQLite strftime formats a date. Group by year and month together.',
   "SELECT strftime('%Y-%m', day) AS month, SUM(amount),\n       COUNT(DISTINCT customer_id)\nFROM orders WHERE status = 'paid'\nGROUP BY strftime('%Y-%m', day)",
   'Using just the month number would combine different years. In PostgreSQL use date_trunc or to_char, in MySQL DATE_FORMAT.'],
  ['Day-one conversion','Return one percentage rounded to one decimal. Of all customers, how many paid exactly one calendar day after joining? Count each customer once.',
   'Use a left join with a date offset, then divide distinct matches by distinct customers.',
   "SELECT ROUND(100.0 * COUNT(DISTINCT o.customer_id)\n  / COUNT(DISTINCT c.id), 1) AS pct\nFROM customers c LEFT JOIN orders o\n  ON c.id = o.customer_id AND o.status = 'paid'\n  AND o.day = date(c.joined, '+1 day')",
   'A second order on the next day should not increase the number of converted customers. The decimal multiplier avoids integer division.'],
  ['Next-day retention','Return each customer_id once if the customer paid on the day after their first paid purchase.',
   'Compute the first paid day per customer, then check the next date.',
   "WITH firsts AS (\n  SELECT customer_id, MIN(day) AS start_day\n  FROM orders WHERE status = 'paid' GROUP BY customer_id\n)\nSELECT DISTINCT f.customer_id FROM firsts f JOIN orders o\n  ON f.customer_id = o.customer_id\n  AND o.day = date(f.start_day, '+1 day') AND o.status = 'paid'",
   'Joining date and first purchase date are different cohort definitions. The date function handles month boundaries.'],
  ['Three active days','Return day, revenue, moving average revenue rounded to two decimals across that paid day and the previous two paid days. Use available rows at the start.',
   'Get one row per paid day before applying a three-row frame.',
   "WITH daily AS (\n  SELECT day, SUM(amount) AS revenue FROM orders\n  WHERE status = 'paid' GROUP BY day\n)\nSELECT day, revenue, ROUND(AVG(revenue) OVER (\n  ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n), 2) AS moving_avg FROM daily",
   'Three active days can span weeks. For calendar-day averages create a calendar first and fill missing sales with zero when appropriate.'],
  ['Best buyer per city','Return known city, customer id and total for all paying customers tied for the highest paid spend in their city.',
   'Aggregate at customer level before ranking within cities.',
   "WITH totals AS (\n  SELECT c.city, c.id, SUM(o.amount) AS total\n  FROM customers c JOIN orders o ON o.customer_id = c.id\n  WHERE c.city IS NOT NULL AND o.status = 'paid'\n  GROUP BY c.city, c.id\n), ranked AS (\n  SELECT *, RANK() OVER (PARTITION BY city ORDER BY total DESC) AS pos\n  FROM totals\n)\nSELECT city, id, total FROM ranked WHERE pos = 1",
   'Rank the totals rather than individual orders. Filtering in the outer query allows the window function to see every competitor.'],
  ['Repeated purchases','Return customer_id, day, number of paid orders for each customer-day with at least two paid orders. Count equal amounts separately.',
   'Identify the complete key for one group. Two columns define it.',
   "SELECT customer_id, day, COUNT(*) FROM orders\nWHERE status = 'paid' GROUP BY customer_id, day\nHAVING COUNT(*) >= 2",
   'Counting distinct amounts would lose two separate orders of the same value. The task asks for transactions.'],
  ['Biggest daily increase','Return day and increase for all days tied for the largest positive revenue jump over the preceding active paid day. Ignore gaps and omit the first day.',
   'Compute daily sums, then LAG, then compare differences against their maximum.',
   "WITH daily AS (\n  SELECT day, SUM(amount) AS rev FROM orders\n  WHERE status = 'paid' GROUP BY day\n), changes AS (\n  SELECT day, rev - LAG(rev) OVER (ORDER BY day) AS delta FROM daily\n)\nSELECT day, delta FROM changes\nWHERE delta > 0 AND delta = (SELECT MAX(delta) FROM changes)",
   'The first difference is NULL and MAX ignores it. An explicit positive test excludes declines when no day gained.'],
  ['Consecutive-day streaks','Return customer_id, streak start day and length for every run of at least three consecutive paid calendar days. A day counts once.',
   'Remove duplicate dates, then subtract a per-buyer row number from each date. Consecutive dates share an anchor.',
   "WITH days AS (\n  SELECT DISTINCT customer_id, day FROM orders WHERE status = 'paid'\n), runs AS (\n  SELECT *, julianday(day) - ROW_NUMBER() OVER (\n    PARTITION BY customer_id ORDER BY day\n  ) AS anchor FROM days\n)\nSELECT customer_id, MIN(day), COUNT(*) FROM runs\nGROUP BY customer_id, anchor HAVING COUNT(*) >= 3",
   'Days 3, 4, 5 minus positions 1, 2, 3 give 2, 2, 2. Day 7 minus position 4 gives 3, starting a new group.']
].map(([topic,question,hint,solution,reason,ordered=false],index)=>({
  topic,question,hint,solution,reason,ordered,session:Math.floor(index/4)
}));

export const sql = {name:'SQL',intro:'Write 24 queries in six short sessions. Use the same two tables to master one pattern at a time.',items:drills,
  sources:[
    ['SQLite · window functions','https://www.sqlite.org/windowfunctions.html'],
    ['LeetCode · SQL 50','https://leetcode.com/studyplan/top-sql-50/'],
    ['DataLemur · window practice','https://datalemur.com/blog/sql-window-functions-interview-questions'],
    ['sql.js · MIT','https://github.com/sql-js/sql.js/blob/v1.13.0/LICENSE']
  ]};
