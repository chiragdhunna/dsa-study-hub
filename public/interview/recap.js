// One recall cue per core question, followed by a scenario that combines them.
export const recaps={
  python:[
    'Mutation changes the shared object. Rebinding changes which object a name points to.',
    'Use == for equal values and is for the same object, especially None.',
    'List for sequence, tuple for fixed slots, set for membership, dict for lookup by key.',
    'Defaults are created once. Allocate a fresh list inside the function when needed.',
    'A generator pauses at yield. It saves memory only if the consumer also streams.',
    'Overlap I/O with threads or async. For CPU-heavy Python, consider processes and check the GIL configuration.',
    'A web endpoint reads a 4 GB file, enriches every row over HTTP and runs out of memory. What changes first?',
    'Read and emit rows incrementally. Use bounded batches and a limit on in-flight requests so waiting work cannot consume memory. Measure memory and throughput. Only add CPU workers if profiling shows that parsing is the bottleneck.'
  ],
  java:[
    'Overload selection uses declared types. Overridden instance methods dispatch on the actual object.',
    'An equal pair must have equal hashes. A shared hash alone cannot prove equality.',
    'HashMap narrows to a bucket and checks equality. Keep key fields stable.',
    'ArrayList for indexing, ArrayDeque for a queue, HashSet for membership, TreeMap for sorted keys.',
    'volatile makes updates visible. Atomic operations or locks protect compound changes.',
    'The JDK builds code. The JVM runs bytecode. Garbage collection reclaims unreachable objects.',
    'A service counts events per customer. It loses increments, and memory rises every hour. How do you explain both?',
    'Check whether multiple threads read then replace the same count. Use a per-key atomic update such as ConcurrentHashMap.merge. Separately inspect retained keys. Even a thread-safe map grows forever without an appropriate retention or aggregation policy.'
  ],
  'spring-boot':[
    'A starter brings libraries. Auto-configuration checks conditions and creates missing infrastructure.',
    'IoC gives Spring control of construction. Constructor injection makes required collaborators explicit.',
    'A controller converts HTTP to application input. A service owns rules. A repository handles persistence.',
    'A transaction proxy wraps an external call. Self-invocation can miss the intended boundary.',
    'One list query plus one extra fetch per result is N+1. Fetch the fields the endpoint actually displays.',
    'Validate the request, enforce invariants in storage and translate known failures into stable HTTP responses.',
    'Two identical signup requests both pass an email check. One returns 500. What would you change?',
    'Keep a unique constraint on the normalized email. Let the database decide the winner and translate that specific conflict to 409 where appropriate. Verify with simultaneous requests. Distinguish duplicate retries from distinct signups if the API supports idempotency.'
  ],
  aws:[
    'EC2 gives machine control. ECS and EKS schedule containers. Lambda runs event-driven functions.',
    'IAM roles provide temporary credentials. Separate who can assume a role from what the role may do.',
    'Route tables choose a path. Security groups are stateful. Network ACLs check each direction.',
    'S3 stores objects, EBS supplies block disks and EFS shares file paths.',
    'RDS for relationships and joins. DynamoDB for known key-based access at scale.',
    'SQS queues work. SNS fans out messages. EventBridge routes matching events.',
    'Customers upload large images. How can you resize them without tying up the API?',
    'Authorize a direct upload to S3 with a short-lived presigned URL. Queue an event for a bounded worker or Lambda. Give it a narrow role, key the result by object version and size, and track queue age and failed jobs. Retrying an event should not create duplicate work products.'
  ],
  azure:[
    'App Service hosts web apps. Functions handles triggers. Container Apps or AKS runs container workloads.',
    'Entra ID establishes identity. RBAC grants permissions. Managed identity removes stored app credentials.',
    'VNet integration handles outbound access for App Service. A private endpoint exposes a service at a private address.',
    'Azure SQL fits relational rules. Cosmos DB performance depends heavily on partition and query choices.',
    'Service Bus for reliable jobs, Event Grid for notifications, Event Hubs for replayable streams.',
    'Blob for objects, Files for shares, Managed Disks for VM storage.',
    'A web app can no longer read Key Vault after you disable public access. How do you isolate the cause?',
    'Resolve the vault hostname from the app and confirm it reaches the private endpoint over the integrated network. Then verify the managed identity, token audience and secret-reading role. A connection timeout and an authorization denial suggest different failure paths.'
  ],
  'system-design':[
    'Define the user action and constraints, sketch one read and write, then test a failure.',
    'Daily events divided by 86,400 gives average RPS. State the peak multiplier and latency target.',
    'Scale out behind health checks. Store shared session state outside the server.',
    'On a miss read the database and fill the cache. Plan invalidation, expiry and concurrent misses.',
    'Replicas copy data. Shards split it. When communication breaks, choose which operations may diverge.',
    'A queue absorbs bursts. An idempotency key identifies one logical effect across retries.',
    'Only 100 requests per second arrive, yet checkout fails during a promotion. What might the average hide?',
    'Ask for per-second peaks, hot products and tail latency. A single stock row may serialize thousands of buyers. Bound admission and protect inventory with a conditional update. Cache product details separately. Make retried checkout requests reuse the same operation key.'
  ],
  networking:[
    'Follow the hostname, connection, secure handshake, HTTP request and response. Reuse can skip steps.',
    'TCP is an ordered stream. UDP delivers independent datagrams with no delivery guarantee.',
    'SYN, SYN-ACK, ACK establish both sequence-number spaces before normal TCP data exchange.',
    'DNS caches answers for a TTL. A migration can temporarily send clients to different addresses.',
    'Idempotence concerns the intended effect. Two attempts may still receive different response codes.',
    'TLS protects traffic and authenticates the endpoint. Application code still checks access.',
    'After moving an API, some clients report a certificate error while others succeed. What would you check?',
    'Compare DNS answers and cached TTLs from working and failing clients. Check the certificate chain and hostname presented by each destination, including the old one. TLS fails before the HTTP handler runs, so application logs alone may show no request.'
  ],
  os:[
    'Processes isolate address spaces. Threads share a process’s memory but have separate stacks and registers.',
    'Ready waits for CPU. Blocked waits for an event. Switching tasks costs time and cache locality.',
    'Protect the entire check and update as one critical section.',
    'A mutex protects ownership. A semaphore counts permits. A condition variable waits for a state change.',
    'Break circular wait by acquiring locks in a consistent order. Starvation can occur while others progress.',
    'The TLB caches address translations. A miss can be resolved without reading from disk.',
    'All workers have stopped, CPU is low and requests queue up. What would you inspect?',
    'Take several thread dumps. Look for cycles in lock ownership, exhausted pool permits and workers waiting on slow I/O. A lock cycle calls for ordering or smaller critical sections. A stalled dependency calls for timeouts and bounded concurrency.'
  ],
  dbms:[
    'A primary key identifies a row. A foreign key references a key. A junction table represents many-to-many links.',
    'Store each fact with the key it depends on. Keep historical facts such as the actual price paid.',
    'ACID covers all-or-nothing writes, valid state, concurrent interference and persistence after commit.',
    'Dirty reads see uncommitted changes. Nonrepeatable reads change a row. Phantoms change a matching set.',
    'A B-tree narrows an ordered search. Start composite indexes from common filters and verify with a plan.',
    'Snapshots reduce read blocking. Conditional writes or locks protect decisions against concurrent writers.',
    'A booking service works in tests but sometimes sells the same seat twice. What would you trust in production?',
    'Use one authoritative reservation per show and seat. Make the available-to-held transition conditional and check the affected row count. A unique constraint can guard confirmed reservations. Retry conflicts safely and test with two simultaneous buyers.'
  ],
  ai:[
    'An LLM predicts token continuations. Attention weighs context. Neither supplies a live source of truth.',
    'Temperature changes probability concentration. Top-p limits candidates. Check facts independently.',
    'Embeddings represent meaning numerically. Combine semantic retrieval with exact terms for names and IDs.',
    'A vector index finds neighbors. Approximate search trades some recall for speed. Filter by access first.',
    'RAG brings relevant evidence into the prompt. Keep document versions, cite passages and abstain on gaps.',
    'Check retrieval and generation separately. Measure evidence recall, supported claims, errors, latency and cost.',
    'The bot gives a convincing answer using an old policy after a new policy was published. Would you lower temperature?',
    'First inspect indexing lag, policy versions, access filters and caches. Check which passages reached the prompt. If the new policy was visible, test conflict handling and citation support. Add the case to evaluation. Lower sampling variation alone can repeat the same outdated answer more consistently.'
  ]
};
