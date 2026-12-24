// Focus on a few source rows, work through the pattern, then show the full result.
export const labExamples = [
  [
    ["Start with orders. Each row is one purchase. Read status, amount and day before choosing the columns to display.",[["id","customer_id","day","amount","status"],[11,1,"2026-01-01",60,"paid"],[12,1,"2026-01-02",40,"paid"],[13,2,"2026-01-02",100,"paid"],[14,2,"2026-01-02",70,"cancelled"],[16,4,"2026-01-04",90,"cancelled"],[20,5,"2026-01-05",80,"paid"],[22,2,"2026-02-01",50,"paid"]]],
    ["Keep paid orders worth at least 50. January starts on January 1 and stops just before February 1. Order 12 is too small, 14 and 16 were cancelled and 22 is in February.",[["id","amount","decision"],["11","60","keep"],["12","40","too small"],["13","100","keep"],["14","70","cancelled"],["16","90","cancelled"],["20","80","keep"],["22","50","too late"]]],
    ["SELECT just id and amount. DESC puts 100 before 80 before 60. If two amounts tie, the lower id comes first.",[["id","amount"],[13,100],[20,80],[11,60]]]
  ],
  [
    ["Read city for every customer. Noor has no recorded value.",[["id","name","city","joined"],[1,"Asha","Delhi","2026-01-01"],[2,"Ravi","Pune","2026-01-01"],[3,"Mina","Pune","2026-01-02"],[4,"Dev","Delhi","2026-01-03"],[5,"Noor",null,"2026-01-04"],[6,"Asha","Delhi","2026-01-04"]]],
    ["IS NULL tests for missing data directly. A comparison using = NULL would give unknown.",[["name","city missing"],["Dev","no"],["Noor","yes"],["Asha","no"]]],
    ["Return only Noor's ID and name. Empty text would be a different value.",[["id","name"],[5,"Noor"]]]
  ],
  [
    ["Customer 1 has three payments. Customer 2 has a cancelled order as well as two payments.",[["id","customer_id","day","amount","status"],[11,1,"2026-01-01",60,"paid"],[12,1,"2026-01-02",40,"paid"],[13,2,"2026-01-02",100,"paid"],[14,2,"2026-01-02",70,"cancelled"],[18,1,"2026-01-03",20,"paid"],[22,2,"2026-02-01",50,"paid"]]],
    ["Remove cancelled rows before counting. Collect each buyer's paid amounts in one group.",[["buyer","paid amounts"],["1","60 + 40 + 20"],["2","100 + 50"],["3","30 + 30 + 40"],["5","80 + 40"]]],
    ["HAVING checks that a group has at least two rows. COUNT and SUM report the size and value of each surviving group.",[["customer_id","paid_count","total"],[1,3,120],[2,2,150],[3,3,100],[5,2,120]]]
  ],
  [
    ["Look at January 2. It has three orders, including one cancellation.",[["id","customer_id","day","amount","status"],[12,1,"2026-01-02",40,"paid"],[13,2,"2026-01-02",100,"paid"],[14,2,"2026-01-02",70,"cancelled"]]],
    ["Assign each paid order a one and each cancellation a zero. Keep all three rows.",[["id","score"],["12","1"],["13","1"],["14","0"]]],
    ["January 2 averages 2/3. Multiply by 100 and round to get 66.7. Apply the same calculation to every day.",[["day","paid_pct"],["2026-01-01",100],["2026-01-02",66.7],["2026-01-03",100],["2026-01-04",50],["2026-01-05",100],["2026-02-01",100]]]
  ],
  [
    ["Start with all customers. There are two people called Asha.",[["id","name","city","joined"],[1,"Asha","Delhi","2026-01-01"],[2,"Ravi","Pune","2026-01-01"],[3,"Mina","Pune","2026-01-02"],[4,"Dev","Delhi","2026-01-03"],[5,"Noor",null,"2026-01-04"],[6,"Asha","Delhi","2026-01-04"]]],
    ["Match only paid orders in the join. Dev has only a cancellation and customer 6 has no orders. Both get an empty match.",[["id","paid amounts"],["1","60 + 40 + 20"],["4","NULL"],["6","NULL"]]],
    ["SUM combines payments by ID. COALESCE turns a missing sum into zero for Dev and the second Asha.",[["id","name","total"],[1,"Asha",120],[2,"Ravi",150],[3,"Mina",100],[4,"Dev",0],[5,"Noor",120],[6,"Asha",0]]]
  ],
  [
    ["A person can have orders without ever paying. Dev is the example.",[["id","name","city","joined"],[1,"Asha","Delhi","2026-01-01"],[2,"Ravi","Pune","2026-01-01"],[3,"Mina","Pune","2026-01-02"],[4,"Dev","Delhi","2026-01-03"],[5,"Noor",null,"2026-01-04"],[6,"Asha","Delhi","2026-01-04"]]],
    ["For each customer ask whether a paid order exists. Only a paid match disqualifies a customer.",[["customer","any paid row"],["1","yes"],["2","yes"],["3","yes"],["4","no"],["5","yes"],["6","no"]]],
    ["NOT EXISTS keeps Dev and Asha. They qualify for different reasons.",[["id","name"],[4,"Dev"],[6,"Asha"]]]
  ],
  [
    ["First remove unknown cities. Keep all other residents, including those without purchases.",[["id","name","city","joined"],[1,"Asha","Delhi","2026-01-01"],[2,"Ravi","Pune","2026-01-01"],[3,"Mina","Pune","2026-01-02"],[4,"Dev","Delhi","2026-01-03"],[5,"Noor",null,"2026-01-04"],[6,"Asha","Delhi","2026-01-04"]]],
    ["For each city, look at buyer IDs on matching paid orders. Pune has five payments from only two people.",[["city","buyer IDs"],["Delhi","1 1 1"],["Pune","2 2 3 3 3"]]],
    ["Count distinct buyer IDs and count every matched order ID. NULL placeholders contribute to neither measure.",[["city","buyers","paid_orders"],["Delhi",1,3],["Pune",2,5]]]
  ],
  [
    ["Think of the same city list twice, once for each member of a pair.",[["id","name","city","joined"],[1,"Asha","Delhi","2026-01-01"],[2,"Ravi","Pune","2026-01-01"],[3,"Mina","Pune","2026-01-02"],[4,"Dev","Delhi","2026-01-03"],[5,"Noor",null,"2026-01-04"],[6,"Asha","Delhi","2026-01-04"]]],
    ["Combine residents within the same city. Require the first ID to be smaller to eliminate self-pairs and reversals.",[["candidate","decision"],["1 and 1","self"],["1 and 4","keep"],["4 and 1","reverse"],["2 and 3","keep"]]],
    ["Delhi contributes three pairs and Pune contributes one. Noor's unknown city cannot match.",[["id","id"],[1,4],[1,6],[2,3],[4,6]]]
  ],
  [
    ["The largest paid order is 100. The order worth 90 was cancelled.",[["id","customer_id","day","amount","status"],[11,1,"2026-01-01",60,"paid"],[13,2,"2026-01-02",100,"paid"],[16,4,"2026-01-04",90,"cancelled"],[20,5,"2026-01-05",80,"paid"]]],
    ["Exclude cancelled purchases and all amounts equal to the maximum paid amount.",[["remaining levels"],["80"],["60"],["50"],["40"],["30"],["20"]]],
    ["MAX of the remaining values is 80. The same aggregate returns NULL if no lower level exists.",[["second_amount"],[80]]]
  ],
  [
    ["Turn many orders into one total per paying customer. Customer 1 spent 120 and customer 2 spent 150.",[["id","customer_id","day","amount","status"],[11,1,"2026-01-01",60,"paid"],[12,1,"2026-01-02",40,"paid"],[13,2,"2026-01-02",100,"paid"],[18,1,"2026-01-03",20,"paid"],[22,2,"2026-02-01",50,"paid"]]],
    ["The four buyer totals sum to 490. Divide by four buyers to get 122.5.",[["customer","total"],["1","120"],["2","150"],["3","100"],["5","120"]]],
    ["Only customer 2 beats 122.5. Using the average order value would answer a different question.",[["customer_id","total"],[2,150]]]
  ],
  [
    ["Customers 2 and 4 each have a cancellation. Check which also paid.",[["id","customer_id","day","amount","status"],[13,2,"2026-01-02",100,"paid"],[14,2,"2026-01-02",70,"cancelled"],[16,4,"2026-01-04",90,"cancelled"],[22,2,"2026-02-01",50,"paid"]]],
    ["Build two sets of IDs. An intersection keeps IDs present on both sides.",[["status","customer IDs"],["paid","1 2 3 5"],["cancelled","2 4"]]],
    ["Only customer 2 appears in both sets. INTERSECT removes duplicates.",[["customer_id"],[2]]]
  ],
  [
    ["Combine each customer's paid amounts first. A single expensive order need not win.",[["id","customer_id","day","amount","status"],[11,1,"2026-01-01",60,"paid"],[12,1,"2026-01-02",40,"paid"],[13,2,"2026-01-02",100,"paid"],[18,1,"2026-01-03",20,"paid"],[22,2,"2026-02-01",50,"paid"]]],
    ["Find the largest buyer total in the grouped data.",[["buyer","total"],["1","120"],["2","150"],["3","100"],["5","120"]]],
    ["Compare every total with 150. All ties would survive, even though this sample has just one winner.",[["customer_id","total"],[2,150]]]
  ],
  [
    ["Customer 5 has two payments on January 5. A maximum date cannot choose between them.",[["id","customer_id","day","amount","status"],[20,5,"2026-01-05",80,"paid"],[21,5,"2026-01-05",40,"paid"]]],
    ["Number payments by latest date first and then highest order ID. Restart for each buyer.",[["buyer","id","position"],["5","21","1"],["5","20","2"]]],
    ["Keep position 1 for every buyer. Order 21 wins the same-day tie.",[["customer_id","id","day"],[1,18,"2026-01-03"],[2,22,"2026-02-01"],[3,19,"2026-01-05"],[5,21,"2026-01-05"]]]
  ],
  [
    ["Customer 3 paid 30 twice and 40 once.",[["id","customer_id","day","amount","status"],[15,3,"2026-01-03",30,"paid"],[17,3,"2026-01-04",30,"paid"],[19,3,"2026-01-05",40,"paid"]]],
    ["Sort by amount within each buyer. Give tied amounts the same dense rank.",[["order","amount","tier"],["19","40","1"],["15","30","2"],["17","30","2"]]],
    ["Keep tiers 1 and 2. Customer 3 contributes three orders across two levels.",[["customer_id","id","amount"],[1,11,60],[1,12,40],[2,13,100],[2,22,50],[3,19,40],[3,15,30],[3,17,30],[5,20,80],[5,21,40]]]
  ],
  [
    ["Start with paid orders only. January 2 has two paid rows, so order them by ID.",[["id","customer_id","day","amount","status"],[11,1,"2026-01-01",60,"paid"],[12,1,"2026-01-02",40,"paid"],[13,2,"2026-01-02",100,"paid"],[14,2,"2026-01-02",70,"cancelled"]]],
    ["A ROWS frame extends from the beginning through the current row. Add one payment per step.",[["order","calculation"],["11","60"],["12","60 + 40"],["13","100 + 100"]]],
    ["Keep every paid order. The final running total of 490 equals all paid revenue.",[["id","running_total"],[11,60],[12,100],[13,200],[15,230],[18,250],[17,280],[19,320],[20,400],[21,440],[22,490]]]
  ],
  [
    ["Read customer 1's payments in time order. A different customer's purchase must never enter the comparison.",[["id","customer_id","day","amount","status"],[11,1,"2026-01-01",60,"paid"],[12,1,"2026-01-02",40,"paid"],[18,1,"2026-01-03",20,"paid"]]],
    ["LAG retrieves the previous amount within that customer's sequence.",[["order","current","previous"],["11","60","NULL"],["12","40","60"],["18","20","40"]]],
    ["Subtract previous from current. Order 12 changed by \u221220. The first payment has no previous value.",[["customer_id","id","change"],[1,11,null],[1,12,-20],[1,18,-20],[2,13,null],[2,22,-50],[3,15,null],[3,17,0],[3,19,10],[5,20,null],[5,21,-40]]]
  ],
  [
    ["Use the year and month together. January 5 and February 1 belong to different groups.",[["id","customer_id","day","amount","status"],[19,3,"2026-01-05",40,"paid"],[20,5,"2026-01-05",80,"paid"],[21,5,"2026-01-05",40,"paid"],[22,2,"2026-02-01",50,"paid"]]],
    ["Filter paid orders and group by the formatted month. Count each payer once.",[["month","paid orders","buyers"],["2026-01","9","1 2 3 5"],["2026-02","1","2"]]],
    ["Sum the amounts and count distinct customers. February has one payment of 50.",[["month","SUM(amount)","COUNT(DISTINCT customer_id)"],["2026-01",440,4],["2026-02",50,1]]]
  ],
  [
    ["Start with each customer's joining date. Add one calendar day to find the target.",[["id","name","city","joined"],[1,"Asha","Delhi","2026-01-01"],[2,"Ravi","Pune","2026-01-01"],[3,"Mina","Pune","2026-01-02"],[4,"Dev","Delhi","2026-01-03"],[5,"Noor",null,"2026-01-04"],[6,"Asha","Delhi","2026-01-04"]]],
    ["Match paid orders on the target day. Both orders for customer 5 represent one converted customer.",[["customer","target day in January","match"],["1","2","yes"],["2","2","yes"],["3","3","yes"],["4","4","no"],["5","5","yes"],["6","5","no"]]],
    ["Four of six customers converted. Multiply by 100.0 before division and round to 66.7.",[["pct"],[66.7]]]
  ],
  [
    ["Find each buyer's earliest paid order. Customer 5's two payments occurred on the same day.",[["id","customer_id","day","amount","status"],[11,1,"2026-01-01",60,"paid"],[12,1,"2026-01-02",40,"paid"],[13,2,"2026-01-02",100,"paid"],[15,3,"2026-01-03",30,"paid"],[17,3,"2026-01-04",30,"paid"],[20,5,"2026-01-05",80,"paid"],[21,5,"2026-01-05",40,"paid"]]],
    ["Test for another payment exactly one day later. Customer 2's next order is in February.",[["buyer","first January day","returned next day"],["1","1","yes"],["2","2","no"],["3","3","yes"],["5","5","no"]]],
    ["Only buyers 1 and 3 return. Same-day repeats cannot satisfy next-day retention.",[["customer_id"],[1],[3]]]
  ],
  [
    ["Several payments can occur on the same date. Sum them before taking a moving average.",[["id","customer_id","day","amount","status"],[11,1,"2026-01-01",60,"paid"],[12,1,"2026-01-02",40,"paid"],[13,2,"2026-01-02",100,"paid"],[15,3,"2026-01-03",30,"paid"],[18,1,"2026-01-03",20,"paid"]]],
    ["The first window has one day, the second two, and the third three. January 3 averages 250 divided by 3.",[["day","revenue","window"],["Jan 1","60","60"],["Jan 2","140","60 + 140"],["Jan 3","50","60 + 140 + 50"]]],
    ["Slide forward one active day at a time. February 1 uses January 4 and 5 because there are no intervening paid days.",[["day","revenue","moving_avg"],["2026-01-01",60,60],["2026-01-02",140,100],["2026-01-03",50,83.33],["2026-01-04",30,73.33],["2026-01-05",160,80],["2026-02-01",50,80]]]
  ],
  [
    ["Start with customers in known cities, then attach only paid orders.",[["id","name","city","joined"],[1,"Asha","Delhi","2026-01-01"],[2,"Ravi","Pune","2026-01-01"],[3,"Mina","Pune","2026-01-02"],[4,"Dev","Delhi","2026-01-03"],[5,"Noor",null,"2026-01-04"],[6,"Asha","Delhi","2026-01-04"]]],
    ["Sum by city and customer. Rank buyers inside each city by total spent.",[["city","buyer","total","rank"],["Delhi","1","120","1"],["Pune","2","150","1"],["Pune","3","100","2"]]],
    ["Keep rank 1. Customer 1 wins Delhi even though customer 2 has the larger overall total.",[["city","id","total"],["Delhi",1,120],["Pune",2,150]]]
  ],
  [
    ["Two purchases on one date qualify only when the same customer made both.",[["id","customer_id","day","amount","status"],[12,1,"2026-01-02",40,"paid"],[13,2,"2026-01-02",100,"paid"],[20,5,"2026-01-05",80,"paid"],[21,5,"2026-01-05",40,"paid"]]],
    ["Group by the pair of customer ID and day. January 2 splits into two separate buyer groups.",[["customer","day","count"],["1","Jan 2","1"],["2","Jan 2","1"],["5","Jan 5","2"]]],
    ["Only customer 5 reaches two paid orders on one date. Count orders even if their amounts match.",[["customer_id","day","COUNT(*)"],[5,"2026-01-05",2]]]
  ],
  [
    ["January 4 has 30 in paid revenue. January 5 has three payments totaling 160.",[["id","customer_id","day","amount","status"],[17,3,"2026-01-04",30,"paid"],[19,3,"2026-01-05",40,"paid"],[20,5,"2026-01-05",80,"paid"],[21,5,"2026-01-05",40,"paid"]]],
    ["Find each day's sum, then subtract the previous active day's revenue with LAG.",[["day","revenue","change"],["Jan 1","60","NULL"],["Jan 2","140","80"],["Jan 3","50","-90"],["Jan 4","30","-20"],["Jan 5","160","130"],["Feb 1","50","-110"]]],
    ["Keep all positive changes equal to the maximum. January 5 wins with 160 minus 30.",[["day","delta"],["2026-01-05",130]]]
  ],
  [
    ["Keep each buyer's distinct paid dates. Customer 1 paid on January 1, 2 and 3.",[["id","customer_id","day","amount","status"],[11,1,"2026-01-01",60,"paid"],[12,1,"2026-01-02",40,"paid"],[15,3,"2026-01-03",30,"paid"],[17,3,"2026-01-04",30,"paid"],[18,1,"2026-01-03",20,"paid"],[19,3,"2026-01-05",40,"paid"]]],
    ["Number dates per buyer. Subtract the position from the date. Adjacent dates stay on the same anchor.",[["buyer","January days","positions","anchor"],["1","1 2 3","1 2 3","Dec 31"],["3","3 4 5","1 2 3","Jan 2"]]],
    ["Group by buyer and anchor. Runs of at least three unique days qualify. Return the earliest day and count for each run.",[["customer_id","MIN(day)","COUNT(*)"],[1,"2026-01-01",3],[3,"2026-01-03",3]]]
  ]
];
