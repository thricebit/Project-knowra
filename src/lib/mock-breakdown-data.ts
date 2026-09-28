export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface Concept {
  title: string;
  explanation: string;
}

export interface Term {
  term: string;
  definition: string;
}

export interface Step {
  title: string;
  description: string;
}

export interface BreakdownContent {
  id: string;
  subjectName: string;
  topicTitle: string;
  readingTime: string;
  overview: string;
  keyConcepts: Concept[];
  steps?: Step[];
  example?: {
    description: string;
    codeSnippet?: string;
    language?: string;
  };
  importantTerms: Term[];
  summary: string;
  quiz: QuizQuestion[];
}

export const MOCK_BREAKDOWNS: Record<string, BreakdownContent> = {
  "ls-1": {
    id: "ls-1",
    subjectName: "Data Structures",
    topicTitle: "Understanding Binary Trees",
    readingTime: "5 min read",
    overview: "A binary tree is a hierarchical data structure in which each node has at most two children, referred to as the left child and the right child. It is commonly used for efficient searching and sorting operations.",
    keyConcepts: [
      {
        title: "Nodes and Edges",
        explanation: "The fundamental building blocks. A node contains data, while an edge is the link between two nodes."
      },
      {
        title: "Root and Leaves",
        explanation: "The root is the topmost node. Leaves are nodes at the bottom with no children."
      }
    ],
    steps: [
      {
        title: "Create a Root Node",
        description: "Every tree starts with a single root node."
      },
      {
        title: "Insert Left Child",
        description: "If a value is smaller than the parent (in a BST), it goes to the left."
      },
      {
        title: "Insert Right Child",
        description: "If a value is greater than the parent, it goes to the right."
      }
    ],
    example: {
      description: "Here is a simple implementation of a Binary Tree Node in JavaScript:",
      language: "javascript",
      codeSnippet: "class TreeNode {\n  constructor(value) {\n    this.value = value;\n    this.left = null;\n    this.right = null;\n  }\n}"
    },
    importantTerms: [
      { term: "Traversal", definition: "The process of visiting all nodes in a tree in a specific order." },
      { term: "Depth", definition: "The number of edges from the root to a specific node." },
      { term: "Height", definition: "The number of edges on the longest path from a node to a leaf." }
    ],
    summary: "Binary trees organize data hierarchically. By keeping a maximum of two children per node, they allow for structured traversals and form the basis for more advanced structures like Binary Search Trees.",
    quiz: [
      {
        id: "q1",
        question: "What is the maximum number of children a node can have in a binary tree?",
        options: ["1", "2", "3", "Unlimited"],
        correctOptionIndex: 1,
        explanation: "A binary tree is defined by the rule that each node has at most two children (left and right)."
      },
      {
        id: "q2",
        question: "What do we call a node with no children?",
        options: ["Root", "Branch", "Leaf", "Stem"],
        correctOptionIndex: 2,
        explanation: "A node with no children is located at the bottom of the tree and is called a leaf."
      }
    ]
  },
  "ls-db-1": {
    id: "ls-db-1",
    subjectName: "Database Management Systems",
    topicTitle: "SQL Joins Explained",
    readingTime: "7 min read",
    overview: "A JOIN clause is used to combine rows from two or more tables, based on a related column between them. Joins are essential for extracting meaningful data from relational databases.",
    keyConcepts: [
      {
        title: "Relational Data",
        explanation: "Data in an RDBMS is stored in separate tables. Joins allow us to stitch this data back together."
      },
      {
        title: "Primary and Foreign Keys",
        explanation: "Joins typically match a Foreign Key in one table to a Primary Key in another."
      }
    ],
    steps: [
      {
        title: "Identify Tables",
        description: "Determine which tables contain the data you need."
      },
      {
        title: "Find the Relationship",
        description: "Identify the columns that link the tables together (usually ID columns)."
      },
      {
        title: "Choose Join Type",
        description: "Decide if you need only matching rows (INNER), all rows from the left (LEFT), etc."
      }
    ],
    example: {
      description: "This query retrieves all orders along with the corresponding customer names, but only if a match exists:",
      language: "sql",
      codeSnippet: "SELECT Customers.CustomerName, Orders.OrderID\nFROM Customers\nINNER JOIN Orders\nON Customers.CustomerID = Orders.CustomerID;"
    },
    importantTerms: [
      { term: "INNER JOIN", definition: "Returns records that have matching values in both tables." },
      { term: "LEFT JOIN", definition: "Returns all records from the left table, and matched records from the right." },
      { term: "RIGHT JOIN", definition: "Returns all records from the right table, and matched records from the left." }
    ],
    summary: "Joins are the backbone of querying relational databases. Mastering INNER and LEFT joins covers the vast majority of real-world use cases.",
    quiz: [
      {
        id: "q1",
        question: "Which JOIN returns all rows from the left table, even if there are no matches in the right table?",
        options: ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL OUTER JOIN"],
        correctOptionIndex: 1,
        explanation: "A LEFT JOIN guarantees that every row from the left table is included in the result set."
      }
    ]
  }
};
