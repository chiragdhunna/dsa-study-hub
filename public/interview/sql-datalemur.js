// Each frame pairs a worked explanation with a miniature table (header first).
export const datalemur = [
  {
    key: "sql-third-transaction",
    day: 13,
    source: "DataLemur",
    level: "Medium",
    company: "Uber",
    title: "User's Third Transaction",
    pattern: "ROW_NUMBER",
    url: "https://datalemur.com/questions/sql-third-transaction",
    goal: "Find each user's third purchase and show its amount and time.",
    schema: ["transactions(user_id, spend, transaction_date)"],
    frames: [
      ["User 4 made three purchases in January. The records can arrive out of order.",
       [["user_id","spend","day"],["4","20","7"],["4","50","1"],["4","10","5"]]],
      ["PARTITION BY restarts the counter for each customer. Sorting by date puts day 7 in third place.",
       [["day","spend","position"],["1","50","1"],["5","10","2"],["7","20","3"]]],
      ["Filter the numbered rows in an outer query. Users with fewer than three purchases never reach 3.",
       [["user_id","spend","transaction_date"],["4","20","Jan 7"]]]
    ],
    trap: "A global OFFSET skips purchases across users. Equal timestamps would need an additional ordering key to define a unique third purchase.",
    sql: `WITH numbered AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY transaction_date) AS n
  FROM transactions
)
SELECT user_id, spend, transaction_date FROM numbered WHERE n = 3;`
  },
  {
    key: "sql-second-highest-salary",
    day: 13,
    source: "DataLemur",
    level: "Medium",
    company: "FAANG",
    title: "Second Highest Salary",
    pattern: "DISTINCT and OFFSET",
    url: "https://datalemur.com/questions/sql-second-highest-salary",
    goal: "Report the second distinct salary across the company once.",
    schema: ["employee(employee_id, salary)"],
    frames: [
      ["Employees can share a pay level.",
       [["employee","salary"],["1","80"],["2","80"],["3","60"],["4","40"]]],
      ["Remove duplicates, then sort from largest to smallest.",
       [["position","salary"],["1","80"],["2","60"],["3","40"]]],
      ["Skip one level with OFFSET and take one row with LIMIT.",
       [["second_highest_salary"],["60"]]]
    ],
    trap: "Skipping the first employee before removing duplicates would return 80 again. This version returns no rows if there is no second level.",
    sql: `SELECT DISTINCT salary AS second_highest_salary
FROM employee
WHERE salary IS NOT NULL
ORDER BY salary DESC LIMIT 1 OFFSET 1;`
  },
  {
    key: "time-spent-snaps",
    day: 13,
    source: "DataLemur",
    level: "Medium",
    company: "Snapchat",
    title: "Sending vs. Opening Snaps",
    pattern: "Filtered sums",
    url: "https://datalemur.com/questions/time-spent-snaps",
    goal: "For each age group, split time between sending and opening snaps. Report both percentages to two decimals.",
    schema: ["activities(user_id, activity_type, time_spent)","age_breakdown(user_id, age_bucket)"],
    frames: [
      ["These activities all belong to users aged 21–25. Chat time should not count.",
       [["activity_type","time_spent"],["send","6"],["open","2"],["chat","12"]]],
      ["Join on user ID to get age buckets. Keep only send and open. The relevant total is eight minutes.",
       [["age_bucket","send","open","total"],["21–25","6","2","8"]]],
      ["Divide each subtotal by 8, then multiply by 100. The two shares add up to 100%.",
       [["age_bucket","send_perc","open_perc"],["21–25","75.00","25.00"]]]
    ],
    trap: "Averaging personal percentages gives a light user the same weight as a heavy user. Sum the times first.",
    sql: `SELECT b.age_bucket,
 ROUND(100.0 * SUM(CASE WHEN a.activity_type = 'send' THEN a.time_spent ELSE 0 END) / SUM(a.time_spent), 2) AS send_perc,
 ROUND(100.0 * SUM(CASE WHEN a.activity_type = 'open' THEN a.time_spent ELSE 0 END) / SUM(a.time_spent), 2) AS open_perc
FROM activities a JOIN age_breakdown b USING (user_id)
WHERE a.activity_type IN ('send','open') GROUP BY b.age_bucket;`
  },
  {
    key: "rolling-average-tweets",
    day: 13,
    source: "DataLemur",
    level: "Medium",
    company: "Twitter",
    title: "Tweets' Rolling Averages",
    pattern: "Moving frame",
    url: "https://datalemur.com/questions/rolling-average-tweets",
    goal: "Compute each user's trailing three-day mean tweet count, rounded to two decimals.",
    schema: ["tweets(user_id, tweet_date, tweet_count)"],
    frames: [
      ["These are daily observations for user 6.",
       [["day","tweet_count"],["1","2"],["2","4"],["3","9"],["4","5"]]],
      ["For each date look back at most two calendar days. The first two averages use only available days.",
       [["day","counts"],["1","2"],["2","2 + 4"],["3","2 + 4 + 9"],["4","4 + 9 + 5"]]],
      ["Day 4 drops day 1. The new total is 18 across three days.",
       [["user_id","tweet_date","rolling_avg_3d"],["6","Jan 1","2.00"],["6","Jan 2","3.00"],["6","Jan 3","5.00"],["6","Jan 4","6.00"]]]
    ],
    trap: "A missing day contributes no observation here. A zero-filled average would require adding missing dates first.",
    sql: `SELECT user_id, tweet_date,
 ROUND(AVG(tweet_count) OVER (PARTITION BY user_id ORDER BY tweet_date
   RANGE BETWEEN INTERVAL '2 days' PRECEDING AND CURRENT ROW), 2) AS rolling_avg_3d
FROM tweets ORDER BY user_id, tweet_date;`
  },
  {
    key: "sql-highest-grossing",
    day: 14,
    source: "DataLemur",
    level: "Medium",
    company: "Amazon",
    title: "Highest-Grossing Items",
    pattern: "Rank totals",
    url: "https://datalemur.com/questions/sql-highest-grossing",
    goal: "Find the two highest-spend products in each category during 2022.",
    schema: ["product_spend(category, product, spend, transaction_date)"],
    frames: [
      ["Sales below belong to Books in 2022. A appears twice.",
       [["product","spend"],["A","40"],["B","60"],["A","30"],["C","20"]]],
      ["Sum by category and product before sorting. A overtakes B with a total of 70.",
       [["product","total","rank"],["A","70","1"],["B","60","2"],["C","20","3"]]],
      ["Keep the first two positions for each category.",
       [["category","product","total_spend"],["Books","A","70"],["Books","B","60"]]]
    ],
    trap: "Ranking individual orders would put B first. Here alphabetical order breaks ties to keep at most two products.",
    sql: `WITH totals AS (
  SELECT category, product, SUM(spend) AS total_spend FROM product_spend
  WHERE transaction_date >= '2022-01-01' AND transaction_date < '2023-01-01'
  GROUP BY category, product
), ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY total_spend DESC, product) AS pos FROM totals
)
SELECT category, product, total_spend FROM ranked WHERE pos <= 2 ORDER BY category, pos;`
  },
  {
    key: "sql-top-three-salaries",
    day: 14,
    source: "DataLemur",
    level: "Medium",
    company: "FAANG",
    title: "Top Three Salaries",
    pattern: "Dense ranking",
    url: "https://datalemur.com/questions/sql-top-three-salaries",
    goal: "Show the three highest pay levels per department. Sort by department, descending pay and then name.",
    schema: ["employee(name, salary, department_id)","department(department_id, department_name)"],
    frames: [
      ["The Platform department pays four people at three levels.",
       [["name","salary"],["Jo","80"],["Li","90"],["Ana","90"],["Mo","60"]]],
      ["Assign dense ranks by salary within department. Equal salaries share rank 1.",
       [["salary","rank"],["90","1"],["80","2"],["60","3"]]],
      ["Join the department name and sort tied names alphabetically after ranking.",
       [["department_name","name","salary"],["Platform","Ana","90"],["Platform","Li","90"],["Platform","Jo","80"],["Platform","Mo","60"]]]
    ],
    trap: "Using name inside the ranking order breaks pay ties. Use it only for the final display.",
    sql: `WITH ranked AS (
  SELECT *, DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS tier
  FROM employee
)
SELECT d.department_name, r.name, r.salary
FROM ranked r JOIN department d USING (department_id)
WHERE tier <= 3 ORDER BY d.department_name, r.salary DESC, r.name;`
  },
  {
    key: "signup-confirmation-rate",
    day: 14,
    source: "DataLemur",
    level: "Medium",
    company: "TikTok",
    title: "Signup Activation Rate",
    pattern: "Existence flag",
    url: "https://datalemur.com/questions/signup-confirmation-rate",
    goal: "What fraction of the listed signups eventually confirmed by text? Round to two decimals.",
    schema: ["emails(email_id, user_id)","texts(email_id, signup_action)"],
    frames: [
      ["Emails 1 and 2 signed up. Only 1 received texts and confirmed on the second attempt.",
       [["email_id","signup_action"],["1","Not Confirmed"],["1","Confirmed"]]],
      ["Start with emails. EXISTS gives each signup a single yes or no regardless of retries.",
       [["email_id","confirmed"],["1","1"],["2","0"]]],
      ["Average these flags. One of two signups activated.",
       [["confirm_rate"],["0.50"]]]
    ],
    trap: "Counting texts changes the unit from people to attempts. A signup with no messages must still count.",
    sql: `SELECT ROUND(AVG(CASE WHEN EXISTS (
  SELECT 1 FROM texts t WHERE t.email_id = e.email_id AND t.signup_action = 'Confirmed'
) THEN 1 ELSE 0 END), 2) AS confirm_rate
FROM emails e;`
  },
  {
    key: "spotify-streaming-history",
    day: 14,
    source: "DataLemur",
    level: "Medium",
    company: "Spotify",
    title: "Spotify Streaming History",
    pattern: "Combine time periods",
    url: "https://datalemur.com/questions/spotify-streaming-history",
    goal: "Combine historical plays with this week's events through August 4, 2022. Show totals by listener and song, largest first.",
    schema: ["songs_history(user_id, song_id, song_plays)","songs_weekly(user_id, song_id, listen_time)"],
    frames: [
      ["History gives user 1 five plays of song 9 through July. The new data has individual listening events.",
       [["user","song","August day"],["1","9","4"],["2","8","3"],["1","9","5"]]],
      ["Count this week's events before August 5. Stack those counts with history to keep new listeners.",
       [["user","song","plays","source"],["1","9","5","history"],["1","9","1","week"],["2","8","1","week"]]],
      ["Group the stacked rows by user and song. User 1 now has six plays.",
       [["user_id","song_id","song_plays"],["1","9","6"],["2","8","1"]]]
    ],
    trap: "A join starting from history can lose user 2. A midnight cutoff on August 4 loses daytime plays.",
    sql: `WITH plays AS (
  SELECT user_id, song_id, song_plays FROM songs_history
  UNION ALL
  SELECT user_id, song_id, COUNT(*) FROM songs_weekly
  WHERE listen_time < '2022-08-05' GROUP BY user_id, song_id
)
SELECT user_id, song_id, SUM(song_plays) AS song_plays FROM plays
GROUP BY user_id, song_id ORDER BY song_plays DESC;`
  },
  {
    key: "supercloud-customer",
    day: 15,
    source: "DataLemur",
    level: "Medium",
    company: "Microsoft",
    title: "Supercloud Customer",
    pattern: "Category coverage",
    url: "https://datalemur.com/questions/supercloud-customer",
    goal: "Find customers who bought something from every available product category.",
    schema: ["customer_contracts(customer_id, product_id)","products(product_id, product_category)"],
    frames: [
      ["Products A and B belong to Compute. Product C belongs to Storage.",
       [["customer_id","product_id"],["1","A"],["1","C"],["2","A"],["2","B"]]],
      ["Join the product catalog and count distinct categories per buyer.",
       [["customer","covered","total categories"],["1","2","2"],["2","1","2"]]],
      ["Customer 1 covers the complete set even without buying B.",
       [["customer_id"],["1"]]]
    ],
    trap: "Two different products can represent the same category. Compare distinct categories on both sides.",
    sql: `SELECT c.customer_id
FROM customer_contracts c JOIN products p USING (product_id)
GROUP BY c.customer_id
HAVING COUNT(DISTINCT p.product_category) = (SELECT COUNT(DISTINCT product_category) FROM products);`
  },
  {
    key: "odd-even-measurements",
    day: 15,
    source: "DataLemur",
    level: "Medium",
    company: "Google",
    title: "Odd and Even Measurements",
    pattern: "Position parity",
    url: "https://datalemur.com/questions/odd-even-measurements",
    goal: "For each day, sum readings taken at odd positions separately from those at even positions.",
    schema: ["measurements(measurement_id, measurement_time, measurement_value)"],
    frames: [
      ["The sensor recorded three measurements on May 1. Odd refers to order in time.",
       [["time","value"],["08:00","6"],["09:00","3"],["11:00","4"]]],
      ["Number the readings chronologically, restarting daily. Compute the remainder of each position divided by two.",
       [["position","remainder","value"],["1","1","6"],["2","0","3"],["3","1","4"]]],
      ["Add 6 and 4 to the odd bucket. Only 3 goes to the even bucket.",
       [["measurement_day","odd_sum","even_sum"],["May 1","10","3"]]]
    ],
    trap: "Applying modulo to the value would put the two even readings in the wrong bucket.",
    sql: `WITH indexed AS (
  SELECT measurement_time::date AS day, measurement_value AS v,
         ROW_NUMBER() OVER (PARTITION BY measurement_time::date ORDER BY measurement_time, measurement_id) AS n
  FROM measurements
)
SELECT day AS measurement_day, SUM(CASE WHEN n%2=1 THEN v ELSE 0 END) AS odd_sum,
       SUM(CASE WHEN n%2=0 THEN v ELSE 0 END) AS even_sum
FROM indexed GROUP BY day ORDER BY day;`
  },
  {
    key: "sql-swapped-food-delivery",
    day: 15,
    source: "DataLemur",
    level: "Medium",
    company: "Zomato",
    title: "Swapped Food Delivery",
    pattern: "LEAD and LAG",
    url: "https://datalemur.com/questions/sql-swapped-food-delivery",
    goal: "Undo adjacent item swaps while leaving a final unpaired order unchanged.",
    schema: ["orders(order_id, item)"],
    frames: [
      ["The driver received these instructions sorted by order ID.",
       [["order_id","item"],["1","Rice"],["2","Soup"],["3","Tea"]]],
      ["Odd positions need the next item. Even positions need the previous one.",
       [["order","previous","next"],["1","NULL","Soup"],["2","Rice","Tea"],["3","Soup","NULL"]]],
      ["Use the current item as LEAD's fallback when there is no next row.",
       [["corrected_order_id","item"],["1","Soup"],["2","Rice"],["3","Tea"]]]
    ],
    trap: "Looking ahead on all rows would shift the whole list by one. Alternate directions.",
    sql: `SELECT order_id AS corrected_order_id,
 CASE WHEN order_id%2=1 THEN LEAD(item, 1, item) OVER (ORDER BY order_id)
      ELSE LAG(item) OVER (ORDER BY order_id) END AS item
FROM orders ORDER BY order_id;`
  },
  {
    key: "sql-bloomberg-stock-min-max-1",
    day: 15,
    source: "DataLemur",
    level: "Medium",
    company: "Bloomberg",
    title: "FAANG Stock Min-Max (Part 1)",
    pattern: "Two window orders",
    url: "https://datalemur.com/questions/sql-bloomberg-stock-min-max-1",
    goal: "For each ticker show the highest and lowest opening price together with the month and year of each. Sort tickers alphabetically.",
    schema: ["stock_prices(date, ticker, open)"],
    frames: [
      ["These are opening prices for ticker ABC in 2023.",
       [["month","open"],["Jan","40"],["Feb","55"],["Mar","30"]]],
      ["Number each stock twice, once by descending and once by ascending opening price.",
       [["month","high rank","low rank"],["Jan","2","2"],["Feb","1","3"],["Mar","3","1"]]],
      ["Extract the two winning dates with filtered aggregates. Format the dates only after finding the winners.",
       [["ticker","highest_mth","highest_open","lowest_mth","lowest_open"],["ABC","Feb-2023","55","Mar-2023","30"]]]
    ],
    trap: "The highest date describes the calendar, not the price. This approach chooses the earliest month when prices tie.",
    sql: `WITH ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY ticker ORDER BY open DESC, date) AS hi,
            ROW_NUMBER() OVER (PARTITION BY ticker ORDER BY open, date) AS lo
  FROM stock_prices
)
SELECT ticker, TO_CHAR(MAX(date) FILTER (WHERE hi=1), 'Mon-YYYY') AS highest_mth,
 MAX(open) AS highest_open, TO_CHAR(MAX(date) FILTER (WHERE lo=1), 'Mon-YYYY') AS lowest_mth,
 MIN(open) AS lowest_open FROM ranked GROUP BY ticker ORDER BY ticker;`
  },
  {
    key: "best-selling-products",
    day: 16,
    source: "DataLemur",
    level: "Medium",
    company: "Amazon",
    title: "Best-Selling Product",
    pattern: "Tie-breaking",
    url: "https://datalemur.com/questions/best-selling-products",
    goal: "Choose the sales leader in each category. Higher ratings win sales ties. Sort categories alphabetically.",
    schema: ["products(product_id, category_name, product_name)","product_sales(product_id, sales_quantity, rating)"],
    frames: [
      ["Three books compete. C has the highest rating but sold fewer units.",
       [["book","quantity","rating"],["A","30","4.2"],["B","30","4.7"],["C","20","5.0"]]],
      ["Join product names to sales. Rank within the category by quantity first and rating second.",
       [["book","position"],["B","1"],["A","2"],["C","3"]]],
      ["Keep position 1. B wins the quantity tie with its 4.7 rating.",
       [["category_name","product_name"],["Books","B"]]]
    ],
    trap: "Independent maxima could combine A's sales with C's rating. Rank whole rows to keep each pair together.",
    sql: `WITH ranked AS (
  SELECT category_name, product_name,
    ROW_NUMBER() OVER (PARTITION BY category_name ORDER BY sales_quantity DESC, rating DESC, product_id) AS pos
  FROM products JOIN product_sales USING (product_id)
)
SELECT category_name, product_name FROM ranked WHERE pos = 1 ORDER BY category_name;`
  },
  {
    key: "amazon-shopping-spree",
    day: 16,
    source: "DataLemur",
    level: "Medium",
    company: "Amazon",
    title: "User Shopping Sprees",
    pattern: "Consecutive dates",
    url: "https://datalemur.com/questions/amazon-shopping-spree",
    goal: "Find users who made purchases on at least three consecutive calendar days. Sort user IDs.",
    schema: ["transactions(user_id, transaction_date)"],
    frames: [
      ["Purchase times are compressed to days in March. User 2 placed two orders on day 4.",
       [["user","days"],["1","3 4 5"],["2","4 4 5"],["3","1 3 4"]]],
      ["Deduplicate days. For each date look two distinct purchase dates ahead. Three consecutive dates span exactly two days.",
       [["user","first","third","gap"],["1","3","5","2"],["2","4","NULL","NULL"],["3","1","4","3"]]],
      ["Return each user with a qualifying window once.",
       [["user_id"],["1"]]]
    ],
    trap: "Three transactions can happen in two days. Remove same-day duplicates before using LEAD.",
    sql: `WITH days AS (
  SELECT DISTINCT user_id, transaction_date::date AS d FROM transactions
), windows AS (
  SELECT *, LEAD(d, 2) OVER (PARTITION BY user_id ORDER BY d) AS third FROM days
)
SELECT DISTINCT user_id FROM windows WHERE third = d + 2 ORDER BY user_id;`
  },
  {
    key: "histogram-users-purchases",
    day: 16,
    source: "DataLemur",
    level: "Medium",
    company: "Walmart",
    title: "Histogram of Users and Purchases",
    pattern: "Latest date with ties",
    url: "https://datalemur.com/questions/histogram-users-purchases",
    goal: "Count purchases on each user's most recent transaction date. Show date, user and count chronologically.",
    schema: ["user_transactions(user_id, product_id, transaction_date)"],
    frames: [
      ["User 7 bought two products on May 3 and one on May 1.",
       [["user","product","date"],["7","A","May 1"],["7","B","May 3"],["7","C","May 3"]]],
      ["Use a window maximum to label every purchase with the user's latest date.",
       [["product","date","latest"],["A","May 1","May 3"],["B","May 3","May 3"],["C","May 3","May 3"]]],
      ["Keep every matching date and count its rows. B and C both contribute.",
       [["transaction_date","user_id","purchase_count"],["May 3","7","2"]]]
    ],
    trap: "ROW_NUMBER = 1 would select only one of the two latest purchases.",
    sql: `WITH purchases AS (
  SELECT user_id, transaction_date::date AS d,
    MAX(transaction_date::date) OVER (PARTITION BY user_id) AS latest
  FROM user_transactions
)
SELECT d AS transaction_date, user_id, COUNT(*) AS purchase_count
FROM purchases WHERE d = latest GROUP BY d, user_id ORDER BY d, user_id;`
  },
  {
    key: "alibaba-compressed-mode",
    day: 16,
    source: "DataLemur",
    level: "Medium",
    company: "Alibaba",
    title: "Compressed Mode",
    pattern: "Frequency table",
    url: "https://datalemur.com/questions/alibaba-compressed-mode",
    goal: "Find all order sizes tied for the highest frequency, smallest size first.",
    schema: ["items_per_order(item_count, order_occurrences)"],
    frames: [
      ["Each row already summarizes many orders. Read the second column as the number of observations.",
       [["item_count","order_occurrences"],["2","30"],["3","30"],["8","4"]]],
      ["Find the maximum frequency across the table. Compare each frequency with 30.",
       [["size","frequency","match"],["2","30","yes"],["3","30","yes"],["8","4","no"]]],
      ["Return both sizes with that frequency in order.",
       [["mode"],["2"],["3"]]]
    ],
    trap: "MAX(item_count) gives the largest basket. LIMIT 1 would miss the tied mode.",
    sql: `SELECT item_count AS mode FROM items_per_order
WHERE order_occurrences = (SELECT MAX(order_occurrences) FROM items_per_order)
ORDER BY item_count;`
  },
  {
    key: "card-launch-success",
    day: 17,
    source: "DataLemur",
    level: "Medium",
    company: "JPMorgan",
    title: "Card Launch Success",
    pattern: "First calendar month",
    url: "https://datalemur.com/questions/card-launch-success",
    goal: "Show the number issued in each card's launch month, largest launch first.",
    schema: ["monthly_cards_issued(card_name, issue_year, issue_month, issued_amount)"],
    frames: [
      ["A card introduced in December has a later record in January of the next year.",
       [["card","month","year","amount"],["A","12","2023","80"],["A","1","2024","95"],["B","2","2024","90"]]],
      ["Number rows separately per card, sorting by year first and then month.",
       [["card","amount","position"],["A","80","1"],["A","95","2"],["B","90","1"]]],
      ["Keep the first row of each card, then sort the launch amounts descending.",
       [["card_name","issued_amount"],["B","90"],["A","80"]]]
    ],
    trap: "Sorting by month alone would label the January record as the launch for A.",
    sql: `WITH launches AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY card_name ORDER BY issue_year, issue_month) AS n
  FROM monthly_cards_issued
)
SELECT card_name, issued_amount FROM launches WHERE n=1 ORDER BY issued_amount DESC;`
  },
  {
    key: "international-call-percentage",
    day: 17,
    source: "DataLemur",
    level: "Medium",
    company: "Verizon",
    title: "International Call Percentage",
    pattern: "Join twice",
    url: "https://datalemur.com/questions/international-call-percentage",
    goal: "What percentage of calls cross country borders? Round to one decimal.",
    schema: ["phone_calls(caller_id, receiver_id)","phone_info(caller_id, country_id)"],
    frames: [
      ["Callers 1 and 2 live in India. Caller 3 lives in Japan.",
       [["caller_id","receiver_id"],["1","2"],["2","3"],["3","1"]]],
      ["Join the same directory twice to look up both endpoints. Mark a mismatch as 1.",
       [["from","to","international"],["IN","IN","0"],["IN","JP","1"],["JP","IN","1"]]],
      ["Average the flags and multiply by 100. Two of three calls cross borders.",
       [["international_calls_pct"],["66.7"]]]
    ],
    trap: "Use receiver_id on the second join. Reusing caller_id compares a caller with themselves.",
    sql: `SELECT ROUND(100 * AVG(CASE WHEN a.country_id <> b.country_id THEN 1 ELSE 0 END), 1) AS international_calls_pct
FROM phone_calls p JOIN phone_info a ON a.caller_id = p.caller_id
JOIN phone_info b ON b.caller_id = p.receiver_id;`
  },
  {
    key: "uncategorized-calls-percentage",
    day: 17,
    source: "DataLemur",
    level: "Medium",
    company: "UnitedHealth",
    title: "Patient Support Analysis (Part 2)",
    pattern: "Missing categories",
    url: "https://datalemur.com/questions/uncategorized-calls-percentage",
    goal: "Find the percentage of support calls without a meaningful category. Round to one decimal.",
    schema: ["callers(case_id, call_category)"],
    frames: [
      ["An unknown category can be stored as n/a or left empty.",
       [["case_id","call_category"],["1","n/a"],["2","NULL"],["3","benefits"],["4","claims"]]],
      ["Normalize blanks with TRIM and convert NULL to an empty string. Flag missing categories.",
       [["case_id","missing"],["1","1"],["2","1"],["3","0"],["4","0"]]],
      ["Average over all four calls. Two are missing a category, or 50%.",
       [["uncategorised_call_pct"],["50.0"]]]
    ],
    trap: "COUNT(call_category) drops NULL calls from the denominator. Count every call.",
    sql: `SELECT ROUND(100 * AVG(CASE WHEN COALESCE(TRIM(call_category), '') IN ('','n/a')
 THEN 1 ELSE 0 END), 1) AS uncategorised_call_pct
FROM callers;`
  },
  {
    key: "user-retention",
    day: 17,
    source: "DataLemur",
    level: "Hard",
    company: "Facebook",
    title: "Active User Retention",
    pattern: "Monthly intersection",
    url: "https://datalemur.com/questions/user-retention",
    goal: "Count users active in both June and July 2022. Return July's month number and the count.",
    schema: ["user_actions(user_id, event_date, event_type)"],
    frames: [
      ["Each event is a sign-in, like or comment. Repeated actions are allowed.",
       [["user_id","event month"],["1","Jun"],["1","Jul"],["2","Jul"],["2","Jul"],["3","Jun"]]],
      ["Limit events to these two months. Group by user and count different months.",
       [["user_id","months"],["1","2"],["2","1"],["3","1"]]],
      ["Only user 1 spans both months. Count that group once.",
       [["month","monthly_active_users"],["7","1"]]]
    ],
    trap: "Two actions in July are insufficient. Include the year in the range so events from other years cannot qualify.",
    sql: `WITH retained AS (
  SELECT user_id FROM user_actions
  WHERE event_date >= '2022-06-01' AND event_date < '2022-08-01'
  GROUP BY user_id HAVING COUNT(DISTINCT DATE_TRUNC('month', event_date)) = 2
)
SELECT 7 AS month, COUNT(*) AS monthly_active_users FROM retained;`
  },
  {
    key: "yoy-growth-rate",
    day: 18,
    source: "DataLemur",
    level: "Hard",
    company: "Wayfair",
    title: "Y-on-Y Growth Rate",
    pattern: "Prior-year join",
    url: "https://datalemur.com/questions/yoy-growth-rate",
    goal: "Show annual spending per product, prior-year spending and percentage growth to two decimals. Order by year.",
    schema: ["user_transactions(product_id, transaction_date, spend)"],
    frames: [
      ["Product 8 has two transactions in 2022 and one in 2023.",
       [["year","spend"],["2022","20"],["2022","60"],["2023","100"]]],
      ["Aggregate before comparing. Match a product's annual total with its total exactly one year earlier.",
       [["year","total","prior"],["2022","80","NULL"],["2023","100","80"]]],
      ["Growth is (100 − 80) / 80 × 100. Keep the first year even when the comparison is unavailable.",
       [["year","product_id","curr_year_spend","prev_year_spend","yoy_rate"],["2022","8","80","NULL","NULL"],["2023","8","100","80","25.00"]]]
    ],
    trap: "A previous row can be two years old when data has gaps. NULLIF protects a zero denominator.",
    sql: `WITH annual AS (
  SELECT EXTRACT(YEAR FROM transaction_date) AS yr, product_id, SUM(spend) AS total
  FROM user_transactions GROUP BY 1, 2
)
SELECT a.yr AS year, a.product_id, a.total AS curr_year_spend, p.total AS prev_year_spend,
 ROUND(100.0 * (a.total - p.total) / NULLIF(p.total, 0), 2) AS yoy_rate
FROM annual a LEFT JOIN annual p ON p.product_id=a.product_id AND p.yr=a.yr-1
ORDER BY a.yr, a.product_id;`
  },
  {
    key: "prime-warehouse-storage",
    day: 18,
    source: "DataLemur",
    level: "Hard",
    company: "Amazon",
    title: "Maximize Prime Item Inventory",
    pattern: "Batch allocation",
    url: "https://datalemur.com/questions/prime-warehouse-storage",
    goal: "Fill 500000 square feet with whole batches. Maximize prime stock while keeping non-prime stock available. Return item counts.",
    schema: ["inventory(item_id, item_type, square_footage)"],
    frames: [
      ["A prime batch needs two items occupying 70000 and 50000 square feet. A non-prime batch needs one item.",
       [["type","area per batch","items"],["prime","120000","2"],["other","10000","1"]]],
      ["Reserve room for one non-prime batch. Floor 490000 / 120000 to four complete prime batches. Their actual footprint leaves 20000.",
       [["type","batches","area used"],["prime","4","480000"],["other","2","20000"]]],
      ["Multiply batch counts by items per batch. Print prime items first.",
       [["item_type","item_count"],["prime_eligible","8"],["not_prime","2"]]]
    ],
    trap: "A partial batch is unusable. Calculate remaining space from the original capacity so the reserved batch is counted once.",
    sql: `WITH sizes AS (
  SELECT item_type, SUM(square_footage) AS area, COUNT(*) AS n FROM inventory GROUP BY item_type
), allocation AS (
  SELECT p.n AS pn, o.n AS other_n, p.area AS pa, o.area AS oa,
         FLOOR((500000 - o.area) / p.area) AS batches
  FROM sizes p CROSS JOIN sizes o
  WHERE p.item_type='prime_eligible' AND o.item_type='not_prime'
)
SELECT 'prime_eligible' AS item_type, batches * pn AS item_count FROM allocation
UNION ALL
SELECT 'not_prime', FLOOR((500000 - batches * pa) / oa) * other_n FROM allocation;`
  },
  {
    key: "median-search-freq",
    day: 18,
    source: "DataLemur",
    level: "Hard",
    company: "Google",
    title: "Median Google Search Frequency",
    pattern: "Cumulative frequency",
    url: "https://datalemur.com/questions/median-search-freq",
    goal: "Find median searches per user from a frequency table, rounded to one decimal.",
    schema: ["search_frequency(searches, num_users)"],
    frames: [
      ["Six users are compressed into three buckets. The middle positions are 3 and 4.",
       [["searches","num_users"],["1","3"],["4","2"],["8","1"]]],
      ["A running sum gives each bucket's last position. Subtract its frequency to find the previous endpoint.",
       [["searches","positions"],["1","1–3"],["4","4–5"],["8","6"]]],
      ["Position 3 holds 1 and position 4 holds 4. Average the two middle values. If both are in one bucket its value alone suffices.",
       [["median"],["2.5"]]]
    ],
    trap: "The median of the three bucket labels ignores how many users each label represents.",
    sql: `WITH spans AS (
  SELECT *, SUM(num_users) OVER (ORDER BY searches) AS hi, SUM(num_users) OVER () AS n
  FROM search_frequency
)
SELECT ROUND(AVG(searches), 1) AS median FROM spans
WHERE hi >= FLOOR((n+1)/2.0) AND hi - num_users < FLOOR((n+2)/2.0);`
  },
  {
    key: "updated-status",
    day: 18,
    source: "DataLemur",
    level: "Hard",
    company: "Facebook",
    title: "Advertiser Status",
    pattern: "State transitions",
    url: "https://datalemur.com/questions/updated-status",
    goal: "Update the status of every existing advertiser based on today's payments, in user ID order.",
    schema: ["advertiser(user_id, status)","daily_pay(user_id, paid)"],
    frames: [
      ["Today's payment list contains B, C and an unrelated new payer D.",
       [["user_id","status"],["A","NEW"],["B","CHURN"],["C","EXISTING"]]],
      ["Start from the advertiser roster. Use a distinct payer list so repeated payments produce one match.",
       [["user","prior","paid"],["A","NEW","no"],["B","CHURN","yes"],["C","EXISTING","yes"]]],
      ["No payment means CHURN. A returning payer becomes RESURRECT. Any other paying advertiser becomes EXISTING.",
       [["user_id","new_status"],["A","CHURN"],["B","RESURRECT"],["C","EXISTING"]]]
    ],
    trap: "Starting from payments loses A. Check for missing payment first because a previously churned advertiser can still be inactive.",
    sql: `SELECT a.user_id, CASE WHEN p.user_id IS NULL THEN 'CHURN'
 WHEN a.status='CHURN' THEN 'RESURRECT' ELSE 'EXISTING' END AS new_status
FROM advertiser a LEFT JOIN (SELECT DISTINCT user_id FROM daily_pay) p ON p.user_id=a.user_id
ORDER BY a.user_id;`
  },
  {
    key: "consecutive-filing-years",
    day: 19,
    source: "DataLemur",
    level: "Hard",
    company: "Intuit",
    title: "Consecutive Filing Years",
    pattern: "Gaps and islands",
    url: "https://datalemur.com/questions/consecutive-filing-years",
    goal: "Find users who filed with a TurboTax product for three consecutive years or more. Return each ID once in order.",
    schema: ["tax_filings(user_id, filing_date, product)"],
    frames: [
      ["User 5 filed with TurboTax in 2020, 2021, 2022 and 2024. Another product was used in 2023.",
       [["year","product"],["2020","TurboTax A"],["2021","TurboTax B"],["2022","TurboTax A"],["2023","Other"],["2024","TurboTax B"]]],
      ["Keep TurboTax years only. Subtract the row position from each year. In a streak both numbers advance by one, keeping the difference constant.",
       [["year","position","difference"],["2020","1","2019"],["2021","2","2019"],["2022","3","2019"],["2024","4","2020"]]],
      ["Group by user and difference. The 2019 group has three filings, so user 5 qualifies.",
       [["user_id"],["5"]]]
    ],
    trap: "Filter products before numbering. An unrelated filing cannot bridge a gap.",
    sql: `WITH years AS (
  SELECT DISTINCT user_id, EXTRACT(YEAR FROM filing_date) AS yr
  FROM tax_filings WHERE product LIKE 'TurboTax%'
), runs AS (
  SELECT user_id, yr - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY yr) AS anchor FROM years
)
SELECT DISTINCT user_id FROM runs GROUP BY user_id, anchor HAVING COUNT(*) >= 3 ORDER BY user_id;`
  },
  {
    key: "pizzas-topping-cost",
    day: 19,
    source: "DataLemur",
    level: "Hard",
    company: "McKinsey",
    title: "3-Topping Pizzas",
    pattern: "Ordered self-joins",
    url: "https://datalemur.com/questions/pizzas-topping-cost",
    goal: "List every combination of three different toppings with its cost. Sort by decreasing cost, then alphabetically.",
    schema: ["pizza_toppings(topping_name, ingredient_cost)"],
    frames: [
      ["Use the same topping table for the first, second and third choices.",
       [["topping","cost"],["Basil","1"],["Corn","2"],["Olive","3"],["Tofu","4"]]],
      ["Require first < second < third alphabetically. This leaves one ordering per combination.",
       [["first","second","third"],["Basil","Corn","Olive"],["Basil","Corn","Tofu"],["Basil","Olive","Tofu"],["Corn","Olive","Tofu"]]],
      ["Join names with commas and add prices. Corn, Olive and Tofu cost 2 + 3 + 4.",
       [["pizza","total_cost"],["Corn,Olive,Tofu","9"],["Basil,Olive,Tofu","8"],["Basil,Corn,Tofu","7"],["Basil,Corn,Olive","6"]]]
    ],
    trap: "Testing only for unequal names creates six permutations for every pizza.",
    sql: `SELECT CONCAT_WS(',', a.topping_name, b.topping_name, c.topping_name) AS pizza,
 a.ingredient_cost + b.ingredient_cost + c.ingredient_cost AS total_cost
FROM pizza_toppings a JOIN pizza_toppings b ON a.topping_name < b.topping_name
JOIN pizza_toppings c ON b.topping_name < c.topping_name
ORDER BY total_cost DESC, pizza;`
  },
  {
    key: "repeated-payments",
    day: 19,
    source: "DataLemur",
    level: "Hard",
    company: "Stripe",
    title: "Repeated Payments",
    pattern: "Time differences",
    url: "https://datalemur.com/questions/repeated-payments",
    goal: "Count repeat charges within ten minutes for the same card, merchant and amount. Skip the first charge.",
    schema: ["transactions(transaction_id, merchant_id, credit_card_id, amount, transaction_timestamp)"],
    frames: [
      ["These charges share a merchant and card. The last amount differs.",
       [["time","amount"],["10:00","80"],["10:06","80"],["10:09","80"],["10:10","50"]]],
      ["Partition by all three keys. LAG retrieves the previous comparable payment time.",
       [["time","previous","gap minutes"],["10:00","NULL","NULL"],["10:06","10:00","6"],["10:09","10:06","3"],["10:10","NULL","NULL"]]],
      ["Only the second and third charges have a predecessor within ten minutes.",
       [["payment_count"],["2"]]]
    ],
    trap: "A pairwise join could count 10:09 twice because it is close to both earlier charges.",
    sql: `WITH charges AS (
  SELECT transaction_timestamp AS t, LAG(transaction_timestamp) OVER (
    PARTITION BY merchant_id, credit_card_id, amount ORDER BY transaction_timestamp, transaction_id
  ) AS prev FROM transactions
)
SELECT COUNT(*) AS payment_count FROM charges WHERE t - prev <= INTERVAL '10 minutes';`
  },
  {
    key: "reactivated-users",
    day: 20,
    source: "DataLemur",
    level: "Hard",
    company: "Facebook",
    title: "Reactivated Users",
    pattern: "Missing prior month",
    url: "https://datalemur.com/questions/reactivated-users",
    goal: "Count users per month who logged in during 2022 after missing the preceding month. Treat the first observed login as reactivation.",
    schema: ["user_logins(user_id, login_date)"],
    frames: [
      ["User 7 visited in March, April and June. June has two logins.",
       [["user","month"],["7","3"],["7","4"],["7","6"],["7","6"]]],
      ["Keep one row per user-month. Compare each month to the previous observed month for the user.",
       [["month","previous","reactivated"],["3","NULL","yes"],["4","3","no"],["6","4","yes"]]],
      ["Count qualifying users by month. April immediately follows March, while May has no login.",
       [["mth","reactivated_users"],["3","1"],["6","1"]]]
    ],
    trap: "A first observed month has no predecessor in this dataset. Include it explicitly under the exercise's assumption.",
    sql: `WITH active AS (
  SELECT DISTINCT user_id, EXTRACT(MONTH FROM login_date) AS mth FROM user_logins
), history AS (
  SELECT *, LAG(mth) OVER (PARTITION BY user_id ORDER BY mth) AS prev FROM active
)
SELECT mth, COUNT(*) AS reactivated_users FROM history
WHERE prev IS NULL OR mth > prev + 1 GROUP BY mth ORDER BY mth;`
  },
  {
    key: "senior-managers-reportees",
    day: 20,
    source: "DataLemur",
    level: "Hard",
    company: "Google",
    title: "Senior Managers",
    pattern: "Hierarchy joins",
    url: "https://datalemur.com/questions/senior-managers-reportees",
    goal: "Find managers directly supervising managers, excluding those with another such leader below them as a direct report. Count only manager-level direct reports.",
    schema: ["employees(emp_id, manager_id, manager_name)"],
    frames: [
      ["Bo supervises Ana. Cy supervises Bo and Dee. Eve supervises Cy.",
       [["employee","manager"],["Ana","Bo"],["Bo","Cy"],["Dee","Cy"],["Cy","Eve"]]],
      ["Make a set of managers, then keep reporting edges whose employee is in that set. This identifies leaders with manager reports.",
       [["leader","manager report"],["Cy","Bo"],["Eve","Cy"]]],
      ["Eve supervises Cy, who already leads a manager. Exclude Eve. Count Bo once under Cy. Dee has no reports.",
       [["manager_name","direct_reportees"],["Cy","1"]]]
    ],
    trap: "Joining through every subordinate can repeat a manager once per worker. Count distinct direct manager IDs.",
    sql: `WITH edges AS (
  SELECT DISTINCT emp_id, manager_id, manager_name FROM employees
  WHERE emp_id IN (SELECT manager_id FROM employees)
)
SELECT e.manager_name, COUNT(DISTINCT e.emp_id) AS direct_reportees FROM edges e
WHERE NOT EXISTS (
  SELECT 1 FROM edges child JOIN edges leader ON child.emp_id = leader.manager_id
  WHERE child.manager_id = e.manager_id
)
GROUP BY e.manager_id, e.manager_name ORDER BY direct_reportees DESC;`
  },
  {
    key: "total-utilization-time",
    day: 20,
    source: "DataLemur",
    level: "Hard",
    company: "Amazon",
    title: "Server Utilization Time",
    pattern: "Pair sessions",
    url: "https://datalemur.com/questions/total-utilization-time",
    goal: "Sum server uptime across all completed sessions and report whole days.",
    schema: ["server_utilization(server_id, status_time, session_status)"],
    frames: [
      ["Server A ran 14 hours and B ran 13. Both sessions finished on the same calendar day.",
       [["server","start","stop"],["A","01:00","15:00"],["B","02:00","15:00"]]],
      ["Order each server's alternating events by timestamp. LEAD pairs a start with its next stop. Convert elapsed time to seconds.",
       [["server","seconds"],["A","50400"],["B","46800"]]],
      ["Add 97200 seconds, divide by 86400 and round down. Overlapping servers both contribute.",
       [["total_uptime_days"],["1"]]]
    ],
    trap: "Rounding each server down first would produce zero. Keep the stop rows until after the window calculation.",
    sql: `WITH events AS (
  SELECT *, LEAD(status_time) OVER (PARTITION BY server_id ORDER BY status_time) AS next_time
  FROM server_utilization
)
SELECT FLOOR(SUM(EXTRACT(EPOCH FROM next_time - status_time)) / 86400) AS total_uptime_days
FROM events WHERE session_status = 'start';`
  }
];
