import { Code, Database, Network, Cpu, LayoutDashboard, Calculator, Sigma } from "lucide-react";

export type LessonStatus = "completed" | "in-progress" | "not-started" | "locked";

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  status: LessonStatus;
}

export interface Chapter {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
  isCompleted: boolean;
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  category: string;
  iconName: "Code" | "Database" | "Network" | "Cpu" | "Calculator" | "Sigma";
  chapters: Chapter[];
  progress: number;
}

export const SUBJECTS_DATA: Subject[] = [
  {
    id: "data-structures",
    name: "Data Structures and Algorithms",
    description: "Learn essential data structures and algorithms to write efficient code.",
    category: "Computer Science",
    iconName: "Code",
    progress: 35,
    chapters: [
      {
        id: "ch-1",
        title: "Arrays and Strings",
        description: "Fundamental operations on linear data structures.",
        isCompleted: true,
        lessons: [
          { id: "ls-1", title: "Introduction to Arrays", duration: "10m", status: "completed" },
          { id: "ls-2", title: "String Manipulation", duration: "15m", status: "completed" },
          { id: "ls-3", title: "Two Pointers Technique", duration: "20m", status: "completed" },
        ],
      },
      {
        id: "ch-2",
        title: "Linked Lists",
        description: "Understanding pointers and dynamic memory allocation.",
        isCompleted: false,
        lessons: [
          { id: "ls-4", title: "Singly Linked Lists", duration: "18m", status: "completed" },
          { id: "ls-5", title: "Doubly Linked Lists", duration: "15m", status: "in-progress" },
          { id: "ls-6", title: "Cycle Detection", duration: "25m", status: "not-started" },
        ],
      },
      {
        id: "ch-3",
        title: "Trees and Graphs",
        description: "Non-linear data structures for hierarchical and networked data.",
        isCompleted: false,
        lessons: [
          { id: "ls-7", title: "Binary Search Trees", duration: "30m", status: "locked" },
          { id: "ls-8", title: "Graph Traversal (BFS/DFS)", duration: "45m", status: "locked" },
        ],
      }
    ],
  },
  {
    id: "dbms",
    name: "Database Management Systems",
    description: "Master normalization, indexing, and query optimization.",
    category: "Computer Science",
    iconName: "Database",
    progress: 10,
    chapters: [
      {
        id: "ch-db-1",
        title: "Relational Model",
        description: "Understanding tables, schemas, and relational algebra.",
        isCompleted: false,
        lessons: [
          { id: "ls-db-1", title: "Introduction to RDBMS", duration: "12m", status: "completed" },
          { id: "ls-db-2", title: "Primary and Foreign Keys", duration: "18m", status: "in-progress" },
        ],
      },
      {
        id: "ch-db-2",
        title: "SQL Mastery",
        description: "Writing complex queries and understanding joins.",
        isCompleted: false,
        lessons: [
          { id: "ls-db-3", title: "Basic CRUD Operations", duration: "20m", status: "locked" },
          { id: "ls-db-4", title: "Joins and Aggregations", duration: "35m", status: "locked" },
        ],
      }
    ]
  },
  {
    id: "networking",
    name: "Computer Networks",
    description: "Understand TCP/IP, DNS, HTTP, and network routing.",
    category: "Networking",
    iconName: "Network",
    progress: 0,
    chapters: [
      {
        id: "ch-nw-1",
        title: "Network Fundamentals",
        description: "The OSI model and network topologies.",
        isCompleted: false,
        lessons: [
          { id: "ls-nw-1", title: "Introduction to Networks", duration: "15m", status: "not-started" },
          { id: "ls-nw-2", title: "OSI Reference Model", duration: "25m", status: "locked" },
        ],
      }
    ]
  },
  {
    id: "discrete-math",
    name: "Discrete Mathematics",
    description: "Logic, sets, and probability for computer science.",
    category: "Mathematics",
    iconName: "Sigma",
    progress: 100,
    chapters: [
      {
        id: "ch-dm-1",
        title: "Propositional Logic",
        description: "Truth tables, logical equivalences, and proofs.",
        isCompleted: true,
        lessons: [
          { id: "ls-dm-1", title: "Logical Operators", duration: "15m", status: "completed" },
          { id: "ls-dm-2", title: "Rules of Inference", duration: "20m", status: "completed" },
        ],
      }
    ]
  }
];

export function getSubjectStats(subject: Subject) {
  const totalChapters = subject.chapters.length;
  const completedChapters = subject.chapters.filter(c => c.isCompleted).length;
  
  let totalLessons = 0;
  let completedLessons = 0;
  let estimatedDurationMinutes = 0;

  subject.chapters.forEach(ch => {
    totalLessons += ch.lessons.length;
    completedLessons += ch.lessons.filter(l => l.status === "completed").length;
    
    ch.lessons.forEach(l => {
      // Very basic parsing for mock duration like "15m" or "1h 30m"
      const hMatch = l.duration.match(/(\d+)h/);
      const mMatch = l.duration.match(/(\d+)m/);
      if (hMatch) estimatedDurationMinutes += parseInt(hMatch[1]) * 60;
      if (mMatch) estimatedDurationMinutes += parseInt(mMatch[1]);
    });
  });

  const estimatedDuration = estimatedDurationMinutes > 60 
    ? `${Math.floor(estimatedDurationMinutes / 60)}h ${estimatedDurationMinutes % 60}m`
    : `${estimatedDurationMinutes}m`;

  return {
    totalChapters,
    completedChapters,
    totalLessons,
    completedLessons,
    estimatedDuration
  };
}
