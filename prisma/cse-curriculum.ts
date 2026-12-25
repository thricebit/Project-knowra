export interface LessonSeedData {
  title: string;
  durationMinutes: number;
  order: number;
}

export interface ChapterSeedData {
  title: string;
  description: string;
  order: number;
  lessons: LessonSeedData[];
}

export interface SubjectCurriculumData {
  subjectName: string;
  chapters: ChapterSeedData[];
}

export const CSE_CURRICULUM_DATA: SubjectCurriculumData[] = [
  // 1. Programming Fundamentals
  {
    subjectName: "Programming Fundamentals",
    chapters: [
      {
        title: "Introduction to Computing and Compilation",
        description: "Von Neumann architecture, machine execution cycles, compilers, linkers, and the build pipeline.",
        order: 1,
        lessons: [
          { title: "Architecture of a Computer Program", durationMinutes: 20, order: 1 },
          { title: "Compilers, Linkers, and the Build Process", durationMinutes: 25, order: 2 },
          { title: "Syntax, Tokens, and Standard Input/Output", durationMinutes: 20, order: 3 },
        ],
      },
      {
        title: "Data Types, Variables, and Operators",
        description: "Memory representation of primitives, type systems, arithmetic evaluation, and bit manipulation.",
        order: 2,
        lessons: [
          { title: "Primitive Types and Memory Representation", durationMinutes: 25, order: 1 },
          { title: "Arithmetic, Relational, and Logical Operators", durationMinutes: 20, order: 2 },
          { title: "Bitwise Operations and Bit Manipulation", durationMinutes: 30, order: 3 },
        ],
      },
      {
        title: "Control Flow Structures",
        description: "Conditional decision-making, looping constructs, and branch execution patterns.",
        order: 3,
        lessons: [
          { title: "Conditional Branching: If-Else and Switch", durationMinutes: 20, order: 1 },
          { title: "Iteration: While, Do-While, and For Loops", durationMinutes: 25, order: 2 },
          { title: "Nested Loops and Branch Optimization", durationMinutes: 25, order: 3 },
        ],
      },
      {
        title: "Functions and Procedural Abstraction",
        description: "Modular program decomposition, call stack mechanics, parameter transmission, and recursion.",
        order: 4,
        lessons: [
          { title: "Function Signatures and Parameter Passing", durationMinutes: 25, order: 1 },
          { title: "Call Stack Mechanics and Stack Frames", durationMinutes: 30, order: 2 },
          { title: "Recursion and Base Case Verification", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Pointers and Memory Architecture",
        description: "Direct memory referencing, pointer arithmetic, dynamic heap allocation, and array mechanics.",
        order: 5,
        lessons: [
          { title: "Memory Addresses and Pointer Arithmetic", durationMinutes: 35, order: 1 },
          { title: "Dynamic Memory Allocation: Heap vs. Stack", durationMinutes: 40, order: 2 },
          { title: "Arrays, Strings, and Multi-Dimensional Pointers", durationMinutes: 35, order: 3 },
        ],
      },
    ],
  },

  // 2. Object-Oriented Programming
  {
    subjectName: "Object-Oriented Programming",
    chapters: [
      {
        title: "Foundations of Object Orientation",
        description: "Class declarations, object instantiation, state-behavior dichotomy, and resource lifecycles.",
        order: 1,
        lessons: [
          { title: "Classes, Objects, and Instantiation", durationMinutes: 25, order: 1 },
          { title: "Constructors, Destructors, and Object Lifecycles", durationMinutes: 30, order: 2 },
          { title: "Static Members and Class-Level State", durationMinutes: 20, order: 3 },
        ],
      },
      {
        title: "Encapsulation and Information Hiding",
        description: "Access control boundaries, interface segregation, class invariants, and defensive copying.",
        order: 2,
        lessons: [
          { title: "Access Specifiers and Boundary Enforcement", durationMinutes: 25, order: 1 },
          { title: "Encapsulation, Invariants, and Mutator Design", durationMinutes: 25, order: 2 },
          { title: "Immutability and Value Objects", durationMinutes: 30, order: 3 },
        ],
      },
      {
        title: "Inheritance and Subtyping",
        description: "Class derivation hierarchies, code reuse mechanisms, and the Liskov substitution principle.",
        order: 3,
        lessons: [
          { title: "Single and Multilevel Inheritance Models", durationMinutes: 30, order: 1 },
          { title: "Method Overriding and Superclass Chaining", durationMinutes: 25, order: 2 },
          { title: "Composition vs. Inheritance Architecture", durationMinutes: 30, order: 3 },
        ],
      },
      {
        title: "Polymorphism and Dynamic Dispatch",
        description: "Virtual methods, runtime method resolution, virtual tables (v-tables), and abstract contracts.",
        order: 4,
        lessons: [
          { title: "Compile-Time vs. Runtime Polymorphism", durationMinutes: 30, order: 1 },
          { title: "Virtual Method Tables (V-Tables) and Dispatch", durationMinutes: 35, order: 2 },
          { title: "Abstract Classes and Pure Interfaces", durationMinutes: 30, order: 3 },
        ],
      },
      {
        title: "Design Patterns and SOLID Principles",
        description: "Architectural design principles for maintainable, decoupled object-oriented systems.",
        order: 5,
        lessons: [
          { title: "The SOLID Principles of System Architecture", durationMinutes: 40, order: 1 },
          { title: "Creational Patterns: Singleton, Factory, Builder", durationMinutes: 35, order: 2 },
          { title: "Structural and Behavioral Patterns: Adapter, Observer", durationMinutes: 40, order: 3 },
        ],
      },
    ],
  },

  // 3. Data Structures and Algorithms
  {
    subjectName: "Data Structures and Algorithms",
    chapters: [
      {
        title: "Asymptotic Analysis and Algorithmic Complexity",
        description: "Mathematical bounds, growth rate comparisons, Big-O notation, and recurrence analysis.",
        order: 1,
        lessons: [
          { title: "Time and Space Complexity Foundations", durationMinutes: 25, order: 1 },
          { title: "Asymptotic Notations: Big-O, Omega, and Theta", durationMinutes: 30, order: 2 },
          { title: "Recurrence Relations and Master Theorem", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Linear Data Structures",
        description: "Contiguous arrays, node-based linked representations, stacks, queues, and deques.",
        order: 2,
        lessons: [
          { title: "Dynamic Arrays and Amortized Resizing Analysis", durationMinutes: 30, order: 1 },
          { title: "Singly, Doubly, and Circular Linked Lists", durationMinutes: 35, order: 2 },
          { title: "Stacks, Queues, and Array/Node Implementations", durationMinutes: 30, order: 3 },
        ],
      },
      {
        title: "Non-Linear Structures: Trees and Heaps",
        description: "Hierarchical branching structures, self-balancing search trees, and priority heap mechanics.",
        order: 3,
        lessons: [
          { title: "Binary Trees and Recursive Traversals", durationMinutes: 35, order: 1 },
          { title: "Binary Search Trees (BST) and Balancing (AVL/Red-Black)", durationMinutes: 45, order: 2 },
          { title: "Binary Heaps and Priority Queue Operations", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Hashing and Graph Representations",
        description: "Associative key-value mapping, collision management, and topological graph representations.",
        order: 4,
        lessons: [
          { title: "Hash Functions, Probing, and Chaining", durationMinutes: 35, order: 1 },
          { title: "Graph Models: Adjacency Matrix vs. Adjacency List", durationMinutes: 30, order: 2 },
          { title: "Breadth-First Search (BFS) and Depth-First Search (DFS)", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Advanced Algorithmic Paradigms",
        description: "Divide-and-conquer, greedy optimization, dynamic programming, and network graph algorithms.",
        order: 5,
        lessons: [
          { title: "Divide and Conquer: Merge Sort and Quick Sort", durationMinutes: 40, order: 1 },
          { title: "Greedy Algorithms: Minimum Spanning Trees (Kruskal/Prim)", durationMinutes: 40, order: 2 },
          { title: "Dynamic Programming: Memoization vs. Tabulation", durationMinutes: 45, order: 3 },
          { title: "Shortest Path Algorithms: Dijkstra and Bellman-Ford", durationMinutes: 45, order: 4 },
        ],
      },
    ],
  },

  // 4. Discrete Mathematics
  {
    subjectName: "Discrete Mathematics",
    chapters: [
      {
        title: "Propositional and Predicate Logic",
        description: "Formal logic, truth tables, inference rules, quantifiers, and deduction systems.",
        order: 1,
        lessons: [
          { title: "Propositional Logic and Logical Equivalences", durationMinutes: 25, order: 1 },
          { title: "Predicate Calculus and Nested Quantifiers", durationMinutes: 30, order: 2 },
          { title: "Methods of Proof: Direct, Contradiction, Contrapositive", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Sets, Functions, and Relations",
        description: "Set theory algebra, mapping characteristics, equivalence classes, and partial orderings.",
        order: 2,
        lessons: [
          { title: "Set Algebra, Power Sets, and Cartesian Products", durationMinutes: 25, order: 1 },
          { title: "Function Properties: Injections, Surjections, Bijections", durationMinutes: 30, order: 2 },
          { title: "Equivalence Relations and Partially Ordered Sets (Posets)", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Induction and Recurrence",
        description: "Well-ordering principles, mathematical induction, and solution techniques for recurrences.",
        order: 3,
        lessons: [
          { title: "Weak and Strong Mathematical Induction", durationMinutes: 35, order: 1 },
          { title: "Inductive Definitions and Structural Induction", durationMinutes: 30, order: 2 },
          { title: "Linear Homogeneous and Non-Homogeneous Recurrences", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Combinatorics and Counting Principles",
        description: "Permutations, combinations, discrete counting methods, and algebraic expansions.",
        order: 4,
        lessons: [
          { title: "Permutations, Combinations, and the Binomial Theorem", durationMinutes: 30, order: 1 },
          { title: "Pigeonhole Principle and Inclusion-Exclusion", durationMinutes: 30, order: 2 },
          { title: "Generating Functions for Counting Problems", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Graph Theory and Algebraic Structures",
        description: "Topological graph properties, Euler/Hamilton paths, chromatic numbers, and tree structures.",
        order: 5,
        lessons: [
          { title: "Graph Fundamentals, Degree-Sum, and Isomorphism", durationMinutes: 30, order: 1 },
          { title: "Eulerian and Hamiltonian Circuits", durationMinutes: 35, order: 2 },
          { title: "Planar Graphs, Graph Coloring, and Spanning Trees", durationMinutes: 35, order: 3 },
        ],
      },
    ],
  },

  // 5. Linear Algebra
  {
    subjectName: "Linear Algebra",
    chapters: [
      {
        title: "Linear Systems and Matrix Algebra",
        description: "Gaussian elimination, matrix arithmetic, determinants, and linear transformations.",
        order: 1,
        lessons: [
          { title: "Systems of Linear Equations and Row Reduction", durationMinutes: 30, order: 1 },
          { title: "Matrix Operations, Transposes, and Inverses", durationMinutes: 30, order: 2 },
          { title: "Determinants, Minors, and Cramer's Rule", durationMinutes: 30, order: 3 },
        ],
      },
      {
        title: "Vector Spaces and Subspaces",
        description: "Axiomatic vector spaces, linear combinations, spanning sets, and dimensional bases.",
        order: 2,
        lessons: [
          { title: "Vector Space Axioms and Subspace Criteria", durationMinutes: 35, order: 1 },
          { title: "Linear Independence, Spans, and Bases", durationMinutes: 35, order: 2 },
          { title: "Column Space, Null Space, and the Rank-Nullity Theorem", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Linear Transformations and Coordinate Systems",
        description: "Mapping geometries, matrix representations of transformations, and change of basis.",
        order: 3,
        lessons: [
          { title: "Linear Mappings, Kernels, and Ranges", durationMinutes: 35, order: 1 },
          { title: "Matrix Representations of Linear Transformations", durationMinutes: 35, order: 2 },
          { title: "Change of Basis and Coordinate Transformations", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Orthogonality and Projections",
        description: "Inner products, orthogonal bases, projection operators, and least squares minimization.",
        order: 4,
        lessons: [
          { title: "Inner Product Spaces, Norms, and Orthogonality", durationMinutes: 30, order: 1 },
          { title: "Gram-Schmidt Orthogonalization and QR Factorization", durationMinutes: 40, order: 2 },
          { title: "Orthogonal Projections and Least-Squares Approximations", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Eigenvalues, Eigenvectors, and Matrix Decompositions",
        description: "Characteristic equations, diagonalization, symmetric matrices, and singular value decomposition.",
        order: 5,
        lessons: [
          { title: "Characteristic Equations, Eigenvalues, and Eigenvectors", durationMinutes: 35, order: 1 },
          { title: "Matrix Diagonalization and Eigenspaces", durationMinutes: 40, order: 2 },
          { title: "Singular Value Decomposition (SVD) and PCA", durationMinutes: 45, order: 3 },
        ],
      },
    ],
  },

  // 6. Probability and Statistics
  {
    subjectName: "Probability and Statistics",
    chapters: [
      {
        title: "Probability Axioms and Conditional Reasoning",
        description: "Sample spaces, probability measures, conditional probability, and Bayesian inference.",
        order: 1,
        lessons: [
          { title: "Sample Spaces, Events, and Kolmogorov Axioms", durationMinutes: 25, order: 1 },
          { title: "Conditional Probability and Independence", durationMinutes: 30, order: 2 },
          { title: "Law of Total Probability and Bayes' Theorem", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Discrete Random Variables and Distributions",
        description: "Probability mass functions, expectations, variances, and canonical discrete distributions.",
        order: 2,
        lessons: [
          { title: "Random Variables, PMFs, and Expectation/Variance", durationMinutes: 30, order: 1 },
          { title: "Bernoulli, Binomial, and Geometric Distributions", durationMinutes: 35, order: 2 },
          { title: "Poisson Distribution and Poisson Process Modeling", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Continuous Random Variables and Distributions",
        description: "Density functions, cumulative distributions, Gaussian behavior, and joint distributions.",
        order: 3,
        lessons: [
          { title: "Continuous Probability Density Functions (PDFs)", durationMinutes: 30, order: 1 },
          { title: "Uniform, Exponential, and Normal Distributions", durationMinutes: 35, order: 2 },
          { title: "Joint Distributions, Marginal Densities, and Covariance", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Limit Theorems and Sampling Theory",
        description: "Convergence modes, Chebyshev bounds, Law of Large Numbers, and Central Limit Theorem.",
        order: 4,
        lessons: [
          { title: "Markov and Chebyshev Inequalities", durationMinutes: 30, order: 1 },
          { title: "Law of Large Numbers: Weak and Strong Forms", durationMinutes: 35, order: 2 },
          { title: "Central Limit Theorem and Sample Distributions", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Statistical Inference and Hypothesis Testing",
        description: "Parameter estimation, confidence intervals, hypothesis formulation, and statistical testing.",
        order: 5,
        lessons: [
          { title: "Point Estimation: Method of Moments and MLE", durationMinutes: 40, order: 1 },
          { title: "Confidence Intervals for Means and Proportions", durationMinutes: 35, order: 2 },
          { title: "Hypothesis Testing: Type I/II Errors and p-Values", durationMinutes: 45, order: 3 },
        ],
      },
    ],
  },

  // 7. Digital Logic Design
  {
    subjectName: "Digital Logic Design",
    chapters: [
      {
        title: "Boolean Algebra and Logic Gates",
        description: "Binary representations, Boolean theorems, universal logic gates, and timing fundamentals.",
        order: 1,
        lessons: [
          { title: "Binary Number Systems and Signed Representations", durationMinutes: 25, order: 1 },
          { title: "Boolean Theorems and De Morgan's Laws", durationMinutes: 30, order: 2 },
          { title: "Primitive and Universal Logic Gate Implementations", durationMinutes: 25, order: 3 },
        ],
      },
      {
        title: "Combinational Logic Minimization",
        description: "Canonical forms, Karnaugh mapping techniques, and algorithmic circuit optimization.",
        order: 2,
        lessons: [
          { title: "Canonical SOP and POS Formulations", durationMinutes: 30, order: 1 },
          { title: "Karnaugh Map (K-Map) Optimization up to 5 Variables", durationMinutes: 40, order: 2 },
          { title: "Arithmetic Combinational Blocks: Adders and ALU Elements", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Modular Combinational Components",
        description: "Multiplexers, decoders, priority encoders, and hardware description with Verilog.",
        order: 3,
        lessons: [
          { title: "Multiplexers, Demultiplexers, and Logic Synthesis", durationMinutes: 30, order: 1 },
          { title: "Decoders, Encoders, and Code Converters", durationMinutes: 30, order: 2 },
          { title: "Introduction to Hardware Description Languages (HDL)", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Sequential Circuits: Latches and Flip-Flops",
        description: "Bistable multivibrators, clocking methodologies, setup/hold constraints, and timing skew.",
        order: 4,
        lessons: [
          { title: "SR and D Latches: Level-Sensitive Memory", durationMinutes: 25, order: 1 },
          { title: "Edge-Triggered Flip-Flops: D, JK, and T Types", durationMinutes: 35, order: 2 },
          { title: "Timing Characteristics: Setup, Hold, and Propagation Delay", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Registers, Counters, and Finite State Machines",
        description: "Shift registers, synchronous counters, and state machine synthesis (Mealy/Moore).",
        order: 5,
        lessons: [
          { title: "Shift Registers and Parallel Load Registers", durationMinutes: 30, order: 1 },
          { title: "Synchronous and Asynchronous Binary Counters", durationMinutes: 35, order: 2 },
          { title: "Finite State Machine (FSM) Synthesis: Mealy and Moore", durationMinutes: 45, order: 3 },
        ],
      },
    ],
  },

  // 8. Computer Organization and Architecture
  {
    subjectName: "Computer Organization and Architecture",
    chapters: [
      {
        title: "Instruction Set Architectures and Register Transfer",
        description: "Machine instruction design, register file organization, addressing modes, and RISC/CISC trade-offs.",
        order: 1,
        lessons: [
          { title: "Instruction Formats, Addressing Modes, and Encodings", durationMinutes: 35, order: 1 },
          { title: "RISC vs. CISC Design Philosophies", durationMinutes: 30, order: 2 },
          { title: "Register Transfer Language (RTL) Micro-Operations", durationMinutes: 30, order: 3 },
        ],
      },
      {
        title: "Processor Datapath and Control Unit Design",
        description: "Single-cycle and multi-cycle execution datapaths, control unit states, and ALU integration.",
        order: 2,
        lessons: [
          { title: "Single-Cycle Datapath Design and Control Signals", durationMinutes: 40, order: 1 },
          { title: "Multi-Cycle Processor Architecture and State Machines", durationMinutes: 40, order: 2 },
          { title: "Hardwired vs. Microprogrammed Control Units", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Pipelining and Instruction-Level Parallelism",
        description: "Pipeline staging, structural/data/control hazards, branch prediction, and forwarding.",
        order: 3,
        lessons: [
          { title: "5-Stage Classic RISC Pipeline Overview", durationMinutes: 35, order: 1 },
          { title: "Pipeline Hazards: Structural, Data, and Control", durationMinutes: 45, order: 2 },
          { title: "Branch Prediction and Out-of-Order Execution", durationMinutes: 45, order: 3 },
        ],
      },
      {
        title: "Memory Hierarchy and Cache Architecture",
        description: "Locality principles, cache placement architectures, replacement policies, and write buffers.",
        order: 4,
        lessons: [
          { title: "Locality Principles and Memory Hierarchy Organization", durationMinutes: 25, order: 1 },
          { title: "Direct-Mapped, Set-Associative, and Fully-Associative Caches", durationMinutes: 40, order: 2 },
          { title: "Cache Write Policies, Miss Penalties, and Coherence", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Storage Systems, Virtual Memory, and I/O",
        description: "TLB translation, page table structures, DMA controllers, and bus arbitration protocols.",
        order: 5,
        lessons: [
          { title: "Virtual Memory, Paging, and Translation Lookaside Buffers", durationMinutes: 40, order: 1 },
          { title: "Direct Memory Access (DMA) and Bus Architectures", durationMinutes: 35, order: 2 },
          { title: "Interrupt Handling, RAID Configurations, and I/O Performance", durationMinutes: 40, order: 3 },
        ],
      },
    ],
  },

  // 9. Operating Systems
  {
    subjectName: "Operating Systems",
    chapters: [
      {
        title: "Operating System Architecture and Interfaces",
        description: "Kernel modes, system call boundaries, OS structure models, and initialization sequences.",
        order: 1,
        lessons: [
          { title: "Kernel vs. User Mode, Privileged Instructions, and Traps", durationMinutes: 30, order: 1 },
          { title: "System Call Mechanics and OS Architectural Models", durationMinutes: 30, order: 2 },
          { title: "Bootstrapping, Interrupt Handlers, and Context Switching", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Process and Thread Management",
        description: "Process states, scheduling queues, context transitions, thread models, and IPC channels.",
        order: 2,
        lessons: [
          { title: "Process Control Blocks (PCB) and Process Lifecycles", durationMinutes: 30, order: 1 },
          { title: "User-Level vs. Kernel-Level Threads and POSIX API", durationMinutes: 35, order: 2 },
          { title: "Inter-Process Communication: Pipes, Shared Memory, and Sockets", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "CPU Scheduling and Concurrency Control",
        description: "Scheduling algorithms, critical section synchronization, semaphores, and condition variables.",
        order: 3,
        lessons: [
          { title: "CPU Scheduling: FCFS, SJF, Priority, and Round Robin", durationMinutes: 35, order: 1 },
          { title: "The Critical Section Problem and Hardware Atomic Primitives", durationMinutes: 40, order: 2 },
          { title: "Mutexes, Counting Semaphores, and Monitors", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Deadlocks and Multi-Resource Allocation",
        description: "Deadlock characterization, Banker's avoidance algorithm, detection mechanisms, and recovery.",
        order: 4,
        lessons: [
          { title: "Coffman Deadlock Conditions and Resource Allocation Graphs", durationMinutes: 25, order: 1 },
          { title: "Deadlock Avoidance: Banker's Algorithm", durationMinutes: 45, order: 2 },
          { title: "Deadlock Detection, Recovery Strategies, and Starvation", durationMinutes: 30, order: 3 },
        ],
      },
      {
        title: "Memory Management and File Systems",
        description: "Paging structures, demand paging, page replacement algorithms, and inode file systems.",
        order: 5,
        lessons: [
          { title: "Contiguous Allocation, Segmentation, and Multi-Level Paging", durationMinutes: 35, order: 1 },
          { title: "Virtual Memory, Page Faults, and Replacement Algorithms (LRU)", durationMinutes: 40, order: 2 },
          { title: "File System Implementation: Inodes, Allocation, and Disk Scheduling", durationMinutes: 40, order: 3 },
        ],
      },
    ],
  },

  // 10. Database Management Systems
  {
    subjectName: "Database Management Systems",
    chapters: [
      {
        title: "Relational Data Models and Algebra",
        description: "ANSI-SPARC database architecture, relational invariants, and relational algebra operators.",
        order: 1,
        lessons: [
          { title: "Three-Schema Architecture and Data Independence", durationMinutes: 25, order: 1 },
          { title: "The Relational Model: Tuples, Domains, and Integrity Constraints", durationMinutes: 30, order: 2 },
          { title: "Relational Algebra: Select, Project, Join, and Set Operations", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "SQL Query Formulation and Data Definition",
        description: "DDL schemas, DML manipulation, complex join logic, subqueries, and window functions.",
        order: 2,
        lessons: [
          { title: "Schema Definition, Foreign Keys, and Check Constraints", durationMinutes: 30, order: 1 },
          { title: "Aggregation, Grouping, and Nested Subqueries", durationMinutes: 35, order: 2 },
          { title: "Advanced Joins, CTEs, and Analytic Window Functions", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Conceptual Modeling and Normalization Theory",
        description: "Entity-relationship modeling, functional dependency closure, and normal form validation.",
        order: 3,
        lessons: [
          { title: "Entity-Relationship (ER) and Enhanced ER Modeling", durationMinutes: 35, order: 1 },
          { title: "Functional Dependencies and Attribute Closures", durationMinutes: 35, order: 2 },
          { title: "Normalization: 1NF, 2NF, 3NF, and BCNF Decompositions", durationMinutes: 45, order: 3 },
        ],
      },
      {
        title: "Storage Layouts, Indexing, and Query Optimization",
        description: "Slotted-page disk layouts, B+ Tree index structures, and cost-based query execution plans.",
        order: 4,
        lessons: [
          { title: "Buffer Pools, Slotted Pages, and File Organization", durationMinutes: 35, order: 1 },
          { title: "B+ Tree and Hash Index Structures", durationMinutes: 40, order: 2 },
          { title: "Relational Query Evaluation Plans and Cost Estimation", durationMinutes: 45, order: 3 },
        ],
      },
      {
        title: "Transactions, Concurrency, and Crash Recovery",
        description: "ACID properties, serializability, two-phase locking, and write-ahead logging (ARIES).",
        order: 5,
        lessons: [
          { title: "Transactions, Serializability, and Anomalies", durationMinutes: 30, order: 1 },
          { title: "Two-Phase Locking (2PL), MVCC, and Deadlock Handling", durationMinutes: 40, order: 2 },
          { title: "Write-Ahead Logging (WAL) and ARIES Crash Recovery", durationMinutes: 45, order: 3 },
        ],
      },
    ],
  },

  // 11. Software Engineering
  {
    subjectName: "Software Engineering",
    chapters: [
      {
        title: "Software Process Models and Agile Methodologies",
        description: "Software engineering lifecycle frameworks, plan-driven vs. iterative paradigms, and Scrum practices.",
        order: 1,
        lessons: [
          { title: "Software Lifecycle Foundations and Process Models", durationMinutes: 25, order: 1 },
          { title: "Agile Manifesto, Scrum Ceremonies, and Kanban Boards", durationMinutes: 30, order: 2 },
          { title: "Continuous Delivery and Shift-Left Quality Engineering", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Requirements Engineering and Specification",
        description: "Stakeholder elicitation, user stories, acceptance criteria, and software requirement specifications.",
        order: 2,
        lessons: [
          { title: "Functional vs. Non-Functional Requirements Architecture", durationMinutes: 25, order: 1 },
          { title: "User Stories, Use Case Modeling, and Domain Analysis", durationMinutes: 35, order: 2 },
          { title: "Software Requirements Specification (SRS) Standards", durationMinutes: 30, order: 3 },
        ],
      },
      {
        title: "Software Architecture and Structural Design",
        description: "Architectural patterns, modularity, coupling, cohesion, and UML structural modeling.",
        order: 3,
        lessons: [
          { title: "Architectural Styles: Monolith, Layered, and Microservices", durationMinutes: 40, order: 1 },
          { title: "UML Modeling: Class, Sequence, and Activity Diagrams", durationMinutes: 35, order: 2 },
          { title: "Coupling, Cohesion, and Modular Decoupling Strategies", durationMinutes: 30, order: 3 },
        ],
      },
      {
        title: "Verification, Validation, and Testing",
        description: "Testing pyramids, test-driven development (TDD), white-box/black-box coverage, and mutation testing.",
        order: 4,
        lessons: [
          { title: "The Testing Pyramid: Unit, Integration, and E2E Tests", durationMinutes: 30, order: 1 },
          { title: "Black-Box vs. White-Box Coverage Metrics (Branch, Path)", durationMinutes: 35, order: 2 },
          { title: "Test-Driven Development (TDD) and Automated Mocking", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "DevOps, Maintenance, and Quality Metrics",
        description: "CI/CD pipeline automation, version control branching strategies, refactoring, and technical debt.",
        order: 5,
        lessons: [
          { title: "CI/CD Pipeline Construction and Release Orchestration", durationMinutes: 35, order: 1 },
          { title: "Branching Strategies: GitFlow vs. Trunk-Based Development", durationMinutes: 30, order: 2 },
          { title: "Refactoring, Code Smell Identification, and Technical Debt", durationMinutes: 35, order: 3 },
        ],
      },
    ],
  },

  // 12. Theory of Computation
  {
    subjectName: "Theory of Computation",
    chapters: [
      {
        title: "Regular Languages and Finite Automata",
        description: "Formal alphabet definitions, deterministic/nondeterministic automata, and subset construction.",
        order: 1,
        lessons: [
          { title: "Formal Alphabets, Strings, and Language Definitions", durationMinutes: 25, order: 1 },
          { title: "Deterministic Finite Automata (DFA) and Minimization", durationMinutes: 35, order: 2 },
          { title: "Nondeterministic Finite Automata (NFA) to DFA Subset Construction", durationMinutes: 40, order: 3 },
          { title: "Regular Expressions, Kleene's Theorem, and Pumping Lemma", durationMinutes: 45, order: 4 },
        ],
      },
      {
        title: "Context-Free Languages and Pushdown Automata",
        description: "Context-free grammars, parse tree ambiguity, pushdown automata models, and pumping lemma.",
        order: 2,
        lessons: [
          { title: "Context-Free Grammars (CFG) and Parse Tree Derivations", durationMinutes: 35, order: 1 },
          { title: "Ambiguity, Chomsky Normal Form (CNF), and Parsing", durationMinutes: 40, order: 2 },
          { title: "Pushdown Automata (PDA) Execution Semantics", durationMinutes: 40, order: 3 },
          { title: "Pumping Lemma for Context-Free Languages", durationMinutes: 40, order: 4 },
        ],
      },
      {
        title: "Turing Machines and Computability",
        description: "Formal Turing machine models, tape transitions, universal machines, and Church-Turing thesis.",
        order: 3,
        lessons: [
          { title: "Turing Machine Formalism and Instantaneous Descriptions", durationMinutes: 40, order: 1 },
          { title: "Multi-Tape and Nondeterministic Turing Machine Equivalence", durationMinutes: 45, order: 2 },
          { title: "The Church-Turing Thesis and Decidable Languages", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Decidability and Undecidability",
        description: "Diagonalization methods, the Halting Problem, mapping reductions, and Rice's theorem.",
        order: 4,
        lessons: [
          { title: "The Halting Problem and Diagonalization Proofs", durationMinutes: 40, order: 1 },
          { title: "Mapping Reductions and Undecidability Proofs", durationMinutes: 45, order: 2 },
          { title: "Rice's Theorem on Semantic Properties of Programs", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Computational Complexity: P and NP",
        description: "Time/space complexity classes, polynomial verifiers, NP-completeness, and Cook-Levin theorem.",
        order: 5,
        lessons: [
          { title: "Complexity Classes P, NP, and Polynomial Verification", durationMinutes: 40, order: 1 },
          { title: "Polynomial-Time Reductions and the Cook-Levin Theorem", durationMinutes: 45, order: 2 },
          { title: "Classic NP-Complete Problems: 3SAT, Clique, and Vertex Cover", durationMinutes: 50, order: 3 },
        ],
      },
    ],
  },

  // 13. Compiler Design
  {
    subjectName: "Compiler Design",
    chapters: [
      {
        title: "Lexical Analysis and Token Recognition",
        description: "Scanning pipelines, regular expression matching, tokenization, and scanner generator tools.",
        order: 1,
        lessons: [
          { title: "Compiler Pipeline Architecture and Phase Organization", durationMinutes: 25, order: 1 },
          { title: "Token Specifications, Transition Diagrams, and Scanners", durationMinutes: 30, order: 2 },
          { title: "Automated Lexer Generation with Flex/Lex", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Syntax Analysis: Top-Down and Bottom-Up",
        description: "Context-free parsing, LL(1) grammars, LR(0)/SLR(1)/LALR(1) tables, and shift-reduce parsing.",
        order: 2,
        lessons: [
          { title: "Top-Down Parsing: FIRST, FOLLOW, and LL(1) Tables", durationMinutes: 45, order: 1 },
          { title: "Shift-Reduce Parsing and LR(0)/SLR(1) Item Sets", durationMinutes: 50, order: 2 },
          { title: "LALR(1) Parsing and Parser Generators (Bison/Yacc)", durationMinutes: 45, order: 3 },
        ],
      },
      {
        title: "Semantic Analysis and Type Systems",
        description: "Syntax-directed definitions, symbol table scoping, type checking, and semantic validation.",
        order: 3,
        lessons: [
          { title: "Syntax-Directed Definitions: Synthesized vs. Inherited", durationMinutes: 40, order: 1 },
          { title: "Symbol Table Hierarchies and Scope Resolution", durationMinutes: 35, order: 2 },
          { title: "Type Checking, Type Equivalence, and Coercion", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Intermediate Representations and Runtime Layout",
        description: "Abstract syntax trees, three-address code, SSA form, activation records, and stack frames.",
        order: 4,
        lessons: [
          { title: "Intermediate Representations: TAC, ASTs, and SSA Form", durationMinutes: 45, order: 1 },
          { title: "Runtime Storage Organization and Activation Records", durationMinutes: 40, order: 2 },
          { title: "Parameter Passing Mechanisms and Return Value Conventions", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Code Optimization and Target Code Generation",
        description: "Control flow graphs, dataflow analysis, register allocation by graph coloring, and instruction selection.",
        order: 5,
        lessons: [
          { title: "Basic Blocks, Control Flow Graphs (CFGs), and Loop Invariants", durationMinutes: 40, order: 1 },
          { title: "Dataflow Analysis: Liveness, Reaching Definitions, and Dead Code", durationMinutes: 45, order: 2 },
          { title: "Register Allocation via Graph Coloring and Instruction Selection", durationMinutes: 50, order: 3 },
        ],
      },
    ],
  },

  // 14. Computer Networks
  {
    subjectName: "Computer Networks",
    chapters: [
      {
        title: "Network Fundamentals and Architecture",
        description: "Packet switching paradigms, network topologies, performance metrics, and OSI/TCP-IP models.",
        order: 1,
        lessons: [
          { title: "Packet vs. Circuit Switching and Network Topologies", durationMinutes: 25, order: 1 },
          { title: "Layered Models: The 5-Layer Internet Architecture", durationMinutes: 30, order: 2 },
          { title: "Delay, Jitter, Packet Loss, and Throughput Foundations", durationMinutes: 30, order: 3 },
        ],
      },
      {
        title: "Application Layer Protocols",
        description: "DNS resolution, HTTP versions, transport socket programming, and client-server protocols.",
        order: 2,
        lessons: [
          { title: "The Domain Name System (DNS) Architecture and Queries", durationMinutes: 30, order: 1 },
          { title: "HTTP Evolution: HTTP/1.1, HTTP/2, and HTTP/3 QUIC", durationMinutes: 35, order: 2 },
          { title: "Socket Programming API and Client-Server Communication", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Transport Layer: Reliability and Congestion Control",
        description: "UDP datagrams, reliable data transfer protocols, TCP state machines, and AIMD congestion control.",
        order: 3,
        lessons: [
          { title: "Transport Demultiplexing and Connectionless UDP", durationMinutes: 30, order: 1 },
          { title: "Reliable Data Transfer Principles (Sliding Window)", durationMinutes: 40, order: 2 },
          { title: "TCP Connection Management and Flow Control", durationMinutes: 40, order: 3 },
          { title: "TCP Congestion Control: Slow Start, AIMD, and Fast Recovery", durationMinutes: 45, order: 4 },
        ],
      },
      {
        title: "Network Layer: Routing and Forwarding",
        description: "IP addressing, CIDR subnetting, intra-domain (OSPF) and inter-domain (BGP) routing algorithms.",
        order: 4,
        lessons: [
          { title: "IPv4 Addressing, Subnetting (CIDR), and NAT", durationMinutes: 40, order: 1 },
          { title: "IPv6 Architecture and Dual-Stack Migration", durationMinutes: 30, order: 2 },
          { title: "Intra-AS Routing: OSPF and Link-State Algorithms", durationMinutes: 45, order: 3 },
          { title: "Inter-AS Routing: BGP and Path-Vector Protocols", durationMinutes: 45, order: 4 },
        ],
      },
      {
        title: "Link Layer, Local Area Networks, and Wireless",
        description: "Error detection (CRC), CSMA/CD, MAC addressing, Layer 2 switching, and 802.11 wireless.",
        order: 5,
        lessons: [
          { title: "Error Detection: Parity, Checksums, and CRC", durationMinutes: 30, order: 1 },
          { title: "MAC Addressing, ARP, and Ethernet Switching Mechanics", durationMinutes: 35, order: 2 },
          { title: "IEEE 802.11 Wireless LANs and CSMA/CA Multiple Access", durationMinutes: 35, order: 3 },
        ],
      },
    ],
  },

  // 15. Distributed Systems
  {
    subjectName: "Distributed Systems",
    chapters: [
      {
        title: "Distributed Communication and Architectures",
        description: "Distributed system properties, failure fallacies, RPC/gRPC protocols, and message queues.",
        order: 1,
        lessons: [
          { title: "Distributed System Principles and Fallacies", durationMinutes: 30, order: 1 },
          { title: "Client-Server, P2P, and Microservice Topologies", durationMinutes: 35, order: 2 },
          { title: "Remote Procedure Calls (RPC) and Serialization Protocols", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Time, Ordering, and Global State",
        description: "Clock synchronization, Lamport logical clocks, vector timestamps, and snapshot algorithms.",
        order: 2,
        lessons: [
          { title: "Physical Clock Synchronization: NTP and PTP", durationMinutes: 30, order: 1 },
          { title: "Lamport Timestamps and Vector Clock Mechanics", durationMinutes: 40, order: 2 },
          { title: "Chandy-Lamport Global Snapshot Algorithm", durationMinutes: 45, order: 3 },
        ],
      },
      {
        title: "Mutual Exclusion and Leader Election",
        description: "Distributed mutual exclusion, election algorithms (Bully/Ring), and state consensus.",
        order: 3,
        lessons: [
          { title: "Distributed Mutual Exclusion: Token vs. Permission Based", durationMinutes: 40, order: 1 },
          { title: "Leader Election Algorithms: Bully and Ring Models", durationMinutes: 35, order: 2 },
          { title: "FLP Impossibility Theorem and Consensus Boundaries", durationMinutes: 45, order: 3 },
        ],
      },
      {
        title: "Consensus Protocols and Replication",
        description: "Paxos, Raft consensus algorithm, state machine replication, and Byzantine fault tolerance.",
        order: 4,
        lessons: [
          { title: "State Machine Replication Foundations", durationMinutes: 35, order: 1 },
          { title: "The Raft Consensus Algorithm: Election and Log Replication", durationMinutes: 50, order: 2 },
          { title: "Classic Paxos and Byzantine Fault Tolerance (BFT)", durationMinutes: 50, order: 3 },
        ],
      },
      {
        title: "Consistency Models and Scalable Storage",
        description: "CAP theorem, PACELC, eventual vs. linearizable consistency, and distributed storage.",
        order: 5,
        lessons: [
          { title: "Consistency Models: Linearizable to Eventual Consistency", durationMinutes: 45, order: 1 },
          { title: "The CAP Theorem, PACELC, and Practical Trade-Offs", durationMinutes: 40, order: 2 },
          { title: "Consistent Hashing and Quorum-Replicated Key-Value Stores", durationMinutes: 45, order: 3 },
        ],
      },
    ],
  },

  // 16. Artificial Intelligence
  {
    subjectName: "Artificial Intelligence",
    chapters: [
      {
        title: "Intelligent Agents and Environment Modeling",
        description: "Agent architectures, rationality definitions, task environments, and state-space formulations.",
        order: 1,
        lessons: [
          { title: "The AI Paradigm, Rationality, and Agent Architectures", durationMinutes: 25, order: 1 },
          { title: "Task Environment Classification (PEAS Framework)", durationMinutes: 30, order: 2 },
          { title: "Problem Formulation and State-Space Representations", durationMinutes: 30, order: 3 },
        ],
      },
      {
        title: "Heuristic and Adversarial Search",
        description: "Informed search strategies, A* evaluation, heuristic design, Minimax, and Alpha-Beta pruning.",
        order: 2,
        lessons: [
          { title: "Uninformed vs. Informed Search: Greedy and A* Algorithms", durationMinutes: 45, order: 1 },
          { title: "Heuristic Admissibility and Dominance Verification", durationMinutes: 35, order: 2 },
          { title: "Adversarial Search: Minimax and Alpha-Beta Pruning", durationMinutes: 45, order: 3 },
        ],
      },
      {
        title: "Constraint Satisfaction and Optimization",
        description: "Constraint satisfaction problems, backtracking search, forward checking, and local search.",
        order: 3,
        lessons: [
          { title: "Constraint Satisfaction Problems (CSP) and AC-3 Filtering", durationMinutes: 40, order: 1 },
          { title: "Backtracking Search with MRV and LCV Heuristics", durationMinutes: 35, order: 2 },
          { title: "Local Search Optimization: Hill Climbing and Simulated Annealing", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Knowledge Representation and First-Order Logic",
        description: "First-order logic models, ontological engineering, inference engines, and resolution refutation.",
        order: 4,
        lessons: [
          { title: "First-Order Logic (FOL) Syntax and Semantics", durationMinutes: 35, order: 1 },
          { title: "Forward and Backward Chaining Inference Engines", durationMinutes: 40, order: 2 },
          { title: "Clausal Normal Form and Resolution Theorem Proving", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Probabilistic Reasoning and Decision Processes",
        description: "Bayesian networks, exact/approximate inference, Markov decision processes, and Bellman equations.",
        order: 5,
        lessons: [
          { title: "Bayesian Belief Networks and Conditional Independence", durationMinutes: 45, order: 1 },
          { title: "Exact and MCMC Sampling Inference in Bayes Nets", durationMinutes: 45, order: 2 },
          { title: "Markov Decision Processes (MDPs) and Bellman Equations", durationMinutes: 50, order: 3 },
        ],
      },
    ],
  },

  // 17. Machine Learning
  {
    subjectName: "Machine Learning",
    chapters: [
      {
        title: "Learning Foundations and Preprocessing",
        description: "Taxonomy of learning, empirical risk minimization, feature preprocessing, and validation splits.",
        order: 1,
        lessons: [
          { title: "Supervised, Unsupervised, and Reinforcement Learning Taxonomy", durationMinutes: 25, order: 1 },
          { title: "Feature Preprocessing: Normalization, Scaling, and Encoding", durationMinutes: 30, order: 2 },
          { title: "Bias-Variance Tradeoff and Cross-Validation Strategies", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Linear Models and Gradient Optimization",
        description: "Ordinary least squares, gradient descent variants, regularized regression, and logistic classification.",
        order: 2,
        lessons: [
          { title: "Linear Regression and Analytical OLS Formulation", durationMinutes: 35, order: 1 },
          { title: "Batch, Stochastic, and Mini-Batch Gradient Descent", durationMinutes: 40, order: 2 },
          { title: "L1 (Lasso) and L2 (Ridge) Regularization", durationMinutes: 35, order: 3 },
          { title: "Logistic Regression and Binary Cross-Entropy Loss", durationMinutes: 40, order: 4 },
        ],
      },
      {
        title: "Tree-Based Models and Ensemble Learning",
        description: "Decision trees, impurity measures, bagging, random forests, and gradient boosting algorithms.",
        order: 3,
        lessons: [
          { title: "Decision Trees: Gini Impurity, Information Gain, and Pruning", durationMinutes: 35, order: 1 },
          { title: "Bootstrap Aggregation (Bagging) and Random Forests", durationMinutes: 40, order: 2 },
          { title: "Boosting Frameworks: AdaBoost, Gradient Boosting, and XGBoost", durationMinutes: 45, order: 3 },
        ],
      },
      {
        title: "Support Vector Machines and Kernel Methods",
        description: "Maximum margin separation, slack variables, dual formulations, and non-linear kernel tricks.",
        order: 4,
        lessons: [
          { title: "Maximum Margin Hyperplanes and Hard-Margin SVM", durationMinutes: 35, order: 1 },
          { title: "Soft-Margin SVM and Hinge Loss Optimization", durationMinutes: 40, order: 2 },
          { title: "Kernel Trick: Polynomial and Radial Basis Function (RBF) Kernels", durationMinutes: 45, order: 3 },
        ],
      },
      {
        title: "Unsupervised Clustering and Deep Learning Foundations",
        description: "K-Means, PCA dimensionality reduction, feedforward neural networks, and backpropagation.",
        order: 5,
        lessons: [
          { title: "Clustering Algorithms: K-Means, K-Means++, and Hierarchical", durationMinutes: 35, order: 1 },
          { title: "Dimensionality Reduction: Principal Component Analysis (PCA)", durationMinutes: 40, order: 2 },
          { title: "Multilayer Perceptrons (MLP) and Backpropagation Calculus", durationMinutes: 50, order: 3 },
        ],
      },
    ],
  },

  // 18. Cybersecurity
  {
    subjectName: "Cybersecurity",
    chapters: [
      {
        title: "Security Principles and Threat Modeling",
        description: "CIA triad, defense-in-depth, zero-trust frameworks, and threat modeling methodologies.",
        order: 1,
        lessons: [
          { title: "The CIA Triad, Defense-in-Depth, and Least Privilege", durationMinutes: 25, order: 1 },
          { title: "Threat Modeling with STRIDE and Attack Trees", durationMinutes: 35, order: 2 },
          { title: "Zero Trust Architecture Principles and Verification", durationMinutes: 30, order: 3 },
        ],
      },
      {
        title: "Cryptographic Foundations and Public Key Systems",
        description: "Symmetric ciphers, asymmetric mathematics, hashing algorithms, and PKI infrastructure.",
        order: 2,
        lessons: [
          { title: "Symmetric Ciphers (AES) and Block Cipher Modes (GCM)", durationMinutes: 40, order: 1 },
          { title: "Asymmetric Cryptography: RSA and Diffie-Hellman Key Exchange", durationMinutes: 45, order: 2 },
          { title: "Cryptographic Hashes (SHA-256) and Digital Signatures (PKI)", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Network Security and Protocol Defenses",
        description: "TLS handshakes, packet filtering firewalls, IDS/IPS architectures, and network attack vectors.",
        order: 3,
        lessons: [
          { title: "Transport Layer Security (TLS 1.3) Handshake Mechanics", durationMinutes: 40, order: 1 },
          { title: "Firewalls, Intrusion Detection (IDS), and Prevention Systems", durationMinutes: 35, order: 2 },
          { title: "Network Attack Mitigation: MitM, DNS Poisoning, and DDoS", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Software Vulnerabilities and Memory Exploits",
        description: "Buffer overflows, memory safety flaws, ROP exploitation, and binary hardening mitigations.",
        order: 4,
        lessons: [
          { title: "Memory Corruption: Stack Buffer Overflows and Shellcode", durationMinutes: 45, order: 1 },
          { title: "Hardware and OS Defenses: ASLR, DEP/NX, and Stack Canaries", durationMinutes: 35, order: 2 },
          { title: "Return-Oriented Programming (ROP) and Format String Flaws", durationMinutes: 45, order: 3 },
        ],
      },
      {
        title: "Identity, Access Management, and Web Security",
        description: "Authentication protocols (OAuth 2.0/OIDC), access control (RBAC), and web vulnerability analysis.",
        order: 5,
        lessons: [
          { title: "Authentication Protocols: Multi-Factor Authentication and OAuth 2.0", durationMinutes: 40, order: 1 },
          { title: "Access Control Architectures: RBAC, ABAC, and Capability Lists", durationMinutes: 35, order: 2 },
          { title: "OWASP Top 10 Web Vulnerability Analysis and Defenses", durationMinutes: 40, order: 3 },
        ],
      },
    ],
  },

  // 19. Web Engineering
  {
    subjectName: "Web Engineering",
    chapters: [
      {
        title: "Web Protocols and Rendering Mechanics",
        description: "HTTP protocol evolution, browser rendering engines, DOM parsing, and critical rendering path.",
        order: 1,
        lessons: [
          { title: "The Client-Server Web Model and Browser Architecture", durationMinutes: 30, order: 1 },
          { title: "HTTP Protocol Dynamics: Headers, Status Codes, and HTTP/2/3", durationMinutes: 35, order: 2 },
          { title: "The Critical Rendering Path: DOM, CSSOM, and Paint Cycles", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Advanced Frontend Architecture",
        description: "Component design, reactive state management, virtual DOM reconciliation, and rendering modes.",
        order: 2,
        lessons: [
          { title: "Component Architectures and Unidirectional Data Flow", durationMinutes: 40, order: 1 },
          { title: "Virtual DOM Reconciliation and Reactive State Management", durationMinutes: 40, order: 2 },
          { title: "Rendering Strategies: CSR, SSR, SSG, and Hybrid ISR", durationMinutes: 45, order: 3 },
        ],
      },
      {
        title: "API Design and Backend Integration",
        description: "RESTful principles, GraphQL schemas, real-time WebSockets, and authentication middleware.",
        order: 3,
        lessons: [
          { title: "RESTful API Architectural Principles and Resource Design", durationMinutes: 35, order: 1 },
          { title: "GraphQL Architectures: Schemas, Queries, and N+1 Solvers", durationMinutes: 40, order: 2 },
          { title: "Real-Time Systems: WebSockets and Server-Sent Events (SSE)", durationMinutes: 35, order: 3 },
        ],
      },
      {
        title: "Web Performance and Edge Caching",
        description: "Core Web Vitals, code splitting, asset optimization, CDNs, and HTTP cache headers.",
        order: 4,
        lessons: [
          { title: "Core Web Vitals Metrics: LCP, INP, and CLS Optimization", durationMinutes: 35, order: 1 },
          { title: "Asset Optimization: Tree-Shaking, Bundling, and Code Splitting", durationMinutes: 35, order: 2 },
          { title: "Edge Caching, CDNs, and HTTP Cache-Control Strategies", durationMinutes: 40, order: 3 },
        ],
      },
      {
        title: "Web Security and Application Resilience",
        description: "Cross-site scripting (XSS), CSRF mitigations, Content Security Policy, and Service Workers.",
        order: 5,
        lessons: [
          { title: "XSS Defenses, Sanitization, and Content Security Policy (CSP)", durationMinutes: 40, order: 1 },
          { title: "CSRF Protections, SameSite Cookie Flags, and CORS Policies", durationMinutes: 35, order: 2 },
          { title: "Progressive Web Apps (PWAs) and Service Worker Caching", durationMinutes: 40, order: 3 },
        ],
      },
    ],
  },
];

