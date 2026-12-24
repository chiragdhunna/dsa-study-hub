// Each frame pairs a worked explanation with a miniature table (header first).
export const advanced = [
  {
    key: "10064-highest-energy-consumption",
    day: 21,
    source: "StrataScratch",
    level: "Medium",
    title: "Highest Energy Consumption",
    pattern: "CTEs and UNION ALL",
    url: "https://platform.stratascratch.com/coding/10064-highest-energy-consumption",
    goal: "Find every date tied for the highest combined energy consumption across three regions.",
    schema: ["fb_eu_energy(recorded_date, consumption)","fb_asia_energy(recorded_date, consumption)","fb_na_energy(recorded_date, consumption)"],
    frames: [
      ["Each region stores its own readings. These two June dates show the three tables side by side.",
       [["day","EU","Asia","NA"],["1","20","20","15"],["2","18","12","10"]]],
      ["Stack the regional records with UNION ALL. In a second named query, group by date and sum all readings.",
       [["day","total"],["1","55"],["2","40"]]],
      ["Compare each daily total with the overall maximum. Only June 1 reaches 55.",
       [["recorded_date","total_energy"],["Jun 1","55"]]]
    ],
    trap: "UNION would erase one of the two identical 20 readings. A CTE gives the combined data a name so you can test each stage.",
    sql: `WITH regions AS (
  SELECT recorded_date, consumption FROM fb_eu_energy
  UNION ALL SELECT recorded_date, consumption FROM fb_asia_energy
  UNION ALL SELECT recorded_date, consumption FROM fb_na_energy
), daily AS (
  SELECT recorded_date, SUM(consumption) AS total_energy FROM regions GROUP BY recorded_date
)
SELECT * FROM daily WHERE total_energy = (SELECT MAX(total_energy) FROM daily);`
  },
  {
    key: "9897-highest-salary-in-department",
    day: 22,
    source: "StrataScratch",
    level: "Medium",
    title: "Highest Salary In Department",
    pattern: "Keep tied winners",
    url: "https://platform.stratascratch.com/coding/9897-highest-salary-in-department",
    goal: "Return the department, first name and salary for every top earner in their department.",
    schema: ["employee(department, first_name, salary)"],
    frames: [
      ["A tie in one department should leave both names visible.",
       [["department","first_name","salary"],["IT","Ada","90"],["IT","Jo","90"],["IT","Mo","70"],["HR","Li","60"]]],
      ["Restart the ranking in each department. RANK assigns both IT leaders first place.",
       [["name","department rank"],["Ada","1"],["Jo","1"],["Mo","3"],["Li","1"]]],
      ["Select every employee whose rank is 1. Li qualifies even with a lower salary than all IT employees.",
       [["department","first_name","salary"],["IT","Ada","90"],["IT","Jo","90"],["HR","Li","60"]]]
    ],
    trap: "Using one overall maximum would miss HR. Adding names inside the ranking would break salary ties.",
    sql: `WITH ranked AS (
  SELECT department, first_name, salary,
    RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS pos
  FROM employee
)
SELECT department, first_name, salary FROM ranked WHERE pos = 1;`
  },
  {
    key: "sql-projects",
    day: 23,
    source: "HackerRank",
    level: "Medium",
    title: "SQL Project Planning",
    pattern: "Gaps and islands",
    url: "https://www.hackerrank.com/challenges/sql-projects/problem",
    goal: "Merge consecutive one-day tasks into projects. Sort by duration, then by earliest start.",
    schema: ["Projects(Start_Date, End_Date)"],
    frames: [
      ["One task ends exactly when the next begins. March 3 to March 5 is a gap.",
       [["start","end"],["Mar 1","Mar 2"],["Mar 2","Mar 3"],["Mar 5","Mar 6"]]],
      ["A project starts where no task ends. A project ends where no task starts. Match each start to its nearest later end.",
       [["start","eligible ends","nearest"],["Mar 1","Mar 3 or Mar 6","Mar 3"],["Mar 5","Mar 6","Mar 6"]]],
      ["The one-day project comes before the two-day project.",
       [["Start_Date","End_Date"],["Mar 5","Mar 6"],["Mar 1","Mar 3"]]]
    ],
    trap: "Taking the latest possible end would merge unrelated projects across a gap.",
    sql: `SELECT a.Start_Date, MIN(b.End_Date) AS End_Date
FROM Projects a JOIN Projects b ON b.End_Date > a.Start_Date
WHERE NOT EXISTS (SELECT 1 FROM Projects p WHERE p.End_Date = a.Start_Date)
  AND NOT EXISTS (SELECT 1 FROM Projects p WHERE p.Start_Date = b.End_Date)
GROUP BY a.Start_Date
ORDER BY DATEDIFF(MIN(b.End_Date), a.Start_Date), a.Start_Date;`
  },
  {
    key: "lc-1308",
    day: 24,
    source: "LeetCode",
    level: "Medium",
    premium: true,
    title: "Running Total for Different Genders",
    pattern: "Running totals",
    url: "https://leetcode.com/problems/running-total-for-different-genders/",
    goal: "Calculate the cumulative score through each day separately for each gender. Sort by gender and date.",
    schema: ["Scores(gender, day, score_points)"],
    frames: [
      ["Scores for two groups arrive interleaved. Each group has at most one score per day.",
       [["gender","day","score_points"],["F","May 1","5"],["M","May 1","9"],["F","May 2","4"]]],
      ["Partition by gender. Starting at the earliest date in each group, add each row to the total so far.",
       [["group","day","calculation"],["F","May 1","5"],["F","May 2","5 + 4"],["M","May 1","9"]]],
      ["The F total reaches 9 on May 2. M starts independently at 9.",
       [["gender","day","total"],["F","May 1","5"],["F","May 2","9"],["M","May 1","9"]]]
    ],
    trap: "GROUP BY would collapse the rows. A window keeps each day visible and controls which earlier scores enter its sum.",
    sql: `SELECT gender, day, SUM(score_points) OVER (
  PARTITION BY gender ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
) AS total
FROM Scores ORDER BY gender, day;`
  },
  {
    key: "placements",
    day: 25,
    source: "HackerRank",
    level: "Medium",
    title: "Placements",
    pattern: "Multiple joins",
    url: "https://www.hackerrank.com/challenges/placements/problem",
    goal: "List students whose best friend received a higher offer, ordered by the friend's offer from low to high.",
    schema: ["Students(ID, Name)","Friends(ID, Friend_ID)","Packages(ID, Salary)"],
    frames: [
      ["Offers for Ana, Ben and Cy are 4, 8 and 6. The friendship table points from each student to a best friend.",
       [["student","friend"],["Ana","Cy"],["Ben","Ana"],["Cy","Ben"]]],
      ["Join Packages once for the student's salary and again for the friend's salary. Compare the two numbers on the same row.",
       [["student","own","friend"],["Ana","4","6"],["Ben","8","4"],["Cy","6","8"]]],
      ["Ana and Cy qualify. Sort by the friend offers 6 and 8 and return the students' names.",
       [["Name"],["Ana"],["Cy"]]]
    ],
    trap: "Keep the friend's ID for the second salary lookup. Returning the friend's name would answer the opposite question.",
    sql: `SELECT s.Name
FROM Students s JOIN Friends f ON f.ID = s.ID
JOIN Packages own_offer ON own_offer.ID = s.ID
JOIN Packages friend_offer ON friend_offer.ID = f.Friend_ID
WHERE friend_offer.Salary > own_offer.Salary
ORDER BY friend_offer.Salary;`
  }
];
