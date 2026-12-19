export const lessons = {
  "tuf-breaking-the-myth": [
    "The steps of a solution can be worked out before choosing a programming language.",
    "Find the largest number",
    "4 7 2|The steps of a solution can be worked out before choosing a programming language.",
    "4 7|Keep 4 at first. Compare it with 7 and replace it because 7 is larger.",
    "7|The last number 2 cannot beat 7. Python, Java and C++ all follow this same reasoning.",
    "Move the 7 to the first position. Which comparisons still have to happen?"
  ],
  "tuf-programming-and-what-are-computers": [
    "A computer receives two numbers and an instruction to multiply.",
    "Input, processing and output",
    "6 3|A computer receives two numbers and an instruction to multiply.",
    "6+6+6|One way to understand multiplication is three copies of six. The program tells the machine which operation to perform.",
    "18|The output is the product. Changing the input changes the result without changing the rule.",
    "What changes if the instruction becomes addition?"
  ],
  "tuf-how-to-think-like-a-programmer": [
    "Count the even numbers. Start with a count of zero.",
    "Turn a goal into small steps",
    "3 6 4|Count the even numbers. Start with a count of zero.",
    "0 1 2|Three leaves the count unchanged. Six adds one and four adds another.",
    "2|Two values passed the test. State the test, the action and the stopping point separately.",
    "Repeat for a list containing only odd numbers."
  ],
  "tuf-flowcharts-and-pseudocode": [
    "Decide whether a number is positive.",
    "Draw a choice",
    "7|Decide whether a number is positive.",
    "7 > 0|A decision splits the flow into yes and no paths. Seven is greater than zero, so take yes.",
    "positive|Print the result and stop. The other path would report zero or a negative number.",
    "Draw the path for zero. Which comparison changes if zero should be included?"
  ],
  "tuf-flowchart-problem-solving": [
    "Begin a countdown at three.",
    "A flowchart with a loop",
    "3|Begin a countdown at three.",
    "3 2 1|While the value is positive, print it and subtract one. The arrow returns to the same test.",
    "0 stop|Zero fails the test. A loop needs a way to reach this exit.",
    "What happens if you forget to subtract one?"
  ],
  "tuf-dry-runs-edge-cases-and-debugging": [
    "Imagine code that looks for the maximum but starts its answer at zero.",
    "Find the first wrong step",
    "−4 −2|Imagine code that looks for the maximum but starts its answer at zero.",
    "0 0|Neither negative number beats zero. The reported answer would be a number that never appeared.",
    "−4 −2|Initialize from the first value instead. The running best becomes −4 and then −2.",
    "What should the program do with an empty list?"
  ],
  "tuf-programming-languages-and-choosing-a-path": [
    "Store two values and add them. The operation is independent of the syntax.",
    "One idea in three languages",
    "2 5|Store two values and add them. The operation is independent of the syntax.",
    "2 + 5|Python infers the type. C++ and Java can declare integer variables explicitly.",
    "7|All three can represent this answer exactly. Test identical small inputs when comparing implementations.",
    "Write the calculation using the language tab you find easiest to read."
  ],
  "tuf-learn-cpp": [
    "Create a vector of two integers. Indices start at zero.",
    "Follow a C++ vector",
    "3 1|Create a vector of two integers. Indices start at zero.",
    "3 1 4|Calling push_back(4) adds a new last element.",
    "4|Calling back() reads the last value without removing it. Avoid calling it on an empty vector.",
    "What do size() and the element at index 1 return?"
  ],
  "tuf-learn-java": [
    "An int array has a fixed length of three. Its first index is zero.",
    "Java arrays and indices",
    "2 7 4|An int array has a fixed length of three. Its first index is zero.",
    "0 1 2|A loop reads index 0, then 1 and then 2. Stop before the index reaches the length.",
    "13|Starting from zero, the running sum takes the values 2, 9 and 13.",
    "Why would a loop ending at index 3 fail?"
  ],
  "tuf-learn-python": [
    "A four-element list has positions zero through three.",
    "Python list slicing",
    "3 8 2 6|A four-element list has positions zero through three.",
    "1 2|The slice a[1:3] includes index 1 and stops before index 3.",
    "8 2|The result is a new list containing the two selected elements.",
    "Predict the result of a[:2] and a[2:]."
  ],
  "tuf-easy-and-medium": [
    "The row number tells you how many marks to draw.",
    "Build a triangle by row",
    "1 2 3|The row number tells you how many marks to draw.",
    "* **|Row one has a single mark and row two has two.",
    "* ** ***|The third row finishes the pattern. Use an outer loop for rows and an inner loop for marks.",
    "How would you reverse the triangle?"
  ],
  "tuf-hard": [
    "For three rows, the marks increase by two each time.",
    "Center a pyramid",
    "1 3 5|For three rows, the marks increase by two each time.",
    "2 1 0|The number of leading spaces falls by one on each row.",
    "2+1 1+3 0+5|Combine spaces and marks. Two spaces and one star become one space and three, then zero spaces and five.",
    "Compute the leading spaces for five rows."
  ],
  "tuf-theory-with-examples": [
    "A single full scan visits each input once. Double the length and you double the visits.",
    "When n doubles",
    "2 4 8|A single full scan visits each input once. Double the length and you double the visits.",
    "4 16 64|Two nested full scans visit n times n pairs. Doubling n multiplies this work by four.",
    "O(n) O(n²)|Big O describes how work grows as inputs get larger. It does not predict seconds on a particular machine.",
    "Count the comparisons made by two scans in sequence instead of one inside the other."
  ],
  "tuf-stl": [
    "A vector preserves insertion order and duplicate items.",
    "Choose an STL container",
    "3 1 3|A vector preserves insertion order and duplicate items.",
    "1 3|An ordered set keeps distinct values in sorted order.",
    "1→1 3→2|A map can associate each number with its frequency. Pick the structure that retains the information you need.",
    "Which container would let you recover the original order?"
  ],
  "tuf-java-collections": [
    "An ArrayList keeps all three insertions and lets you read by position.",
    "Java collection behavior",
    "A B A|An ArrayList keeps all three insertions and lets you read by position.",
    "A B|A set records membership only. Its order depends on the implementation.",
    "A→2 B→1|A HashMap can pair each letter with its count. The value changes when A appears again.",
    "Choose a collection for an ordered playlist with repeated songs."
  ],
  "tuf-python-libraries-part-1": [
    "Feed these letters to a Counter from collections.",
    "Counting in Python",
    "b a b|Feed these letters to a Counter from collections.",
    "b→1 a→1|After two letters each has count one.",
    "b→2 a→1|The final b increments its existing entry. Asking a Counter for an unseen key yields zero.",
    "What would the counts be after appending a and c?"
  ],
  "tuf-python-libraries-part-2": [
    "heapq maintains a minimum at the root of a list.",
    "Using a Python heap",
    "4 1 3|heapq maintains a minimum at the root of a list.",
    "1 4 3|Heapify moves the smallest number to index zero. The rest need only satisfy parent-child order.",
    "1|heappop removes and returns 1, restoring the heap with 3 at the top.",
    "Push a zero and predict the next pop."
  ],
  "tuf-basic-maths": [
    "To get the final digit of 342, take the remainder after dividing by ten.",
    "Read decimal digits",
    "3 4 2|To get the final digit of 342, take the remainder after dividing by ten.",
    "34 2|Keep the quotient 34 for the next pass and record the digit 2.",
    "2 4 3|Repeating gives digits from right to left. Reverse them to recover the original written order.",
    "How does this procedure handle a number ending in zero?"
  ],
  "tuf-basic-arrays-hashing-and-strings": [
    "An array stores ordered values. Position zero holds 8.",
    "Array positions",
    "8 3 5|An array stores ordered values. Position zero holds 8.",
    "0 1 2|Position one points to the second value, 3.",
    "8 9 5|Assigning 9 at index one changes only that position.",
    "Which index should be used to change the final element?"
  ],
  "tuf-basic-hashing": [
    "Use each number as a key. Its associated value counts occurrences.",
    "A frequency table",
    "5 2 5|Use each number as a key. Its associated value counts occurrences.",
    "5→1 2→1|On the first visit to a key, store a count of one.",
    "5→2 2→1|The last 5 increments the old count. A lookup can now answer how often 5 occurs.",
    "Add another 2 and predict which entries change."
  ],
  "tuf-basic-string": [
    "A string is a sequence of characters. Compare its first and last characters.",
    "Read a string from both ends",
    "l e v e l|A string is a sequence of characters. Compare its first and last characters.",
    "e v e|The l characters agree. Move both pointers inward to compare the two e characters.",
    "v|Only the middle character remains. Every mirrored pair matched, so the word is a palindrome.",
    "Change the last letter and find the first mismatch."
  ],
  "tuf-recursion-theory": [
    "Factorial of 3 asks for 3 times factorial of 2.",
    "Calls and returns",
    "3!|Factorial of 3 asks for 3 times factorial of 2.",
    "3×2×1|The call for 2 asks for factorial of 1. At 1 the base case returns immediately.",
    "6|Return to the earlier calls in reverse order. Two times one gives two, then three times two gives six.",
    "Trace factorial of 4 and mark the base case."
  ],
  "tuf-recursion-concepts-with-parameters": [
    "The first parameter is how many numbers remain. The second is the sum collected so far.",
    "Carry a running sum",
    "3 0|The first parameter is how many numbers remain. The second is the sum collected so far.",
    "2,3 1,5|Take 3, then 2. Reduce the remaining number each time and increase the sum.",
    "0,6|At zero the accumulated sum is 6. Return it without creating any more calls.",
    "Trace the same two parameters starting with 4 and 0."
  ],
  "tuf-learn-all-patterns-of-subsequences": [
    "A subsequence preserves order. At each character decide whether to keep it.",
    "Choose or skip",
    "a b|A subsequence preserves order. At each character decide whether to keep it.",
    "∅ a|After the first choice the partial answers are empty text and a.",
    "∅ b a ab|Extending both choices with and without b gives four answers. The order ba never appears.",
    "Why does one more character double the number of choices?"
  ],
  "tuf-introduction-to-singly-linkedlist": [
    "The head points to A. Each node has a value and a link to the next node.",
    "One-way links",
    "A → B → C|The head points to A. Each node has a value and a link to the next node.",
    "B → C|Following A’s next link reaches B without searching by value.",
    "C → ∅|C has no successor. The empty link ends traversal.",
    "How many next links take you from the head to the tail?"
  ],
  "tuf-deletion-in-linked-list": [
    "Remove B without losing the rest of the chain.",
    "Bypass one node",
    "A → B → C|Remove B without losing the rest of the chain.",
    "A.next = C|Read B’s next link before changing A’s link.",
    "A → C|Walking from the head now skips B. In a manual-memory language release an unused node only when safe.",
    "How would deleting A change the head?"
  ],
  "tuf-insertion-in-linked-list": [
    "A new node B belongs between A and C.",
    "Insert without losing the tail",
    "A → C|A new node B belongs between A and C.",
    "B → C|Point B at A’s current successor first. That preserves the tail.",
    "A → B → C|Set A’s next pointer to B. The chain now contains three nodes.",
    "Why would updating A first require saving C separately?"
  ],
  "tuf-introduction-to-doubly-ll": [
    "Each node remembers both its previous and its next neighbor.",
    "Two directions",
    "A ↔ B ↔ C|Each node remembers both its previous and its next neighbor.",
    "B.prev → A|The previous pointer on B walks back to A.",
    "B.next → C|The next pointer walks forward to C. The two directions must stay consistent.",
    "Which two links should be empty at the ends?"
  ],
  "tuf-deletion-in-doubly-ll": [
    "Remove the middle node B.",
    "Repair both links",
    "A ↔ B ↔ C|Remove the middle node B.",
    "A.next → C|Fix the forward path first. The backward path still leads into B.",
    "A ↔ C|Set C’s previous pointer to A. Traversing in either direction now skips B.",
    "Check the special case of deleting the tail."
  ],
  "tuf-insertion-in-dll": [
    "Place B in the gap between A and C.",
    "Add a doubly linked node",
    "A ↔ C|Place B in the gap between A and C.",
    "A ← B → C|Set B’s previous link to A and its next link to C.",
    "A ↔ B ↔ C|Update A’s next and C’s previous pointers to reach B. All four links agree.",
    "Which links change if B becomes the new head?"
  ],
  "tuf-introduction-to-bits-and-tricks": [
    "Binary 1010 represents eight plus two, or ten.",
    "Read a bit mask",
    "1 0 1 0|Binary 1010 represents eight plus two, or ten.",
    "0 0 1 0|A mask of 2 selects the bit one position from the right.",
    "0 0 1 0|AND keeps only overlapping ones. The selected bit is on.",
    "Try a mask of 4. Which bit does it select?"
  ],
  "tuf-theory": [
    "Find the sum of each consecutive pair. Begin with 2 + 1.",
    "Slide a fixed window",
    "2 1 4 3|Find the sum of each consecutive pair. Begin with 2 + 1.",
    "3 5|To move right subtract the outgoing 2 and add the incoming 4. The sum becomes 5.",
    "3 5 7|Remove 1 and add 3 to get 7. Each move needs constant work.",
    "Repeat with windows of length three."
  ],
  "tuf-implementation-using-different-ds": [
    "Push arrivals onto the first stack. C is on top.",
    "Model a queue with two stacks",
    "A B C|Push arrivals onto the first stack. C is on top.",
    "C B A|Move the items to the second stack. Reversing twice makes the oldest item accessible first.",
    "A|Pop A from the second stack. Refill that stack only after it becomes empty.",
    "If D arrives now, which item should leave next?"
  ],
  "tuf-introduction-": [
    "A tree has root 2, left child 1 and right child 3. Preorder records the root first.",
    "Tree traversal orders",
    "2 1 3|A tree has root 2, left child 1 and right child 3. Preorder records the root first.",
    "1 2 3|Inorder visits the left side, then the root, then the right side.",
    "1 3 2|Postorder records both children before their parent. The same tree produces a different sequence.",
    "Which order would you use when each parent needs its children’s answers?"
  ],
  "tuf-introduction-to-bst": [
    "The root is 4, with 2 to the left and 6 to the right. Look for 3.",
    "Search by ordering",
    "4 2 6|The root is 4, with 2 to the left and 6 to the right. Look for 3.",
    "4 → 2|Three is smaller than 4, so the entire right subtree is unnecessary.",
    "2 → right|Three is larger than 2. Follow its right link. If it is empty, 3 is absent.",
    "Trace a search for 6. How many values would you inspect?"
  ],
  "tuf-heaps-theory": [
    "Every parent is at most its children. Insert 1 at the next free position.",
    "The min-heap rule",
    "2 5 4|Every parent is at most its children. Insert 1 at the next free position.",
    "2 1 4 5|One is smaller than its parent 5, so they swap.",
    "1 2 4 5|One also beats 2. After a second swap it reaches the root.",
    "Does a heap require all siblings to be in sorted order?"
  ],
  "tuf-introduction-to-graph": [
    "An edge joins two vertices. Start a breadth-first search at A.",
    "Explore a small network",
    "A–B A–C B–D|An edge joins two vertices. Start a breadth-first search at A.",
    "B C|Discover both direct neighbors. Queue them before exploring farther away.",
    "A B C D|Processing B discovers D. C was already waiting, so it is visited before D.",
    "Add an edge from C to D. How can a visited set prevent a second visit?"
  ],
  "tuf-mst-theory": [
    "Choose links connecting all vertices at minimum total cost, without cycles.",
    "Connect every vertex cheaply",
    "AB=1 BC=2 AC=4|Choose links connecting all vertices at minimum total cost, without cycles.",
    "AB BC|Add the two cheapest links. All three vertices can now reach one another.",
    "1 + 2 = 3|The remaining edge would close a cycle. The spanning tree costs three.",
    "Change AC to cost 1. Which link becomes unnecessary?"
  ],
  "tuf-introduction-to-dp": [
    "Fibonacci starts with a pair of known values. Every later value is the sum of the previous two.",
    "Save smaller answers",
    "0 1|Fibonacci starts with a pair of known values. Every later value is the sum of the previous two.",
    "0 1 1 2|Save 1 and 2 as you compute them so later terms can reuse them.",
    "0 1 1 2 3 5|The last pair gives 5. You can keep only two previous values when earlier ones are no longer needed.",
    "Which two values would be kept when computing the next term?"
  ],
  "tuf-bit-prerequisites-for-trie-problems": [
    "Given 2 in binary, look for the best XOR partner among 1 and 5.",
    "Choose the opposite bit",
    "0 1 0|Given 2 in binary, look for the best XOR partner among 1 and 5.",
    "1 0 1|The highest bit matters most. Choosing 5 gives the opposite leading bit to 2.",
    "1 1 1|The XOR is 7. A binary trie follows the opposite bit when it exists, starting with the highest place.",
    "Compute 2 XOR 1 and compare the most significant bit."
  ],
  "tuf-hashing-in-strings-theory": [
    "Map a, b and c to 1, 2 and 3. With base ten, the first two symbols encode as 12.",
    "Roll a string fingerprint",
    "1 2 3|Map a, b and c to 1, 2 and 3. With base ten, the first two symbols encode as 12.",
    "12 − 10 = 2|Remove the oldest symbol’s contribution. Only 2 remains.",
    "2×10+3 = 23|Shift and append the new symbol to get 23, representing bc. Real hashes can collide, so verify a match when exact equality matters.",
    "Repeat the update when the next symbol is d with value 4."
  ]
};
