import { PrismaClient } from "@prisma/client";

export interface EducationalSeedData {
  subjectName: string; // or fallback name
  lessonTitle: string;
  overview: string;
  summary: string;
  readingTimeMinutes: number;
  concepts: Array<{ title: string; explanation: string; order: number }>;
  terms: Array<{ term: string; definition: string; order: number }>;
  steps: Array<{ title: string; description: string; order: number }>;
  quizQuestions: Array<{
    question: string;
    options: string[];
    correctOptionIndex: number;
    explanation: string;
    order: number;
  }>;
}

export const EDUCATIONAL_BREAKDOWNS: EducationalSeedData[] = [
  // 1. Programming Fundamentals: Architecture of a Computer Program
  {
    subjectName: "Programming Fundamentals",
    lessonTitle: "Architecture of a Computer Program",
    overview:
      "A computer program is a structured collection of instructions and state transitions designed to execute on a physical or virtual machine. At the lowest hardware level, programs conform to the Von Neumann architecture, where both instructions and data share the same addressable memory space. Understanding the lifecycle of a program—from high-level source code to binary machine instructions loaded into memory segments—is fundamental to writing correct, efficient, and secure software.",
    summary:
      "Programs execute within organized memory segments (Text, Data, BSS, Heap, Stack) following the CPU's fetch-decode-execute instruction cycle. Program counter and CPU registers orchestrate sequential flow and dynamic branching.",
    readingTimeMinutes: 7,
    concepts: [
      {
        order: 1,
        title: "Von Neumann Stored-Program Concept",
        explanation:
          "Programs and data reside together in the same unified primary memory (RAM). The Central Processing Unit (CPU) continuously cycles through fetch, decode, and execute stages, guided by the Program Counter (PC) register pointing to memory addresses.",
      },
      {
        order: 2,
        title: "Process Memory Segments",
        explanation:
          "When an executable is loaded by the OS, it is assigned a virtual address space split into distinct regions: the Text Segment (read-only machine instructions), Data Segment (initialized globals/statics), BSS Segment (uninitialized globals zeroed at launch), the Heap (dynamically allocated runtime memory growing upward), and the Stack (activation frames growing downward).",
      },
      {
        order: 3,
        title: "Instruction Set Architecture (ISA)",
        explanation:
          "The ISA acts as the formal abstraction boundary between hardware and software, defining the available machine instructions, register banks, memory addressing modes, and word size (e.g., x86-64, ARM64, RISC-V).",
      },
    ],
    terms: [
      {
        order: 1,
        term: "Program Counter (PC)",
        definition:
          "A specialized processor register that holds the memory address of the next sequential machine instruction to be fetched and executed.",
      },
      {
        order: 2,
        term: "Virtual Address Space",
        definition:
          "The isolated range of memory addresses that the operating system assigns to a running process, mapped to physical RAM via page tables and the Memory Management Unit (MMU).",
      },
      {
        order: 3,
        term: "Stack Frame (Activation Record)",
        definition:
          "A contiguous block of memory allocated on the call stack containing a function's local variables, arguments, saved frame pointer, and return address.",
      },
      {
        order: 4,
        term: "BSS Segment",
        definition:
          "'Block Started by Symbol' segment in object files and executables containing statically-allocated global variables that are uninitialized or initialized to zero prior to runtime.",
      },
    ],
    steps: [
      {
        order: 1,
        title: "High-Level Source Code Formulation",
        description:
          "Developers express algorithmic intent in structured programming languages (C, C++, Rust), decomposing logic into functions, variables, and control structures.",
      },
      {
        order: 2,
        title: "Compilation and Linking into Executable Binary",
        description:
          "The compiler transforms source syntax into assembly, the assembler produces machine code object files (.o/.obj), and the linker resolves external symbol references into an ELF/Mach-O/PE binary file.",
      },
      {
        order: 3,
        title: "Operating System Process Spawning and Loading",
        description:
          "The kernel's program loader reads the binary header, sets up virtual memory pages, copies Text and Data segments into memory, initializes the stack with arguments/environment, and sets the PC to the entry point.",
      },
      {
        order: 4,
        title: "CPU Fetch-Decode-Execute Cycle",
        description:
          "The processor hardware fetches machine words from the memory bus, decodes opcodes into control signals, performs arithmetic or logical operations via the ALU, and persists state in registers or memory.",
      },
    ],
    quizQuestions: [
      {
        order: 1,
        question: "Which process memory segment stores dynamically allocated memory created at runtime (e.g. malloc/new)?",
        options: ["Text Segment", "Heap Segment", "Stack Segment", "BSS Segment"],
        correctOptionIndex: 1,
        explanation:
          "The Heap is the pool of memory used for dynamic runtime allocations (malloc, free, new, delete), which grows toward higher memory addresses opposite the Stack.",
      },
      {
        order: 2,
        question: "What is the primary role of the CPU's Program Counter (PC) register?",
        options: [
          "Tracking the count of CPU cycles elapsed",
          "Holding the memory address of the next instruction to fetch",
          "Storing the return value of the current function",
          "Buffering data read from the L1 cache",
        ],
        correctOptionIndex: 1,
        explanation:
          "The Program Counter (also known as Instruction Pointer in x86) maintains the memory address of the next instruction scheduled for the fetch-decode-execute cycle.",
      },
      {
        order: 3,
        question: "Under the standard virtual memory layout on modern operating systems, in which direction does the Call Stack typically grow?",
        options: [
          "From lower memory addresses to higher memory addresses",
          "From higher memory addresses toward lower memory addresses",
          "It remains at a fixed memory address without resizing",
          "In non-contiguous random memory pages allocated by the scheduler",
        ],
        correctOptionIndex: 1,
        explanation:
          "On major architectures (such as x86-64), the Call Stack starts near the top of the virtual address space and grows downward toward lower memory addresses as new stack frames are pushed.",
      },
    ],
  },

  // 2. Programming Fundamentals: Compilers, Linkers, and the Build Process
  {
    subjectName: "Programming Fundamentals",
    lessonTitle: "Compilers, Linkers, and the Build Process",
    overview:
      "Transforming human-readable source code into bare-metal machine instructions involves a multi-stage translation pipeline: Preprocessing, Compilation, Assembly, and Linking. Each phase performs rigorous lexical, syntactic, semantic, and relational transformations. Mastering this pipeline enables developers to diagnose subtle compilation errors, undefined reference linking failures, and binary dependency issues.",
    summary:
      "The C/C++ compilation pipeline consists of 4 distinct phases: Preprocessor expands directives, Compiler emits assembly, Assembler creates relocatable object files, and Linker combines object files and libraries into an executable.",
    readingTimeMinutes: 8,
    concepts: [
      {
        order: 1,
        title: "Lexical, Syntactic, and Semantic Analysis",
        explanation:
          "The compiler front-end tokenizes characters into lexemes, builds an Abstract Syntax Tree (AST) matching formal language grammar, and enforces static type-safety, scope visibility, and control-flow invariants.",
      },
      {
        order: 2,
        title: "Relocatable Object Files and Symbol Tables",
        explanation:
          "The assembler produces relocatable object files (.o) containing machine code with placeholder addresses. A Symbol Table catalogs all exported identifiers (functions, globals) and unresolved external dependencies.",
      },
      {
        order: 3,
        title: "Static vs. Dynamic Linking",
        explanation:
          "Static linkers bundle library code directly into the final binary at compile time. Dynamic linkers defer resolution until load time or runtime via shared objects (.so/.dll), saving disk and memory footprints.",
      },
    ],
    terms: [
      {
        order: 1,
        term: "Preprocessor",
        definition:
          "The initial text-processing pass that expands macro definitions (#define), evaluates conditional inclusions (#ifdef), and inserts header files (#include) before compilation.",
      },
      {
        order: 2,
        term: "Abstract Syntax Tree (AST)",
        definition:
          "A hierarchical tree data structure representing the abstract syntactic structure of source code, used by compilers for semantic analysis and intermediate representation (IR) generation.",
      },
      {
        order: 3,
        term: "Relocation",
        definition:
          "The linker process of merging separate code and data sections and updating symbolic memory references with final absolute or program-relative addresses.",
      },
    ],
    steps: [
      {
        order: 1,
        title: "Preprocessing Stage",
        description:
          "Header files are inlined, macros are replaced, and comments are stripped, yielding pure preprocessed translation units (.i).",
      },
      {
        order: 2,
        title: "Compilation and Optimization Stage",
        description:
          "High-level source code is parsed into an AST, translated into Intermediate Representation (IR), optimized (dead-code elimination, loop unrolling), and translated to architecture-specific assembly code (.s).",
      },
      {
        order: 3,
        title: "Assembly Stage",
        description:
          "The assembler converts human-readable assembly instructions into machine code opcodes, generating relocatable object files (.o) containing machine instructions and symbol tables.",
      },
      {
        order: 4,
        title: "Linking Stage",
        description:
          "The linker binds relocatable object files, resolves cross-module function/global symbols, links static/dynamic runtime libraries, and produces the executable binary.",
      },
    ],
    quizQuestions: [
      {
        order: 1,
        question: "An 'undefined reference to function_name' error during compilation is typically emitted by which toolchain component?",
        options: ["Preprocessor", "Lexical Analyzer", "Linker", "Assembler"],
        correctOptionIndex: 2,
        explanation:
          "Undefined reference errors occur during the Linking phase when a symbol was declared in a header (compilation succeeded) but the linker cannot find its concrete implementation across any provided object file or library.",
      },
      {
        order: 2,
        question: "Which file format is produced by the assembler stage before final linking occurs on Linux systems?",
        options: [
          "Preprocessed translation unit (.i)",
          "Assembly text file (.s)",
          "Relocatable object file (.o)",
          "Static archive (.a)",
        ],
        correctOptionIndex: 2,
        explanation:
          "The assembler outputs relocatable object files (.o in ELF format on Linux) that contain machine instructions with unresolved external symbol references.",
      },
    ],
  },

  // 3. Data Structures and Algorithms: Time and Space Complexity Foundations
  {
    subjectName: "Data Structures and Algorithms",
    lessonTitle: "Time and Space Complexity Foundations",
    overview:
      "Algorithmic efficiency is evaluated through asymptotic analysis, which measures how resource consumption (CPU time and memory space) scales as input size (n) approaches infinity. Because wall-clock execution time varies widely depending on processor hardware, compiler optimizations, and background workloads, theoretical computer science relies on counting fundamental operations independently of physical platforms.",
    summary:
      "Asymptotic complexity abstracts away machine hardware to evaluate operational and memory scaling relative to input size n, categorizing algorithms into worst-case, average-case, and best-case behaviors.",
    readingTimeMinutes: 7,
    concepts: [
      {
        order: 1,
        title: "Platform-Independent Operation Counting",
        explanation:
          "Rather than benchmarking seconds, complexity analysis counts fundamental primitive operations (comparisons, assignments, arithmetic steps) executed as a mathematical function f(n) of input cardinality n.",
      },
      {
        order: 2,
        title: "Order of Growth Hierarchy",
        explanation:
          "Common complexity classes scale in ascending order: O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n) < O(n!). Polynomial time algorithms (O(n^k)) remain tractable, whereas exponential/factorial time becomes infeasible for even moderate n.",
      },
      {
        order: 3,
        title: "Space Complexity & Auxiliary Memory",
        explanation:
          "Total space complexity incorporates both input storage and auxiliary memory—the additional workspace required by the algorithm (such as recursion stack frames or temporary buffers).",
      },
    ],
    terms: [
      {
        order: 1,
        term: "Worst-Case Complexity (Big-O)",
        definition:
          "The guaranteed upper bound on the growth rate of runtime or space across any input of size n, establishing worst-case operational safety.",
      },
      {
        order: 2,
        term: "Auxiliary Space",
        definition:
          "The extra temporary memory space utilized by an algorithm beyond the input data structure itself.",
      },
      {
        order: 3,
        term: "Asymptotic Dominance",
        definition:
          "In mathematical polynomials (e.g. 3n^2 + 50n + 100), the principle that higher-degree terms dominate total growth as n approaches infinity, allowing lower-order terms and constant coefficients to be omitted.",
      },
    ],
    steps: [
      {
        order: 1,
        title: "Identify the Primary Input Parameter (n)",
        description:
          "Determine the quantitative metric defining input size: array length, matrix dimensions, tree node count, or graph vertices/edges.",
      },
      {
        order: 2,
        title: "Formulate the Exact Operation Count Function T(n)",
        description:
          "Count loop iterations, conditional evaluations, and recursive invocations expressed as a closed-form summation or recurrence relation.",
      },
      {
        order: 3,
        title: "Drop Lower-Order Terms and Constant Multipliers",
        description:
          "Discard additive lower-order components and constant factors to isolate the asymptotic dominant term (e.g., 5n^3 + 20n -> O(n^3)).",
      },
    ],
    quizQuestions: [
      {
        order: 1,
        question: "If an algorithm performs 4n^2 + 1000n + 50 operations for an input of size n, what is its asymptotic Big-O time complexity?",
        options: ["O(1000n)", "O(n^2)", "O(n^3)", "O(n log n)"],
        correctOptionIndex: 1,
        explanation:
          "Under asymptotic analysis as n -> infinity, the leading term n^2 dominates all lower-order terms (1000n and 50), and constant multipliers are ignored, giving O(n^2).",
      },
      {
        order: 2,
        question: "Which of the following algorithm growth rates is strictly the most efficient for large input sizes n?",
        options: ["O(n log n)", "O(n)", "O(log n)", "O(n^0.5)"],
        correctOptionIndex: 2,
        explanation:
          "Logarithmic growth O(log n) increases far slower than square root O(n^0.5), linear O(n), or linearithmic O(n log n), making it the most efficient among the choices.",
      },
    ],
  },

  // 4. Data Structures and Algorithms: Dynamic Arrays and Amortized Resizing Analysis
  {
    subjectName: "Data Structures and Algorithms",
    lessonTitle: "Dynamic Arrays and Amortized Resizing Analysis",
    overview:
      "Static arrays provide instantaneous O(1) random memory access via pointer arithmetic, but possess fixed capacities determined at allocation time. Dynamic arrays (such as std::vector in C++, ArrayList in Java, and list in Python) overcome this limitation by maintaining an internal contiguous buffer and dynamically reallocating a geometrically expanded buffer whenever capacity is exhausted. Amortized analysis proves that geometric resizing preserves O(1) average append complexity.",
    summary:
      "Dynamic arrays deliver O(1) random indexing and O(1) amortized append time by doubling capacity when full. Geometric resizing amortizes expensive O(n) reallocations across long sequences of cheap insertions.",
    readingTimeMinutes: 8,
    concepts: [
      {
        order: 1,
        title: "Contiguous Memory & Random Access",
        explanation:
          "Like static arrays, dynamic arrays store elements in a single contiguous block of physical RAM. Element address at index i is computed in O(1) via: Base_Address + i * Element_Size.",
      },
      {
        order: 2,
        title: "Geometric Expansion Factor",
        explanation:
          "When size equals capacity, a new buffer of size k * Capacity (typically k = 1.5 or 2.0) is allocated, existing elements are copied over, and the old buffer is deallocated. An arithmetic increase (+C) would cause O(n^2) insertion sequences, whereas geometric multiplication ensures O(n) total cost across n insertions.",
      },
      {
        order: 3,
        title: "Amortized Analysis (Accounting & Aggregate Method)",
        explanation:
          "While an individual resizing append costs O(n) time, it only occurs once every n operations. Distributing this occasional cost evenly across all preceding insertions yields an amortized cost of O(1) per append.",
      },
    ],
    terms: [
      {
        order: 1,
        term: "Size vs. Capacity",
        definition:
          "Size represents the actual number of active elements currently stored in the array; Capacity represents the maximum number of elements the currently allocated buffer can hold before resizing is required.",
      },
      {
        order: 2,
        term: "Amortized Time Complexity",
        definition:
          "The average time taken per operation over a worst-case sequence of operations, guaranteeing that total sequence cost divided by operation count remains bounded.",
      },
      {
        order: 3,
        term: "Locality of Reference (Cache Friendliness)",
        definition:
          "The principle that accessing contiguous memory maximizes CPU cache line hits, giving dynamic arrays significant practical speed advantages over linked node structures.",
      },
    ],
    steps: [
      {
        order: 1,
        title: "Check Current Capacity",
        description:
          "Prior to inserting element at index size, check whether size < capacity.",
      },
      {
        order: 2,
        title: "Direct O(1) Append if Space Exists",
        description:
          "If size < capacity, write the element into array[size], increment size by 1, and return in O(1) time.",
      },
      {
        order: 3,
        title: "Geometric Reallocation When Full",
        description:
          "If size == capacity, allocate new memory buffer of size 2 * capacity, copy existing n elements, free old memory buffer, update base pointer, and append the new element.",
      },
    ],
    quizQuestions: [
      {
        order: 1,
        question: "What would be the overall time complexity of inserting n consecutive elements into a dynamic array if capacity was expanded arithmetically by adding +10 slots instead of multiplying by 2?",
        options: ["O(n)", "O(n log n)", "O(n^2)", "O(1)"],
        correctOptionIndex: 2,
        explanation:
          "Adding a constant number of slots requires resizing every 10 insertions. Summing 10 + 20 + 30 + ... + n yields a quadratic arithmetic progression: O(n^2) total time, or O(n) per insertion.",
      },
      {
        order: 2,
        question: "What is the amortized time complexity of the append (push_back) operation in a standard geometric dynamic array?",
        options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
        correctOptionIndex: 0,
        explanation:
          "Because the expensive O(n) buffer copy occurs exponentially less frequently as capacity doubles, the amortized cost per append is strictly O(1).",
      },
    ],
  },

  // 5. Operating Systems: Kernel vs. User Mode, Privileged Instructions, and Traps
  {
    subjectName: "Operating Systems",
    lessonTitle: "Kernel vs. User Mode, Privileged Instructions, and Traps",
    overview:
      "Modern operating systems enforce robust stability, process isolation, and security through hardware-assisted dual-mode operation: User Mode and Kernel Mode (Supervisor Mode). By restricting direct access to physical hardware registers, page tables, and I/O devices to the kernel, the CPU prevents malfunctioning or malicious user programs from compromising system integrity. Controlled transitions between modes occur exclusively through hardware interrupts, CPU traps (exceptions), and system calls.",
    summary:
      "CPUs utilize hardware mode bits to enforce dual-mode separation. User code executes with unprivileged instructions in User Mode; privileged hardware access requires crossing into Kernel Mode via software traps or interrupts.",
    readingTimeMinutes: 8,
    concepts: [
      {
        order: 1,
        title: "Hardware Mode Bit & Protection Rings",
        explanation:
          "The CPU status register contains a hardware mode bit indicating execution privilege (e.g., Ring 3 for User Mode, Ring 0 for Kernel Mode in x86). When set to User Mode, attempting to execute privileged instructions immediately triggers a CPU exception trap.",
      },
      {
        order: 2,
        title: "Privileged Instructions",
        explanation:
          "Instructions that can alter machine state, modify page table registers (CR3), disable hardware interrupts (CLI), or configure I/O devices are strictly reserved for Kernel Mode.",
      },
      {
        order: 3,
        title: "Traps, Faults, and System Calls",
        explanation:
          "A trap is a synchronous software-generated interrupt triggered intentionally by a program (e.g., via the `syscall` instruction) or unintentionally by an illegal operation (e.g., division by zero, segmentation fault).",
      },
    ],
    terms: [
      {
        order: 1,
        term: "Interrupt Descriptor Table (IDT)",
        definition:
          "A protected kernel memory table associating interrupt and exception vector numbers with their corresponding kernel handler function memory addresses.",
      },
      {
        order: 2,
        term: "System Call (syscall)",
        definition:
          "The programmatic interface through which a user space process requests privileged services from the operating system kernel (e.g. read, write, fork, socket).",
      },
      {
        order: 3,
        term: "Context Switch",
        definition:
          "The sequence of operations where the CPU saves the register state of the currently executing process and restores the saved state of another process to resume execution.",
      },
    ],
    steps: [
      {
        order: 1,
        title: "User Mode Application Issues System Call",
        description:
          "User program loads arguments into registers, places system call number in RAX/EAX, and triggers the `syscall` instruction.",
      },
      {
        order: 2,
        title: "Hardware Elevation to Kernel Mode",
        description:
          "The CPU hardware switches the mode bit from User to Kernel (Ring 0), saves the user instruction pointer (RIP) and stack pointer (RSP), and jumps to the kernel's system call entry handler.",
      },
      {
        order: 3,
        title: "Kernel Dispatches and Executes Privileged Service",
        description:
          "The kernel validates user arguments, performs the requested operation (disk I/O, memory page mapping), and writes return codes into registers.",
      },
      {
        order: 4,
        title: "Return to User Space (sysret)",
        description:
          "The kernel executes `sysret`/`iret`, restoring the CPU mode bit to User Mode and returning execution flow to user code.",
      },
    ],
    quizQuestions: [
      {
        order: 1,
        question: "What occurs if an unprivileged User Mode program attempts to execute a privileged machine instruction such as disabling hardware interrupts (CLI)?",
        options: [
          "The instruction executes silently without error",
          "The CPU switches automatically into Kernel Mode",
          "The CPU hardware raises a protection fault / exception trap to the kernel",
          "The processor halts physical clock execution entirely",
        ],
        correctOptionIndex: 2,
        explanation:
          "Attempting a privileged instruction in User Mode violates CPU hardware protection rings, triggering a General Protection Fault trap that transfers control directly to kernel exception handlers.",
      },
      {
        order: 2,
        question: "Which of the following operations can be safely executed in User Mode without a system call?",
        options: [
          "Allocating memory pages from physical hardware",
          "Multiplying two integer values stored in CPU registers",
          "Sending a packet over a network interface card (NIC)",
          "Writing raw bytes directly to a physical block device (SSD)",
        ],
        correctOptionIndex: 1,
        explanation:
          "Register arithmetic (multiplication, addition, logic) is an unprivileged user instruction. Interacting with hardware memory management, network cards, or disks requires kernel mediation.",
      },
    ],
  },

  // 6. Web Fundamentals: The Client-Server Web Model and Browser Architecture
  {
    subjectName: "Web Fundamentals",
    lessonTitle: "The Client-Server Web Model and Browser Architecture",
    overview:
      "The World Wide Web operates upon the foundational client-server architectural paradigm, where distributed client user-agents (modern web browsers) request resources over the Internet from authoritative web and application servers. A modern web browser is not merely a document viewer—it is a sophisticated, multi-process operating system sandbox executing network stacks, JavaScript V8 engines, layout render trees, and GPU compositors in tightly isolated processes.",
    summary:
      "Web architecture divides responsibilities between clients requesting and rendering resources and servers serving state. Modern browsers isolate browser UI, renderer, network, and GPU tasks across separate OS processes for fault-tolerance and security.",
    readingTimeMinutes: 7,
    concepts: [
      {
        order: 1,
        title: "Client-Server Request-Response Lifecycle",
        explanation:
          "Web communication adheres to stateless HTTP/HTTPS transactions: a client initiates a TCP/TLS connection, transmits an HTTP request message specifying a method, URI, headers, and optional body, and the server replies with a status code, response headers, and payload.",
      },
      {
        order: 2,
        title: "Multi-Process Browser Architecture",
        explanation:
          "Modern browsers (such as Chromium) distribute work across isolated operating system processes: the Browser Process (controls UI, tab management, disk I/O), Renderer Processes (parse HTML/CSS, execute JavaScript per site or tab), the Network Process (handles HTTP/DNS/TLS sockets), and the GPU Process (composites visual layers for the display).",
      },
      {
        order: 3,
        title: "Site Isolation and Sandboxing",
        explanation:
          "Because web pages execute untrusted remote JavaScript code, each renderer process is restricted within a restricted OS security sandbox with zero direct access to filesystem or device peripherals.",
      },
    ],
    terms: [
      {
        order: 1,
        term: "Renderer Process",
        definition:
          "The browser process responsible for parsing HTML, constructing the DOM/CSSOM, executing JavaScript, and rasterizing UI elements for an individual origin or tab.",
      },
      {
        order: 2,
        term: "Same-Origin Policy (SOP)",
        definition:
          "A fundamental web security mechanism that restricts scripts on one origin (scheme + host + port) from reading or modifying document state and cookies on a different origin.",
      },
      {
        order: 3,
        term: "IPC (Inter-Process Communication)",
        definition:
          "The message-passing channels (named pipes, shared memory) through which the sandboxed renderer processes communicate with the privileged browser and network processes.",
      },
    ],
    steps: [
      {
        order: 1,
        title: "User Navigation & URL Resolution",
        description:
          "User submits a URL in the browser address bar. The browser process initiates DNS lookup to resolve host name to an IP address.",
      },
      {
        order: 2,
        title: "Network Connection Handshake",
        description:
          "The Network Process establishes TCP 3-way handshake and completes TLS 1.3 cryptographic key exchange.",
      },
      {
        order: 3,
        title: "HTTP Request & Streaming Response",
        description:
          "The client emits an HTTP GET request; the server streams headers and HTML response body chunks over the socket.",
      },
      {
        order: 4,
        title: "Renderer Process Ingestion and Pipeline Execution",
        description:
          "The browser allocates a sandboxed Renderer Process, streams bytes to the HTML parser, constructs the DOM, fetches subresources (CSS, JS, images), and calculates layout.",
      },
    ],
    quizQuestions: [
      {
        order: 1,
        question: "Why do modern browsers utilize separate operating system processes for individual web tabs and renderers instead of a single shared process?",
        options: [
          "To minimize total RAM usage across the machine",
          "To ensure a crash or infinite loop in one tab does not bring down the entire browser, and to enforce security sandboxing",
          "To eliminate the need for DNS resolution",
          "Because operating systems prohibit multithreading inside a single process",
        ],
        correctOptionIndex: 1,
        explanation:
          "Multi-process architecture isolates tab crashes and exploits; a compromised or crashing renderer process cannot access host filesystem resources or freeze other tabs.",
      },
      {
        order: 2,
        question: "Under the Web's Same-Origin Policy, two URLs share the same origin if and only if which three components match exactly?",
        options: [
          "Domain, Subdomain, and Path",
          "Protocol (Scheme), Host (Domain), and Port",
          "IP Address, MAC Address, and User-Agent",
          "HTTP Method, Content-Type, and Status Code",
        ],
        correctOptionIndex: 1,
        explanation:
          "The RFC 6454 Same-Origin tuple is strictly defined by URI Scheme (e.g. https), Host (e.g. example.com), and Port (e.g. 443).",
      },
    ],
  },

  // 7. Web Fundamentals: HTTP Protocol Dynamics: Headers, Status Codes, and HTTP/2/3
  {
    subjectName: "Web Fundamentals",
    lessonTitle: "HTTP Protocol Dynamics: Headers, Status Codes, and HTTP/2/3",
    overview:
      "Hypertext Transfer Protocol (HTTP) is the application-layer foundation of data communication on the web. Originating as a simple ASCII request-response protocol in HTTP/1.0, it evolved to support persistent connections in HTTP/1.1, binary multiplexed streaming over TCP in HTTP/2, and UDP-based QUIC multiplexing with zero-RTT handshakes in HTTP/3. Understanding request headers, caching directives, status code semantics, and transport layer multiplexing is crucial for modern web engineers.",
    summary:
      "HTTP standardizes web message exchanges through semantically rich methods, headers, and status codes. HTTP/2 introduced binary multiplexing over TCP, and HTTP/3 eliminated Head-of-Line blocking via UDP-based QUIC.",
    readingTimeMinutes: 8,
    concepts: [
      {
        order: 1,
        title: "HTTP Status Code Semantics",
        explanation:
          "HTTP responses begin with a 3-digit status code categorized into five classes: 1xx Informational, 2xx Success (200 OK, 201 Created), 3xx Redirection (301 Permanent, 304 Not Modified), 4xx Client Error (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found), and 5xx Server Error (500 Internal Error, 502 Bad Gateway).",
      },
      {
        order: 2,
        title: "HTTP/2 Multiplexing vs. Head-of-Line Blocking",
        explanation:
          "HTTP/1.1 suffered from application head-of-line blocking, requiring multiple parallel TCP connections to fetch resources concurrently. HTTP/2 introduces a binary framing layer that multiplexes multiple bidirectional request/response streams over a single shared TCP connection.",
      },
      {
        order: 3,
        title: "HTTP/3 and the QUIC Protocol",
        explanation:
          "While HTTP/2 eliminated HTTP-level head-of-line blocking, TCP packet loss still stalled all streams on that TCP connection. HTTP/3 builds on QUIC over UDP, ensuring that packet loss on one stream does not stall unrelated streams.",
      },
    ],
    terms: [
      {
        order: 1,
        term: "Idempotence",
        definition:
          "An HTTP method property where executing multiple identical requests produces the exact same server state as a single request (e.g., GET, PUT, DELETE are idempotent; POST is not).",
      },
      {
        order: 2,
        term: "Cache-Control Header",
        definition:
          "An HTTP header directive (e.g., max-age, no-cache, no-store, immutable) that instructs browsers and intermediary CDNs how to cache and revalidate response data.",
      },
      {
        order: 3,
        term: "QUIC (Quick UDP Internet Connections)",
        definition:
          "A modern transport layer protocol built on top of UDP that integrates TLS 1.3 encryption, connection migration, and independent stream multiplexing.",
      },
    ],
    steps: [
      {
        order: 1,
        title: "HTTP Request Composition",
        description:
          "The client constructs the request line (Method, Path, HTTP version), adds mandatory host and negotiation headers (Accept, Authorization), and attaches body if applicable.",
      },
      {
        order: 2,
        title: "Binary Framing and Stream Transmission (HTTP/2/3)",
        description:
          "Headers and body are partitioned into binary frames with assigned stream IDs and interleaved across the transport connection.",
      },
      {
        order: 3,
        title: "Server Evaluation and Header Dispatch",
        description:
          "The server parses headers, processes business logic, and emits status code with content negotiation headers (Content-Type, Content-Length, Cache-Control).",
      },
      {
        order: 4,
        title: "Client Evaluation and Cache Storing",
        description:
          "The client receives status code, inspects caching headers (ETag, Last-Modified), stores cacheable assets, and triggers DOM parsing.",
      },
    ],
    quizQuestions: [
      {
        order: 1,
        question: "Which HTTP status code should a server return when a client attempts to access a protected resource without valid authentication credentials?",
        options: ["400 Bad Request", "401 Unauthorized", "403 Forbidden", "404 Not Found"],
        correctOptionIndex: 1,
        explanation:
          "401 Unauthorized indicates that the request requires user authentication. (403 Forbidden indicates that the caller is authenticated but lacks required permissions).",
      },
      {
        order: 2,
        question: "Which of the following HTTP methods is defined as idempotent according to RFC 9110 specifications?",
        options: ["POST", "PATCH", "PUT", "CONNECT"],
        correctOptionIndex: 2,
        explanation:
          "PUT is idempotent because executing PUT /resource with the same payload multiple times results in the same resource state, unlike POST which appends new records.",
      },
      {
        order: 3,
        question: "What core limitation of HTTP/2 over TCP led to the design of HTTP/3 over QUIC/UDP?",
        options: [
          "HTTP/2 lacked support for HTTPS encryption",
          "TCP packet loss causes TCP-level head-of-line blocking across all multiplexed streams",
          "HTTP/2 could not transmit JSON payloads",
          "HTTP/2 restricted maximum header size to 128 bytes",
        ],
        correctOptionIndex: 1,
        explanation:
          "In HTTP/2, because all streams share a single TCP connection, dropping a single TCP packet forces TCP to buffer and pause delivery of all other streams until retransmission succeeds. HTTP/3 solves this by multiplexing independently over UDP.",
      },
    ],
  },
];

export async function seedEducationalBreakdowns(prismaClient: PrismaClient) {
  console.log("==================================================");
  console.log("KNOWRA — Seeding Educational Breakdown Content");
  console.log("==================================================\n");

  let createdCount = 0;
  let preservedCount = 0;
  let conceptsCount = 0;
  let termsCount = 0;
  let stepsCount = 0;
  let quizCount = 0;

  for (const item of EDUCATIONAL_BREAKDOWNS) {
    // Resolve subject (try exact name or find by category/name match)
    let subject = await prismaClient.subject.findFirst({
      where: { name: item.subjectName },
    });

    if (!subject) {
      // Fallback for "Web Fundamentals" vs "Web Engineering"
      if (item.subjectName === "Web Engineering") {
        subject = await prismaClient.subject.findFirst({
          where: { name: "Web Fundamentals" },
        });
      }
    }

    if (!subject) {
      console.warn(`⚠️ Subject '${item.subjectName}' not found in database. Skipping.`);
      continue;
    }

    // Resolve lesson by title under this subject
    const lesson = await prismaClient.lesson.findFirst({
      where: {
        title: item.lessonTitle,
        chapter: {
          subjectId: subject.id,
        },
      },
      include: {
        breakdownContent: true,
      },
    });

    if (!lesson) {
      console.warn(`⚠️ Lesson '${item.lessonTitle}' in subject '${subject.name}' not found. Skipping.`);
      continue;
    }

    // Check if breakdown content already exists — IDEMPOTENT: Preserve existing authored content
    if (lesson.breakdownContent) {
      console.log(`ℹ️ Lesson '${lesson.title}' already has authored breakdown content (ID: ${lesson.breakdownContent.id}). Preserving.`);
      preservedCount++;
      continue;
    }

    // Create BreakdownContent with concepts, terms, steps, quizQuestions
    await prismaClient.breakdownContent.create({
      data: {
        lessonId: lesson.id,
        overview: item.overview,
        summary: item.summary,
        readingTimeMinutes: item.readingTimeMinutes,
        concepts: {
          create: item.concepts.map((c) => ({
            title: c.title,
            explanation: c.explanation,
            order: c.order,
          })),
        },
        terms: {
          create: item.terms.map((t) => ({
            term: t.term,
            definition: t.definition,
            order: t.order,
          })),
        },
        steps: {
          create: item.steps.map((s) => ({
            title: s.title,
            description: s.description,
            order: s.order,
          })),
        },
        quizQuestions: {
          create: item.quizQuestions.map((q) => ({
            question: q.question,
            options: q.options,
            correctOptionIndex: q.correctOptionIndex,
            explanation: q.explanation,
            order: q.order,
          })),
        },
      },
    });

    createdCount++;
    conceptsCount += item.concepts.length;
    termsCount += item.terms.length;
    stepsCount += item.steps.length;
    quizCount += item.quizQuestions.length;

    console.log(`✅ Seeded breakdown for: [${subject.name}] "${lesson.title}"`);
  }

  const totalLessons = await prismaClient.lesson.count({ where: { isArchived: false } });
  const totalBreakdowns = await prismaClient.breakdownContent.count();
  const unauthoredLessons = totalLessons - totalBreakdowns;

  console.log("\n==================================================");
  console.log("Breakdown Content Seeding Summary:");
  console.log(`  Newly created breakdowns:    ${createdCount}`);
  console.log(`  Existing breakdowns preserved: ${preservedCount}`);
  console.log(`  Total lessons with breakdown: ${totalBreakdowns}`);
  console.log(`  Total lessons without breakdown: ${unauthoredLessons}`);
  console.log(`  Total concepts in DB:        ${await prismaClient.concept.count()}`);
  console.log(`  Total terms in DB:           ${await prismaClient.term.count()}`);
  console.log(`  Total steps in DB:           ${await prismaClient.step.count()}`);
  console.log(`  Total quiz questions in DB:  ${await prismaClient.quizQuestion.count()}`);
  console.log("==================================================\n");

  return {
    createdCount,
    preservedCount,
    totalBreakdowns,
    unauthoredLessons,
    conceptsCount,
    termsCount,
    stepsCount,
    quizCount,
  };
}

const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith("seed-breakdowns.ts") || process.argv[1].endsWith("seed-breakdowns.js"));

if (isDirectRun) {
  const prisma = new PrismaClient();
  seedEducationalBreakdowns(prisma)
    .then(async () => {
      await prisma.$disconnect();
      process.exit(0);
    })
    .catch(async (e) => {
      console.error("❌ Breakdown seed execution failed:", e);
      await prisma.$disconnect();
      process.exit(1);
    });
}

