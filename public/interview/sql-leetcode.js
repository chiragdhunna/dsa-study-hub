// Each frame pairs a worked explanation with a miniature table (header first).
export const leetcode = [
  {
    key: "lc-1757",
    day: 1,
    source: "LeetCode",
    level: "Easy",
    title: "Recyclable and Low Fat Products",
    pattern: "AND",
    url: "https://leetcode.com/problems/recyclable-and-low-fat-products/",
    goal: "Which products are both low fat and recyclable? Return just their IDs.",
    schema: ["Products(product_id, low_fats, recyclable)"],
    frames: [
      ["FROM Products reads one row per product. Y means yes and N means no. Read across row 7 first. It passes the low-fat test but fails recycling.",
       [["product_id","low_fats","recyclable"],["7","Y","N"],["8","Y","Y"],["9","N","Y"],["10","Y","Y"]]],
      ["WHERE checks every row. AND requires two yes answers on that same row. Only 8 and 10 pass both tests.",
       [["product_id","low fat?","recyclable?","keep?"],["7","yes","no","no"],["8","yes","yes","yes"],["9","no","yes","no"],["10","yes","yes","yes"]]],
      ["SELECT names the columns you want to see. We used two flags to decide, but the question asks only for product_id.",
       [["product_id"],["8"],["10"]]]
    ],
    trap: "With OR, even 7 and 9 would pass. Put quotes around 'Y' because it is a text value. Leave column names unquoted.",
    sql: `SELECT product_id
FROM Products
WHERE low_fats = 'Y'
  AND recyclable = 'Y';`
  },
  {
    key: "lc-584",
    day: 1,
    source: "LeetCode",
    level: "Easy",
    title: "Find Customer Referee",
    pattern: "NULL and OR",
    url: "https://leetcode.com/problems/find-customer-referee/",
    goal: "List customers who were never referred by customer 2. Include customers who have no referee.",
    schema: ["Customer(id, name, referee_id)"],
    frames: [
      ["A missing referee is stored as NULL. Start by separating known numbers from missing values.",
       [["name","referee_id"],["Anu","2"],["Bo","7"],["Cy","NULL"]]],
      ["The comparison <> means different from. For Cy the answer is unknown, so add a second way to pass with IS NULL.",
       [["name","<> 2","IS NULL"],["Anu","no","no"],["Bo","yes","no"],["Cy","unknown","yes"]]],
      ["OR keeps a row if either test succeeds. Return the name for each surviving customer.",
       [["name"],["Bo"],["Cy"]]]
    ],
    trap: "WHERE keeps only true results. Writing = NULL never gives true, even when the cell is empty.",
    sql: `SELECT name
FROM Customer
WHERE referee_id <> 2 OR referee_id IS NULL;`
  },
  {
    key: "lc-595",
    day: 1,
    source: "LeetCode",
    level: "Easy",
    title: "Big Countries",
    pattern: "Inclusive thresholds",
    url: "https://leetcode.com/problems/big-countries/",
    goal: "Report name, population and area when area reaches 3 million km² or population reaches 25 million.",
    schema: ["World(name, population, area)"],
    frames: [
      ["Each row is a country. Compare each number with its own threshold.",
       [["name","population","area"],["A","900","3000000"],["B","26000000","800"],["C","500","600"]]],
      ["A is exactly on the area boundary. B passes on population alone. C misses both.",
       [["name","large area","large population"],["A","yes","no"],["B","no","yes"],["C","no","no"]]],
      ["OR keeps A and B. Select the three requested columns in order.",
       [["name","population","area"],["A","900","3000000"],["B","26000000","800"]]]
    ],
    trap: "Using > instead of >= loses a country exactly at the cutoff.",
    sql: `SELECT name, population, area
FROM World
WHERE area >= 3000000 OR population >= 25000000;`
  },
  {
    key: "lc-1148",
    day: 2,
    source: "LeetCode",
    level: "Easy",
    title: "Article Views I",
    pattern: "DISTINCT",
    url: "https://leetcode.com/problems/article-views-i/",
    goal: "Which authors viewed their own articles? Return each ID once, smallest first.",
    schema: ["Views(author_id, viewer_id)"],
    frames: [
      ["One record is a view. Compare the author and viewer inside each row.",
       [["author_id","viewer_id"],["8","8"],["2","7"],["3","3"],["8","8"]]],
      ["Equal IDs indicate self-views. Author 8 has two matching events.",
       [["author_id"],["8"],["3"],["8"]]],
      ["DISTINCT collapses duplicates. AS renames the output column and ORDER BY sorts it.",
       [["id"],["3"],["8"]]]
    ],
    trap: "Including the article in SELECT would keep multiple rows for an author who read several articles.",
    sql: `SELECT DISTINCT author_id AS id
FROM Views
WHERE author_id = viewer_id
ORDER BY id;`
  },
  {
    key: "lc-1683",
    day: 2,
    source: "LeetCode",
    level: "Easy",
    title: "Invalid Tweets",
    pattern: "Text length",
    url: "https://leetcode.com/problems/invalid-tweets/",
    goal: "Find tweet IDs whose content exceeds 15 characters.",
    schema: ["Tweets(tweet_id, content)"],
    frames: [
      ["Count every character, including spaces. The second message contains a space.",
       [["tweet_id","content"],["1","123456789012345"],["2","12345678 9012345"]]],
      ["CHAR_LENGTH produces one count per row. Compare that number with 15.",
       [["tweet_id","characters"],["1","15"],["2","16"]]],
      ["Only tweet 2 crosses the limit. Keep its ID.",
       [["tweet_id"],["2"]]]
    ],
    trap: "Exactly 15 is allowed. In MySQL LENGTH measures bytes, which can overcount multibyte characters.",
    sql: `SELECT tweet_id
FROM Tweets
WHERE CHAR_LENGTH(content) > 15;`
  },
  {
    key: "lc-1378",
    day: 3,
    source: "LeetCode",
    level: "Easy",
    title: "Replace Employee ID With The Unique Identifier",
    pattern: "LEFT JOIN",
    url: "https://leetcode.com/problems/replace-employee-id-with-the-unique-identifier/",
    goal: "Show every employee name alongside the assigned unique ID, even if it is missing.",
    schema: ["Employees(id, name)","EmployeeUNI(id, unique_id)"],
    frames: [
      ["Employees contains two people. EmployeeUNI has a mapping only for employee 1.",
       [["Employees.id","name"],["1","Li"],["2","Mo"]]],
      ["Match id on both sides. LEFT JOIN keeps Mo and supplies NULL for the missing mapping.",
       [["id","name","unique_id"],["1","Li","32"],["2","Mo","NULL"]]],
      ["Project the new identifier followed by the name. The original id served as the lookup key.",
       [["unique_id","name"],["32","Li"],["NULL","Mo"]]]
    ],
    trap: "An inner join would drop Mo. The short names e and u identify which table each column comes from.",
    sql: `SELECT u.unique_id, e.name
FROM Employees e
LEFT JOIN EmployeeUNI u ON u.id = e.id;`
  },
  {
    key: "lc-1068",
    day: 3,
    source: "LeetCode",
    level: "Easy",
    title: "Product Sales Analysis I",
    pattern: "Lookup join",
    url: "https://leetcode.com/problems/product-sales-analysis-i/",
    goal: "Attach the product name to each sale and return the year and price.",
    schema: ["Sales(product_id, year, price)","Product(product_id, product_name)"],
    frames: [
      ["Sales stores product IDs. The catalog maps product 5 to Tea and 8 to Rice.",
       [["product_id","year","price"],["5","2023","9"],["5","2024","11"],["8","2024","6"]]],
      ["For each sale look up the matching Product row by product_id. Both tea sales find the same name.",
       [["product_id","product_name"],["5","Tea"],["5","Tea"],["8","Rice"]]],
      ["Keep one row per sale. No totals are needed.",
       [["product_name","year","price"],["Tea","2023","9"],["Tea","2024","11"],["Rice","2024","6"]]]
    ],
    trap: "Joining by sale_id would compare unrelated identifiers. DISTINCT could erase legitimate repeated sales.",
    sql: `SELECT p.product_name, s.year, s.price
FROM Sales s
JOIN Product p ON p.product_id = s.product_id;`
  },
  {
    key: "lc-1581",
    day: 3,
    source: "LeetCode",
    level: "Easy",
    title: "Customer Who Visited but Did Not Make Any Transactions",
    pattern: "Anti-join",
    url: "https://leetcode.com/problems/customer-who-visited-but-did-not-make-any-transactions/",
    goal: "Count visits with no transaction for each customer who made such a visit.",
    schema: ["Visits(visit_id, customer_id)","Transactions(transaction_id, visit_id)"],
    frames: [
      ["Customer 4 came three times. Only visit 12 appears in Transactions.",
       [["visit_id","customer_id"],["11","4"],["12","4"],["13","4"]]],
      ["LEFT JOIN preserves all visits. A missing transaction ID means there was no purchase on that visit.",
       [["visit_id","transaction_id"],["11","NULL"],["12","90"],["13","NULL"]]],
      ["Keep the two NULL matches. GROUP BY collects visits for the same customer and COUNT(*) counts them.",
       [["customer_id","count_no_trans"],["4","2"]]]
    ],
    trap: "Join on visit_id. A purchase on visit 12 must not hide the two other visits.",
    sql: `SELECT v.customer_id, COUNT(*) AS count_no_trans
FROM Visits v
LEFT JOIN Transactions t ON t.visit_id = v.visit_id
WHERE t.transaction_id IS NULL
GROUP BY v.customer_id;`
  },
  {
    key: "lc-197",
    day: 3,
    source: "LeetCode",
    level: "Easy",
    title: "Rising Temperature",
    pattern: "Date self-join",
    url: "https://leetcode.com/problems/rising-temperature/",
    goal: "Return the IDs of days warmer than the previous calendar day.",
    schema: ["Weather(id, recordDate, temperature)"],
    frames: [
      ["January 3 has no reading. Treat today and yesterday as separate copies of Weather.",
       [["id","January day","temp"],["4","1","18"],["7","2","21"],["8","4","25"]]],
      ["Look up a date exactly one day earlier. Only January 2 has a match.",
       [["today","yesterday","change"],["2","1","+3"],["4","missing","unknown"]]],
      ["21 exceeds 18. Return the ID of the warmer reading.",
       [["id"],["7"]]]
    ],
    trap: "Consecutive IDs and consecutive records need not represent consecutive dates.",
    sql: `SELECT t.id
FROM Weather t
JOIN Weather y ON t.recordDate = DATE_ADD(y.recordDate, INTERVAL 1 DAY)
WHERE t.temperature > y.temperature;`
  },
  {
    key: "lc-1661",
    day: 4,
    source: "LeetCode",
    level: "Easy",
    title: "Average Time of Process per Machine",
    pattern: "Pair events",
    url: "https://leetcode.com/problems/average-time-of-process-per-machine/",
    goal: "Find the mean process duration per machine to three decimal places.",
    schema: ["Activity(machine_id, process_id, activity_type, timestamp)"],
    frames: [
      ["Machine 2 runs two processes. Each process has a start and end timestamp.",
       [["process","start","end"],["5","1.1","2.5"],["6","3.0","5.2"]]],
      ["Pair events with the same machine and process. Subtract the start from the end.",
       [["process","duration"],["5","1.4"],["6","2.2"]]],
      ["Group durations by machine. Their sum is 3.6, so the mean is 1.8.",
       [["machine_id","processing_time"],["2","1.800"]]]
    ],
    trap: "Matching only machine_id would pair starts with ends from unrelated processes.",
    sql: `SELECT s.machine_id, ROUND(AVG(e.timestamp - s.timestamp), 3) AS processing_time
FROM Activity s
JOIN Activity e ON e.machine_id = s.machine_id AND e.process_id = s.process_id
WHERE s.activity_type = 'start' AND e.activity_type = 'end'
GROUP BY s.machine_id;`
  },
  {
    key: "lc-577",
    day: 4,
    source: "LeetCode",
    level: "Easy",
    title: "Employee Bonus",
    pattern: "Missing matches",
    url: "https://leetcode.com/problems/employee-bonus/",
    goal: "Show employees with a bonus below 1000 or with no bonus record.",
    schema: ["Employee(empId, name)","Bonus(empId, bonus)"],
    frames: [
      ["Only employees 1 and 2 appear in Bonus. Their awards are 800 and 1000.",
       [["empId","name"],["1","Al"],["2","Bo"],["3","Cy"]]],
      ["Bring the bonus over with a left join. Cy gets NULL.",
       [["name","bonus"],["Al","800"],["Bo","1000"],["Cy","NULL"]]],
      ["Test the strict cutoff and keep missing values explicitly.",
       [["name","bonus"],["Al","800"],["Cy","NULL"]]]
    ],
    trap: "Putting bonus < 1000 in ON would make Bo look like someone with no bonus.",
    sql: `SELECT e.name, b.bonus
FROM Employee e
LEFT JOIN Bonus b ON b.empId = e.empId
WHERE b.bonus < 1000 OR b.bonus IS NULL;`
  },
  {
    key: "lc-1280",
    day: 4,
    source: "LeetCode",
    level: "Easy",
    title: "Students and Examinations",
    pattern: "CROSS JOIN",
    url: "https://leetcode.com/problems/students-and-examinations/",
    goal: "Count exam attempts for every student and subject combination, including zeroes. Sort by student and subject.",
    schema: ["Students(student_id, student_name)","Subjects(subject_name)","Examinations(student_id, subject_name)"],
    frames: [
      ["Students 1 and 2 can sit Art and Math. The exam log records only actual attempts.",
       [["student_id","subject_name"],["1","Art"],["1","Art"],["2","Math"]]],
      ["CROSS JOIN creates all four possibilities. Left join attempts on both keys to preserve empty combinations.",
       [["student","subject","matched exams"],["1","Art","2"],["1","Math","none"],["2","Art","none"],["2","Math","1"]]],
      ["Count non-null exam IDs per pair. Student 1 took Art twice and Math zero times.",
       [["student_id","student_name","subject_name","attended_exams"],["1","Ana","Art","2"],["1","Ana","Math","0"],["2","Ben","Art","0"],["2","Ben","Math","1"]]]
    ],
    trap: "COUNT(*) counts the placeholder left by a missing exam, incorrectly producing one attempt.",
    sql: `SELECT s.student_id, s.student_name, u.subject_name, COUNT(e.student_id) AS attended_exams
FROM Students s CROSS JOIN Subjects u
LEFT JOIN Examinations e ON e.student_id = s.student_id AND e.subject_name = u.subject_name
GROUP BY s.student_id, s.student_name, u.subject_name
ORDER BY s.student_id, u.subject_name;`
  },
  {
    key: "lc-570",
    day: 4,
    source: "LeetCode",
    level: "Medium",
    title: "Managers with at Least 5 Direct Reports",
    pattern: "HAVING",
    url: "https://leetcode.com/problems/managers-with-at-least-5-direct-reports/",
    goal: "List managers who directly supervise five or more employees.",
    schema: ["Employee(id, name, managerId)"],
    frames: [
      ["Each employee stores the id of their immediate manager. Manager 8 is Ana and 9 is Bo.",
       [["employee IDs","managerId"],["1–5","8"],["6–7","9"]]],
      ["Join workers to their manager. Group by manager ID and count the workers in each group.",
       [["manager","reports"],["Ana","5"],["Bo","2"]]],
      ["HAVING evaluates the finished counts. Ana reaches the threshold.",
       [["name"],["Ana"]]]
    ],
    trap: "Grouping only by name could combine two different managers. Indirect reports never enter the match.",
    sql: `SELECT m.name
FROM Employee m JOIN Employee w ON w.managerId = m.id
GROUP BY m.id, m.name
HAVING COUNT(*) >= 5;`
  },
  {
    key: "lc-1934",
    day: 4,
    source: "LeetCode",
    level: "Medium",
    title: "Confirmation Rate",
    pattern: "Conditional average",
    url: "https://leetcode.com/problems/confirmation-rate/",
    goal: "For every signup, return the fraction of requests confirmed, rounded to two decimals. Use zero for no requests.",
    schema: ["Signups(user_id)","Confirmations(user_id, action)"],
    frames: [
      ["User 1 requested twice. User 2 signed up but made no requests.",
       [["user_id","action"],["1","confirmed"],["1","timeout"]]],
      ["Keep signups on the left. Turn a confirmation into 1 and every other row, including the empty match, into 0.",
       [["user_id","score"],["1","1"],["1","0"],["2","0"]]],
      ["Average each user's scores. One success in two tries gives 0.50.",
       [["user_id","confirmation_rate"],["1","0.50"],["2","0.00"]]]
    ],
    trap: "Filtering the rows to confirmations before averaging would erase failures from the denominator.",
    sql: `SELECT s.user_id, ROUND(AVG(CASE WHEN c.action = 'confirmed' THEN 1 ELSE 0 END), 2) AS confirmation_rate
FROM Signups s LEFT JOIN Confirmations c ON c.user_id = s.user_id
GROUP BY s.user_id;`
  },
  {
    key: "lc-620",
    day: 5,
    source: "LeetCode",
    level: "Easy",
    title: "Not Boring Movies",
    pattern: "Modulo",
    url: "https://leetcode.com/problems/not-boring-movies/",
    goal: "Show movies with odd IDs whose description differs from boring. List the best ratings first.",
    schema: ["Cinema(id, movie, description, rating)"],
    frames: [
      ["Check each film's ID and description independently.",
       [["id","movie","description","rating"],["1","A","fun","7"],["2","B","fun","9"],["3","C","boring","6"],["5","D","smart","8"]]],
      ["MOD(id,2) gives the remainder after dividing by two. For positive odd IDs this is 1. Remove C too.",
       [["id","remainder","keep"],["1","1","yes"],["2","0","no"],["3","1","no"],["5","1","yes"]]],
      ["Sort the surviving rows by rating from highest to lowest.",
       [["id","movie","description","rating"],["5","D","smart","8"],["1","A","fun","7"]]]
    ],
    trap: "Apply both tests with AND. Sorting by ID would put A first.",
    sql: `SELECT *
FROM Cinema
WHERE MOD(id, 2) = 1 AND description <> 'boring'
ORDER BY rating DESC;`
  },
  {
    key: "lc-1251",
    day: 5,
    source: "LeetCode",
    level: "Easy",
    title: "Average Selling Price",
    pattern: "Weighted mean",
    url: "https://leetcode.com/problems/average-selling-price/",
    goal: "Compute revenue per unit for each product, rounded to two decimals. Unsold products get zero.",
    schema: ["Prices(product_id, start_date, end_date, price)","UnitsSold(product_id, purchase_date, units)"],
    frames: [
      ["For product 4, the price is 10 up to January 10 and 20 afterward. Purchases occur on two dates.",
       [["January day","units"],["5","3"],["12","1"]]],
      ["Find the price valid on each sale date. Multiply it by units to recover revenue.",
       [["price","units","revenue"],["10","3","30"],["20","1","20"]]],
      ["Divide total revenue 50 by 4 units. The lower price carries more weight.",
       [["product_id","average_price"],["4","12.50"]]]
    ],
    trap: "AVG(price) gives 15. COALESCE replaces a missing result with zero, and NULLIF avoids division by zero.",
    sql: `SELECT p.product_id,
       COALESCE(ROUND(SUM(p.price * u.units) / NULLIF(SUM(u.units), 0), 2), 0) AS average_price
FROM Prices p LEFT JOIN UnitsSold u ON p.product_id = u.product_id
 AND u.purchase_date BETWEEN p.start_date AND p.end_date
GROUP BY p.product_id;`
  },
  {
    key: "lc-1075",
    day: 5,
    source: "LeetCode",
    level: "Easy",
    title: "Project Employees I",
    pattern: "Average by group",
    url: "https://leetcode.com/problems/project-employees-i/",
    goal: "Find mean experience in years for the employees assigned to each project. Round to two decimals.",
    schema: ["Project(project_id, employee_id)","Employee(employee_id, experience_years)"],
    frames: [
      ["Employee 1 has two years of experience and employee 2 has five. One employee can work on several projects.",
       [["project_id","employee_id"],["9","1"],["9","2"],["8","2"]]],
      ["Join assignments to employees to attach experience to every assignment.",
       [["project_id","years"],["9","2"],["9","5"],["8","5"]]],
      ["Average within each project. Project 9 gets (2 + 5) / 2.",
       [["project_id","average_years"],["9","3.50"],["8","5.00"]]]
    ],
    trap: "AVG(DISTINCT experience_years) would give less weight to employees who share the same experience.",
    sql: `SELECT p.project_id, ROUND(AVG(e.experience_years), 2) AS average_years
FROM Project p JOIN Employee e ON e.employee_id = p.employee_id
GROUP BY p.project_id;`
  },
  {
    key: "lc-1633",
    day: 5,
    source: "LeetCode",
    level: "Easy",
    title: "Percentage of Users Attended a Contest",
    pattern: "Global denominator",
    url: "https://leetcode.com/problems/percentage-of-users-attended-a-contest/",
    goal: "Report each contest's registration percentage, highest first. Break ties by contest ID.",
    schema: ["Users(user_id)","Register(contest_id, user_id)"],
    frames: [
      ["There are four users in Users. Three of them registered for at least one contest.",
       [["contest_id","user_id"],["3","1"],["3","2"],["5","3"]]],
      ["Group registrations by contest. Obtain the same overall user count from a separate query.",
       [["contest","registrants","all users"],["3","2","4"],["5","1","4"]]],
      ["Divide each count by four, multiply by 100 and round to two decimals.",
       [["contest_id","percentage"],["3","50.00"],["5","25.00"]]]
    ],
    trap: "Counting users in Register would ignore user 4, who joined no contest.",
    sql: `SELECT contest_id, ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM Users), 2) AS percentage
FROM Register
GROUP BY contest_id
ORDER BY percentage DESC, contest_id;`
  },
  {
    key: "lc-1211",
    day: 6,
    source: "LeetCode",
    level: "Easy",
    title: "Queries Quality and Percentage",
    pattern: "Average of ratios",
    url: "https://leetcode.com/problems/queries-quality-and-percentage/",
    goal: "For each query name, average rating divided by position and report the percentage of ratings below 3. Round both to two decimals.",
    schema: ["Queries(query_name, rating, position)"],
    frames: [
      ["Two results belong to the search Tea. Earlier positions carry more weight.",
       [["query_name","rating","position"],["Tea","4","2"],["Tea","2","4"]]],
      ["Compute the ratio separately for each row. Flag a poor result with 1.",
       [["ratio","poor"],["2","0"],["0.5","1"]]],
      ["The mean ratio is 1.25. Half the results are poor, so the percentage is 50.",
       [["query_name","quality","poor_query_percentage"],["Tea","1.25","50.00"]]]
    ],
    trap: "SUM(rating) / SUM(position) would produce 1. Compute the ratio before averaging.",
    sql: `SELECT query_name, ROUND(AVG(rating / position), 2) AS quality,
       ROUND(100 * AVG(CASE WHEN rating < 3 THEN 1 ELSE 0 END), 2) AS poor_query_percentage
FROM Queries
GROUP BY query_name;`
  },
  {
    key: "lc-1193",
    day: 6,
    source: "LeetCode",
    level: "Medium",
    title: "Monthly Transactions I",
    pattern: "Conditional totals",
    url: "https://leetcode.com/problems/monthly-transactions-i/",
    goal: "By month and country, show all and approved transaction counts and amounts.",
    schema: ["Transactions(trans_date, country, state, amount)"],
    frames: [
      ["These transactions occur in India in January 2025.",
       [["day","state","amount"],["02","approved","70"],["14","declined","30"]]],
      ["Keep every row for the overall totals. For the two approved metrics, declined rows contribute zero.",
       [["all count","approved count","all amount","approved amount"],["1","1","70","70"],["1","0","30","0"]]],
      ["Add down each column within the year-month and country group.",
       [["month","country","trans_count","approved_count","trans_total_amount","approved_total_amount"],["2025-01","IN","2","1","100","70"]]]
    ],
    trap: "Keep the year in the date key so two Januaries never merge.",
    sql: `SELECT DATE_FORMAT(trans_date, '%Y-%m') AS month, country,
       COUNT(*) AS trans_count, SUM(state = 'approved') AS approved_count,
       SUM(amount) AS trans_total_amount,
       SUM(CASE WHEN state = 'approved' THEN amount ELSE 0 END) AS approved_total_amount
FROM Transactions
GROUP BY DATE_FORMAT(trans_date, '%Y-%m'), country;`
  },
  {
    key: "lc-1174",
    day: 6,
    source: "LeetCode",
    level: "Medium",
    title: "Immediate Food Delivery II",
    pattern: "First row per customer",
    url: "https://leetcode.com/problems/immediate-food-delivery-ii/",
    goal: "What percentage of customers wanted their first order delivered on the order date? Round to two decimals.",
    schema: ["Delivery(customer_id, order_date, customer_pref_delivery_date)"],
    frames: [
      ["Dates below are days in March. Customer 1 made two orders.",
       [["customer","ordered","requested"],["1","2","4"],["1","5","5"],["2","3","3"]]],
      ["ROW_NUMBER starts at 1 for each customer, in order of purchase. Only rows numbered 1 enter the calculation.",
       [["customer","first day","same day"],["1","2","0"],["2","3","1"]]],
      ["One of the two first orders was immediate. Convert the average of the flags to a percentage.",
       [["immediate_percentage"],["50.00"]]]
    ],
    trap: "Checking all orders instead would count the second purchase and produce 66.67%.",
    sql: `WITH first_orders AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date) AS rn
  FROM Delivery
)
SELECT ROUND(100 * AVG(order_date = customer_pref_delivery_date), 2) AS immediate_percentage
FROM first_orders WHERE rn = 1;`
  },
  {
    key: "lc-550",
    day: 6,
    source: "LeetCode",
    level: "Medium",
    title: "Game Play Analysis IV",
    pattern: "Next-day retention",
    url: "https://leetcode.com/problems/game-play-analysis-iv/",
    goal: "Find the fraction of players who returned exactly one day after their first login. Round to two decimals.",
    schema: ["Activity(player_id, event_date)"],
    frames: [
      ["The log shows days in July. Both players logged in twice.",
       [["player_id","day"],["1","3"],["1","4"],["2","4"],["2","6"]]],
      ["Find each minimum date and look for that player on the following date. A left join keeps the misses.",
       [["player","first","target","found"],["1","3","4","yes"],["2","4","5","no"]]],
      ["There is one matching player and two first logins. Divide the match count by all players.",
       [["fraction"],["0.50"]]]
    ],
    trap: "A second login at any time is too broad. Player 2 skipped the required day.",
    sql: `WITH starts AS (
  SELECT player_id, MIN(event_date) AS first_day FROM Activity GROUP BY player_id
)
SELECT ROUND(COUNT(a.player_id) / COUNT(*), 2) AS fraction
FROM starts s LEFT JOIN Activity a ON a.player_id = s.player_id
 AND a.event_date = DATE_ADD(s.first_day, INTERVAL 1 DAY);`
  },
  {
    key: "lc-2356",
    day: 7,
    source: "LeetCode",
    level: "Easy",
    title: "Number of Unique Subjects Taught by Each Teacher",
    pattern: "Distinct counts",
    url: "https://leetcode.com/problems/number-of-unique-subjects-taught-by-each-teacher/",
    goal: "Count how many different subjects each teacher teaches across all departments.",
    schema: ["Teacher(teacher_id, subject_id, dept_id)"],
    frames: [
      ["Teacher 3 teaches subject 8 in two departments.",
       [["teacher_id","subject_id","dept_id"],["3","8","1"],["3","8","2"],["3","9","1"]]],
      ["Group by teacher and remove repeated subject IDs inside the count.",
       [["teacher_id","distinct subject"],["3","8"],["3","9"]]],
      ["Two subjects remain for teacher 3.",
       [["teacher_id","cnt"],["3","2"]]]
    ],
    trap: "Counting assignments would give three. Grouping by department prevents deduplication across departments.",
    sql: `SELECT teacher_id, COUNT(DISTINCT subject_id) AS cnt
FROM Teacher
GROUP BY teacher_id;`
  },
  {
    key: "lc-1141",
    day: 7,
    source: "LeetCode",
    level: "Easy",
    title: "User Activity for the Past 30 Days I",
    pattern: "Date range",
    url: "https://leetcode.com/problems/user-activity-for-the-past-30-days-i/",
    goal: "Count unique active users per active date in the 30 days ending July 27, 2019, inclusive.",
    schema: ["Activity(user_id, activity_date)"],
    frames: [
      ["A user can generate several events in one day.",
       [["activity_date","user_id"],["2019-06-27","4"],["2019-06-28","4"],["2019-06-28","4"],["2019-07-27","2"]]],
      ["Include June 28 through July 27. Collapse repeated user IDs within a date.",
       [["date","user"],["2019-06-28","4"],["2019-07-27","2"]]],
      ["Each remaining day has one unique user. Days without activity have no group.",
       [["day","active_users"],["2019-06-28","1"],["2019-07-27","1"]]]
    ],
    trap: "Including June 27 would cover 31 days. The end date already counts as one day.",
    sql: `SELECT activity_date AS day, COUNT(DISTINCT user_id) AS active_users
FROM Activity
WHERE activity_date BETWEEN '2019-06-28' AND '2019-07-27'
GROUP BY activity_date;`
  },
  {
    key: "lc-1070",
    day: 7,
    source: "LeetCode",
    level: "Medium",
    title: "Product Sales Analysis III",
    pattern: "Earliest group",
    url: "https://leetcode.com/problems/product-sales-analysis-iii/",
    goal: "Return each sale made during its product's first year, including quantity and price.",
    schema: ["Sales(product_id, year, quantity, price)"],
    frames: [
      ["Product 7 had two sales in 2020 and another in 2022.",
       [["year","quantity","price"],["2020","3","9"],["2020","2","8"],["2022","6","7"]]],
      ["Find the minimum year once for each product. Use the pair as a lookup key.",
       [["product_id","first_year"],["7","2020"]]],
      ["Join on both keys. Both 2020 records match, so each contributes its own quantity and price.",
       [["product_id","first_year","quantity","price"],["7","2020","3","9"],["7","2020","2","8"]]]
    ],
    trap: "ROW_NUMBER = 1 would discard one of the first-year sales.",
    sql: `WITH firsts AS (
  SELECT product_id, MIN(year) AS first_year FROM Sales GROUP BY product_id
)
SELECT s.product_id, f.first_year, s.quantity, s.price
FROM Sales s JOIN firsts f ON s.product_id = f.product_id AND s.year = f.first_year;`
  },
  {
    key: "lc-596",
    day: 7,
    source: "LeetCode",
    level: "Easy",
    title: "Classes With at Least 5 Students",
    pattern: "Group threshold",
    url: "https://leetcode.com/problems/classes-with-at-least-5-students/",
    goal: "Find classes with five or more enrolled students.",
    schema: ["Courses(student, class)"],
    frames: [
      ["Each student-class pair is unique. Here are the rosters compressed into one line per class.",
       [["class","student IDs"],["Art","1 2 3 4 5"],["Math","1 2 3"]]],
      ["Group the enrollment rows by class and count each group.",
       [["class","students"],["Art","5"],["Math","3"]]],
      ["HAVING keeps the group that reaches five. Return only its class name.",
       [["class"],["Art"]]]
    ],
    trap: "WHERE runs before the count exists. Use HAVING for tests on a whole group.",
    sql: `SELECT class
FROM Courses
GROUP BY class
HAVING COUNT(*) >= 5;`
  },
  {
    key: "lc-1729",
    day: 8,
    source: "LeetCode",
    level: "Easy",
    title: "Find Followers Count",
    pattern: "Count relationships",
    url: "https://leetcode.com/problems/find-followers-count/",
    goal: "Report each user's follower count in increasing order of user ID.",
    schema: ["Followers(user_id, follower_id)"],
    frames: [
      ["Each edge points from a follower to an account.",
       [["user_id","follower_id"],["9","5"],["2","9"],["9","3"]]],
      ["Collect edges by the account being followed.",
       [["account","followers"],["9","5 and 3"],["2","9"]]],
      ["Count the rows per account and sort by account ID.",
       [["user_id","followers_count"],["2","1"],["9","2"]]]
    ],
    trap: "Grouping by follower_id would tell you how many accounts each follower follows.",
    sql: `SELECT user_id, COUNT(*) AS followers_count
FROM Followers
GROUP BY user_id ORDER BY user_id;`
  },
  {
    key: "lc-619",
    day: 8,
    source: "LeetCode",
    level: "Easy",
    title: "Biggest Single Number",
    pattern: "Aggregate a subset",
    url: "https://leetcode.com/problems/biggest-single-number/",
    goal: "Return the largest value that appears exactly once. Return one NULL if none qualifies.",
    schema: ["MyNumbers(num)"],
    frames: [
      ["Count occurrences before looking for the largest value.",
       [["num"],["8"],["8"],["5"],["2"]]],
      ["Group equal numbers and keep groups of size one. Both copies of 8 are excluded.",
       [["num","count"],["5","1"],["2","1"]]],
      ["MAX picks the larger survivor. With no survivors, a single aggregate still returns NULL.",
       [["num"],["5"]]]
    ],
    trap: "DISTINCT would keep one copy of 8 even though it appeared twice.",
    sql: `SELECT MAX(num) AS num
FROM (
  SELECT num FROM MyNumbers GROUP BY num HAVING COUNT(*) = 1
) singles;`
  },
  {
    key: "lc-1045",
    day: 8,
    source: "LeetCode",
    level: "Medium",
    title: "Customers Who Bought All Products",
    pattern: "Set coverage",
    url: "https://leetcode.com/problems/customers-who-bought-all-products/",
    goal: "Find customers who purchased every product in the catalog.",
    schema: ["Customer(customer_id, product_key)","Product(product_key)"],
    frames: [
      ["The catalog has keys 7 and 8. Customer 2 bought product 7 twice.",
       [["customer_id","product_key"],["1","7"],["1","8"],["2","7"],["2","7"]]],
      ["Count different keys for each buyer. A repeat cannot increase coverage.",
       [["buyer","different keys","catalog size"],["1","2","2"],["2","1","2"]]],
      ["Product keys reference the catalog. Equal counts therefore mean complete coverage.",
       [["customer_id"],["1"]]]
    ],
    trap: "COUNT(*) would also select customer 2, who never bought product 8.",
    sql: `SELECT customer_id
FROM Customer
GROUP BY customer_id
HAVING COUNT(DISTINCT product_key) = (SELECT COUNT(*) FROM Product);`
  },
  {
    key: "lc-1731",
    day: 8,
    source: "LeetCode",
    level: "Easy",
    title: "The Number of Employees Which Report to Each Employee",
    pattern: "Self-join and group",
    url: "https://leetcode.com/problems/the-number-of-employees-which-report-to-each-employee/",
    goal: "For each manager, report ID, name, number of direct reports and rounded average report age. Sort by manager ID.",
    schema: ["Employees(employee_id, name, reports_to, age)"],
    frames: [
      ["Eva manages Ben and Lee. Each worker holds their manager's ID.",
       [["id","name","reports_to","age"],["4","Eva","NULL","43"],["6","Ben","4","24"],["9","Lee","4","29"]]],
      ["Match worker.reports_to to manager.employee_id. Use the worker's age for both matches.",
       [["manager","worker","age"],["Eva","Ben","24"],["Eva","Lee","29"]]],
      ["Two workers average 26.5 years. Round to 27 and keep Eva's details.",
       [["employee_id","name","reports_count","average_age"],["4","Eva","2","27"]]]
    ],
    trap: "A manager's own age does not enter the calculation. An inner join excludes people without reports.",
    sql: `SELECT m.employee_id, m.name, COUNT(*) AS reports_count, ROUND(AVG(w.age)) AS average_age
FROM Employees m JOIN Employees w ON w.reports_to = m.employee_id
GROUP BY m.employee_id, m.name ORDER BY m.employee_id;`
  },
  {
    key: "lc-1789",
    day: 9,
    source: "LeetCode",
    level: "Easy",
    title: "Primary Department for Each Employee",
    pattern: "Two ways to qualify",
    url: "https://leetcode.com/problems/primary-department-for-each-employee/",
    goal: "Return the primary department for each employee. A sole department qualifies automatically.",
    schema: ["Employee(employee_id, department_id, primary_flag)"],
    frames: [
      ["Employee 1 belongs to just one department and has no Y flag.",
       [["employee_id","department_id","primary_flag"],["1","8","N"],["2","4","N"],["2","7","Y"]]],
      ["Count memberships within each employee without collapsing the rows. Look for a Y flag or a count of one.",
       [["employee","department","memberships","keep"],["1","8","1","yes"],["2","4","2","no"],["2","7","2","yes"]]],
      ["Select the surviving assignment for each person.",
       [["employee_id","department_id"],["1","8"],["2","7"]]]
    ],
    trap: "Filtering to Y before counting would lose every single-department employee.",
    sql: `WITH memberships AS (
  SELECT *, COUNT(*) OVER (PARTITION BY employee_id) AS n FROM Employee
)
SELECT employee_id, department_id
FROM memberships WHERE primary_flag = 'Y' OR n = 1;`
  },
  {
    key: "lc-610",
    day: 9,
    source: "LeetCode",
    level: "Easy",
    title: "Triangle Judgement",
    pattern: "CASE",
    url: "https://leetcode.com/problems/triangle-judgement/",
    goal: "Label each triple of side lengths Yes or No according to whether it forms a triangle.",
    schema: ["Triangle(x, y, z)"],
    frames: [
      ["Test whether the shorter sides together can span the longest one.",
       [["x","y","z"],["3","4","5"],["4","2","2"]]],
      ["The longest side can be any column. Check all three pair sums with strict inequalities.",
       [["sides","x+y>z","x+z>y","y+z>x"],["3 4 5","yes","yes","yes"],["4 2 2","yes","yes","no"]]],
      ["CASE assigns a label while preserving the original row.",
       [["x","y","z","triangle"],["3","4","5","Yes"],["4","2","2","No"]]]
    ],
    trap: "Equality leaves a flat line. A WHERE filter would drop the rows needing a No label.",
    sql: `SELECT x, y, z,
       CASE WHEN x+y > z AND x+z > y AND y+z > x THEN 'Yes' ELSE 'No' END AS triangle
FROM Triangle;`
  },
  {
    key: "lc-180",
    day: 9,
    source: "LeetCode",
    level: "Medium",
    title: "Consecutive Numbers",
    pattern: "Neighbor comparison",
    url: "https://leetcode.com/problems/consecutive-numbers/",
    goal: "Find values that occur in a run of at least three rows in log order. Report each value once.",
    schema: ["Logs(id, num)"],
    frames: [
      ["Order records by ID. The final 4 belongs to a different run.",
       [["id","num"],["1","4"],["2","4"],["3","4"],["4","6"],["5","4"]]],
      ["LAG looks back one row and LEAD looks forward one. Each interior row can be a middle candidate.",
       [["id","previous","current","next"],["2","4","4","4"],["3","4","4","6"],["4","4","6","4"]]],
      ["At ID 2 all three values match. DISTINCT prevents repeated answers for longer runs.",
       [["ConsecutiveNums"],["4"]]]
    ],
    trap: "Three appearances scattered across the log do not establish a run.",
    sql: `WITH neighbors AS (
  SELECT num, LAG(num) OVER (ORDER BY id) AS prev_num,
         LEAD(num) OVER (ORDER BY id) AS next_num FROM Logs
)
SELECT DISTINCT num AS ConsecutiveNums
FROM neighbors WHERE prev_num = num AND next_num = num;`
  },
  {
    key: "lc-1164",
    day: 9,
    source: "LeetCode",
    level: "Medium",
    title: "Product Price at a Given Date",
    pattern: "As-of lookup",
    url: "https://leetcode.com/problems/product-price-at-a-given-date/",
    goal: "Find each product's price on August 16, 2019. Before any change the price is 10.",
    schema: ["Products(product_id, new_price, change_date)"],
    frames: [
      ["Changes shown are in August 2019. Product 2 only changes after the cutoff.",
       [["product_id","day","new_price"],["1","12","20"],["1","16","13"],["2","17","50"]]],
      ["List all products first. For each product, search backward from the cutoff and take the latest eligible change.",
       [["product","latest eligible day","price"],["1","16","13"],["2","NULL","NULL"]]],
      ["COALESCE substitutes the starting price for a missing change.",
       [["product_id","price"],["1","13"],["2","10"]]]
    ],
    trap: "The highest price need not be the latest. Applying the cutoff to the product list would remove product 2.",
    sql: `SELECT p.product_id, COALESCE((
  SELECT c.new_price FROM Products c
  WHERE c.product_id = p.product_id AND c.change_date <= '2019-08-16'
  ORDER BY c.change_date DESC LIMIT 1
), 10) AS price
FROM (SELECT DISTINCT product_id FROM Products) p;`
  },
  {
    key: "lc-1204",
    day: 10,
    source: "LeetCode",
    level: "Medium",
    title: "Last Person to Fit in the Bus",
    pattern: "Running total",
    url: "https://leetcode.com/problems/last-person-to-fit-in-the-bus/",
    goal: "Find the last person who can board in turn order before the bus exceeds 1000 kg.",
    schema: ["Queue(turn, person_name, weight)"],
    frames: [
      ["People board in order. Nobody can skip ahead.",
       [["turn","person_name","weight"],["1","Ana","400"],["2","Bo","600"],["3","Cal","50"]]],
      ["A window sum adds each new weight to the previous total.",
       [["turn","total"],["1","400"],["2","1000"],["3","1050"]]],
      ["Keep totals at most 1000 and take the latest eligible turn. Exactly 1000 fits.",
       [["person_name"],["Bo"]]]
    ],
    trap: "Filtering by individual weight ignores the people already on the bus.",
    sql: `WITH line AS (
  SELECT person_name, turn, SUM(weight) OVER (ORDER BY turn) AS total FROM Queue
)
SELECT person_name FROM line WHERE total <= 1000
ORDER BY turn DESC LIMIT 1;`
  },
  {
    key: "lc-1907",
    day: 10,
    source: "LeetCode",
    level: "Medium",
    title: "Count Salary Categories",
    pattern: "Include empty groups",
    url: "https://leetcode.com/problems/count-salary-categories/",
    goal: "Count accounts below 20000, from 20000 to 50000 inclusive, and above 50000. Always show all three categories.",
    schema: ["Accounts(account_id, income)"],
    frames: [
      ["There are three accounts. Two incomes land at the boundaries.",
       [["income"],["16000"],["20000"],["50000"]]],
      ["Count each range separately. A scalar count over no matching rows still gives zero.",
       [["range","matches"],["< 20000","16000"],["20000–50000","20000 and 50000"],["> 50000","none"]]],
      ["UNION ALL stacks the three single-row results.",
       [["category","accounts_count"],["Low Salary","1"],["Average Salary","2"],["High Salary","0"]]]
    ],
    trap: "Grouping by a CASE expression alone cannot create a category that has no accounts.",
    sql: `SELECT 'Low Salary' AS category, COUNT(*) AS accounts_count FROM Accounts WHERE income < 20000
UNION ALL
SELECT 'Average Salary', COUNT(*) FROM Accounts WHERE income BETWEEN 20000 AND 50000
UNION ALL
SELECT 'High Salary', COUNT(*) FROM Accounts WHERE income > 50000;`
  },
  {
    key: "lc-1978",
    day: 10,
    source: "LeetCode",
    level: "Easy",
    title: "Employees Whose Manager Left the Company",
    pattern: "Missing parent",
    url: "https://leetcode.com/problems/employees-whose-manager-left-the-company/",
    goal: "Find employee IDs earning under 30000 whose assigned manager no longer exists. Sort IDs ascending.",
    schema: ["Employees(employee_id, manager_id, salary)"],
    frames: [
      ["The employee table currently contains only these IDs. Manager 9 has left.",
       [["employee_id","salary","manager_id"],["1","20000","9"],["2","21000","NULL"],["3","25000","2"]]],
      ["Look up each assigned manager. Exclude unassigned employees before testing absence.",
       [["employee","manager","still present"],["1","9","no"],["3","2","yes"]]],
      ["NOT EXISTS keeps employee 1 because no employee row has ID 9.",
       [["employee_id"],["1"]]]
    ],
    trap: "A NULL manager means no assigned manager. Handle that separately from a missing employee record.",
    sql: `SELECT e.employee_id FROM Employees e
WHERE e.salary < 30000 AND e.manager_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM Employees m WHERE m.employee_id = e.manager_id)
ORDER BY e.employee_id;`
  },
  {
    key: "lc-626",
    day: 10,
    source: "LeetCode",
    level: "Medium",
    title: "Exchange Seats",
    pattern: "Adjacent pairs",
    url: "https://leetcode.com/problems/exchange-seats/",
    goal: "Swap students in adjacent seats. Keep a final unpaired student in place and sort by seat.",
    schema: ["Seat(id, student)"],
    frames: [
      ["Seats are numbered continuously from 1.",
       [["id","student"],["1","Ana"],["2","Ben"],["3","Cy"]]],
      ["Even seats move back one. Odd seats advance only when a next seat exists.",
       [["student","old","new"],["Ana","1","2"],["Ben","2","1"],["Cy","3","3"]]],
      ["Order the computed seat numbers. Cy stays in seat 3.",
       [["id","student"],["1","Ben"],["2","Ana"],["3","Cy"]]]
    ],
    trap: "Moving every odd seat forward would invent a seat 4.",
    sql: `SELECT CASE WHEN MOD(id, 2) = 0 THEN id - 1
            WHEN id < (SELECT MAX(id) FROM Seat) THEN id + 1
            ELSE id END AS id, student
FROM Seat ORDER BY id;`
  },
  {
    key: "lc-1341",
    day: 11,
    source: "LeetCode",
    level: "Medium",
    title: "Movie Rating",
    pattern: "Independent rankings",
    url: "https://leetcode.com/problems/movie-rating/",
    goal: "Return the most prolific reviewer overall, then the movie with highest average rating in February 2020. Break ties alphabetically.",
    schema: ["Users(user_id, name)","Movies(movie_id, title)","MovieRating(user_id, movie_id, rating, created_at)"],
    frames: [
      ["Both reviewers rated two films. The first three ratings are in February 2020 and the fourth is in March.",
       [["user","movie","rating","month"],["Ana","A","4","Feb"],["Ben","A","2","Feb"],["Ben","B","5","Feb"],["Ana","B","1","Mar"]]],
      ["Count all reviews by user. Separately average only February ratings by movie.",
       [["candidate","metric","value"],["Ana","count","2"],["Ben","count","2"],["A","average","3"],["B","average","5"]]],
      ["Ana wins the count tie by name. B wins on average. Stack both answers in order.",
       [["results"],["Ana"],["B"]]]
    ],
    trap: "Applying the date filter to both rankings changes the reviewer contest. UNION ALL preserves two rows even if the names coincide.",
    sql: `(SELECT u.name AS results FROM Users u JOIN MovieRating r ON r.user_id = u.user_id
 GROUP BY u.user_id, u.name ORDER BY COUNT(*) DESC, u.name LIMIT 1)
UNION ALL
(SELECT m.title FROM Movies m JOIN MovieRating r ON r.movie_id = m.movie_id
 WHERE r.created_at >= '2020-02-01' AND r.created_at < '2020-03-01'
 GROUP BY m.movie_id, m.title ORDER BY AVG(r.rating) DESC, m.title LIMIT 1);`
  },
  {
    key: "lc-1321",
    day: 11,
    source: "LeetCode",
    level: "Medium",
    title: "Restaurant Growth",
    pattern: "Seven-day window",
    url: "https://leetcode.com/problems/restaurant-growth/",
    goal: "Return revenue and daily average for each complete seven-day window, ordered by its end date. Round averages to two decimals.",
    schema: ["Customer(visited_on, amount)"],
    frames: [
      ["January 1 has two visits. Each of the following seven days has one visit worth 10.",
       [["January day","amount"],["1","4"],["1","16"],["2–8","10 each"]]],
      ["Sum by day first. The problem guarantees daily visits, so seven daily rows span seven calendar days.",
       [["ending day","daily totals","window sum"],["7","20 + 6 × 10","80"],["8","7 × 10","70"]]],
      ["Exclude the first six partial windows. Divide the remaining sums by seven.",
       [["visited_on","amount","average_amount"],["2025-01-07","80","11.43"],["2025-01-08","70","10.00"]]]
    ],
    trap: "A frame over raw visits would count January 1 twice and drop a day from the window.",
    sql: `WITH daily AS (
  SELECT visited_on, SUM(amount) AS rev FROM Customer GROUP BY visited_on
), rolling AS (
  SELECT visited_on, SUM(rev) OVER w AS amount, COUNT(*) OVER w AS n
  FROM daily WINDOW w AS (ORDER BY visited_on ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)
)
SELECT visited_on, amount, ROUND(amount / 7, 2) AS average_amount
FROM rolling WHERE n = 7 ORDER BY visited_on;`
  },
  {
    key: "lc-602",
    day: 11,
    source: "LeetCode",
    level: "Medium",
    title: "Friend Requests II: Who Has the Most Friends",
    pattern: "Stack endpoints",
    url: "https://leetcode.com/problems/friend-requests-ii-who-has-the-most-friends/",
    goal: "Find the person with the most friends and their friend count. The winner is unique.",
    schema: ["RequestAccepted(requester_id, accepter_id)"],
    frames: [
      ["Each accepted request creates a friendship for both endpoints.",
       [["requester_id","accepter_id"],["1","4"],["4","8"],["3","4"]]],
      ["Stack requester and accepter IDs. Every appearance represents one friend.",
       [["source","IDs"],["requesters","1 4 3"],["accepters","4 8 4"]]],
      ["Group the combined IDs and take the largest count. Person 4 appears three times.",
       [["id","num"],["4","3"]]]
    ],
    trap: "UNION would remove repeated IDs, destroying the counts. Use UNION ALL.",
    sql: `WITH people AS (
  SELECT requester_id AS id FROM RequestAccepted
  UNION ALL
  SELECT accepter_id FROM RequestAccepted
)
SELECT id, COUNT(*) AS num FROM people
GROUP BY id ORDER BY num DESC LIMIT 1;`
  },
  {
    key: "lc-585",
    day: 11,
    source: "LeetCode",
    level: "Medium",
    title: "Investments in 2016",
    pattern: "Two independent counts",
    url: "https://leetcode.com/problems/investments-in-2016/",
    goal: "Sum 2016 investments for policies that share a 2015 value but have a unique location. Round to two decimals.",
    schema: ["Insurance(pid, tiv_2015, tiv_2016, lat, lon)"],
    frames: [
      ["Coordinates are abbreviated as places. Policies 1 and 2 share a prior amount. Policies 2 and 3 share a place.",
       [["pid","2015","place","2016"],["1","10","A","17"],["2","10","B","20"],["3","30","B","15"]]],
      ["Count rows separately by prior amount and by coordinate pair. Each window keeps every policy visible.",
       [["pid","same amount","same place"],["1","2","1"],["2","2","2"],["3","1","2"]]],
      ["Only policy 1 has a repeated amount and a unique location. Sum its 2016 value.",
       [["tiv_2016"],["17.00"]]]
    ],
    trap: "Both counts must see the full table. Filtering by amount first would make B appear unique.",
    sql: `WITH counts AS (
  SELECT tiv_2016, COUNT(*) OVER (PARTITION BY tiv_2015) AS matches_2015,
         COUNT(*) OVER (PARTITION BY lat, lon) AS at_location FROM Insurance
)
SELECT ROUND(SUM(tiv_2016), 2) AS tiv_2016
FROM counts WHERE matches_2015 > 1 AND at_location = 1;`
  },
  {
    key: "lc-185",
    day: 11,
    source: "LeetCode",
    level: "Hard",
    title: "Department Top Three Salaries",
    pattern: "DENSE_RANK",
    url: "https://leetcode.com/problems/department-top-three-salaries/",
    goal: "Show all employees whose salary belongs to the top three distinct pay levels in their department.",
    schema: ["Employee(name, salary, departmentId)","Department(id, name)"],
    frames: [
      ["These five employees all work in Sales. Two share the highest salary.",
       [["name","salary"],["Ana","90"],["Bo","90"],["Cy","80"],["Dee","70"],["Eli","60"]]],
      ["Partition by department and order pay descending. DENSE_RANK gives tied salaries one rank and never skips a level.",
       [["salary","rank"],["90","1"],["90","1"],["80","2"],["70","3"],["60","4"]]],
      ["Keep ranks 1 through 3 and attach department names. Four people qualify.",
       [["Department","Employee","Salary"],["Sales","Ana","90"],["Sales","Bo","90"],["Sales","Cy","80"],["Sales","Dee","70"]]]
    ],
    trap: "ROW_NUMBER would cap the answer at three people. RANK would leave a gap after the tie.",
    sql: `WITH ranked AS (
  SELECT *, DENSE_RANK() OVER (PARTITION BY departmentId ORDER BY salary DESC) AS tier
  FROM Employee
)
SELECT d.name AS Department, r.name AS Employee, r.salary AS Salary
FROM ranked r JOIN Department d ON d.id = r.departmentId
WHERE tier <= 3;`
  },
  {
    key: "lc-1667",
    day: 12,
    source: "LeetCode",
    level: "Easy",
    title: "Fix Names in a Table",
    pattern: "String slices",
    url: "https://leetcode.com/problems/fix-names-in-a-table/",
    goal: "Capitalize just the first character of each name. Sort by user ID.",
    schema: ["Users(user_id, name)"],
    frames: [
      ["Split the name after its first character. MySQL numbers string positions from 1.",
       [["user_id","name"],["2","mIRA"],["1","a"]]],
      ["Uppercase the first slice and lowercase everything from position 2 onward.",
       [["id","first","rest"],["2","M","ira"],["1","A","empty"]]],
      ["CONCAT rejoins the slices. A one-letter name has an empty tail.",
       [["user_id","name"],["1","A"],["2","Mira"]]]
    ],
    trap: "Starting the second slice at 1 would duplicate the first character.",
    sql: `SELECT user_id, CONCAT(UPPER(LEFT(name, 1)), LOWER(SUBSTRING(name, 2))) AS name
FROM Users ORDER BY user_id;`
  },
  {
    key: "lc-1527",
    day: 12,
    source: "LeetCode",
    level: "Easy",
    title: "Patients With a Condition",
    pattern: "Match a token prefix",
    url: "https://leetcode.com/problems/patients-with-a-condition/",
    goal: "Find patients with a condition code starting with DIAB1. Codes are separated by spaces.",
    schema: ["Patients(patient_id, patient_name, conditions)"],
    frames: [
      ["The prefix must begin a code. Inspect both the beginning of the field and spaces.",
       [["patient_id","patient_name","conditions"],["1","A","DIAB100"],["2","B","FLU DIAB12"],["3","C","XDIAB10"]]],
      ["LIKE uses % for any sequence of characters. One pattern covers the start and another covers a preceding space.",
       [["id","at start","after space"],["1","yes","no"],["2","no","yes"],["3","no","no"]]],
      ["Return all columns for the two valid matches.",
       [["patient_id","patient_name","conditions"],["1","A","DIAB100"],["2","B","FLU DIAB12"]]]
    ],
    trap: "A bare %DIAB1% also matches the middle of XDIAB10.",
    sql: `SELECT * FROM Patients
WHERE conditions LIKE 'DIAB1%' OR conditions LIKE '% DIAB1%';`
  },
  {
    key: "lc-196",
    day: 12,
    source: "LeetCode",
    level: "Easy",
    title: "Delete Duplicate Emails",
    pattern: "Self-join deletion",
    url: "https://leetcode.com/problems/delete-duplicate-emails/",
    goal: "Keep the smallest ID for every email by removing its later duplicates from Person.",
    schema: ["Person(id, email)"],
    frames: [
      ["Work on the challenge's sample table. IDs 2 and 9 share an address.",
       [["id","email"],["9","a@x.io"],["2","a@x.io"],["4","b@x.io"]]],
      ["Match each row to a smaller ID with the same email. Preview the target by replacing DELETE p with SELECT p.*.",
       [["remove","smaller match"],["9","2"]]],
      ["Only the larger ID is a deletion target. These are the rows remaining in the practice table.",
       [["id","email"],["2","a@x.io"],["4","b@x.io"]]]
    ],
    trap: "A SELECT alone cannot change the challenge table. Run this DELETE only in the practice environment.",
    sql: `DELETE p FROM Person p
JOIN Person earlier ON earlier.email = p.email AND earlier.id < p.id;`
  },
  {
    key: "lc-176",
    day: 12,
    source: "LeetCode",
    level: "Medium",
    title: "Second Highest Salary",
    pattern: "Nested maximum",
    url: "https://leetcode.com/problems/second-highest-salary/",
    goal: "Return one value for the second distinct salary, or NULL when there is no second level.",
    schema: ["Employee(id, salary)"],
    frames: [
      ["Two employees share the top salary.",
       [["salary"],["90"],["90"],["70"],["50"]]],
      ["Find the maximum 90 and exclude everything at that level.",
       [["salary below 90"],["70"],["50"]]],
      ["MAX of the remaining salaries is 70. If nothing remains the aggregate produces one NULL.",
       [["SecondHighestSalary"],["70"]]]
    ],
    trap: "An offset on raw salaries could pick the second copy of 90.",
    sql: `SELECT MAX(salary) AS SecondHighestSalary
FROM Employee
WHERE salary < (SELECT MAX(salary) FROM Employee);`
  },
  {
    key: "lc-1484",
    day: 12,
    source: "LeetCode",
    level: "Easy",
    title: "Group Sold Products By The Date",
    pattern: "Ordered aggregation",
    url: "https://leetcode.com/problems/group-sold-products-by-the-date/",
    goal: "For each date, count unique products and join their names alphabetically with commas. Sort dates ascending.",
    schema: ["Activities(sell_date, product)"],
    frames: [
      ["Tea sold twice on the same day.",
       [["sell_date","product"],["2025-03-01","Tea"],["2025-03-01","Apple"],["2025-03-01","Tea"]]],
      ["Inside each day, remove duplicate names and sort the remaining names.",
       [["position","product"],["1","Apple"],["2","Tea"]]],
      ["COUNT gives the number of names. GROUP_CONCAT builds one text cell from the sorted list.",
       [["sell_date","num_sold","products"],["2025-03-01","2","Apple,Tea"]]]
    ],
    trap: "ORDER BY outside GROUP_CONCAT sorts the days. The order inside controls the names.",
    sql: `SELECT sell_date, COUNT(DISTINCT product) AS num_sold,
       GROUP_CONCAT(DISTINCT product ORDER BY product SEPARATOR ',') AS products
FROM Activities GROUP BY sell_date ORDER BY sell_date;`
  },
  {
    key: "lc-1327",
    day: 12,
    source: "LeetCode",
    level: "Easy",
    title: "List the Products Ordered in a Period",
    pattern: "Filter then sum",
    url: "https://leetcode.com/problems/list-the-products-ordered-in-a-period/",
    goal: "Show product names and total units when at least 100 units were ordered in February 2020.",
    schema: ["Products(product_id, product_name)","Orders(product_id, order_date, unit)"],
    frames: [
      ["Product 4 is Tea. February 2020 includes a leap day.",
       [["product_id","order_date","unit"],["4","2020-02-03","40"],["4","2020-02-29","60"],["4","2020-03-01","20"]]],
      ["Keep dates from February 1 up to but excluding March 1. Join to Products for names.",
       [["product","units"],["Tea","40"],["Tea","60"]]],
      ["Group by product and test the total with HAVING. Neither order was large alone, yet together they qualify.",
       [["product_name","unit"],["Tea","100"]]]
    ],
    trap: "A row filter of unit >= 100 would lose both purchases.",
    sql: `SELECT p.product_name, SUM(o.unit) AS unit
FROM Products p JOIN Orders o ON o.product_id = p.product_id
WHERE o.order_date >= '2020-02-01' AND o.order_date < '2020-03-01'
GROUP BY p.product_id, p.product_name HAVING SUM(o.unit) >= 100;`
  },
  {
    key: "lc-1517",
    day: 12,
    source: "LeetCode",
    level: "Easy",
    title: "Find Users With Valid E-Mails",
    pattern: "Anchored regular expression",
    url: "https://leetcode.com/problems/find-users-with-valid-e-mails/",
    goal: "Find addresses starting with a letter, followed by letters, digits, dots, underscores or hyphens, and ending exactly in @leetcode.com.",
    schema: ["Users(user_id, name, mail)"],
    frames: [
      ["Inspect the first character separately from the rest of each address.",
       [["user_id","name","mail"],["1","A","a.b-2@leetcode.com"],["2","B","2a@leetcode.com"],["3","C","c@leetcodeXcom"]]],
      ["The ^ anchor forces a letter at the start. The next character class may repeat zero or more times. [.] requires a literal dot.",
       [["id","starts with letter","domain matches"],["1","yes","yes"],["2","no","yes"],["3","yes","no"]]],
      ["The $ anchor prevents additional text after the domain. The c flag makes matching case-sensitive.",
       [["user_id","name","mail"],["1","A","a.b-2@leetcode.com"]]]
    ],
    trap: "An unescaped dot in a regular expression also accepts X. This pattern enforces the challenge's specific rules.",
    sql: `SELECT * FROM Users
WHERE REGEXP_LIKE(mail, '^[A-Za-z][A-Za-z0-9_.-]*@leetcode[.]com$', 'c');`
  }
];
