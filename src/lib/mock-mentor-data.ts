export type MessageRole = "user" | "assistant";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  feedback?: "helpful" | "not-helpful";
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  subjectContext?: string;
  messages: Message[];
}

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-1",
    title: "Understanding Binary Trees",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    subjectContext: "Data Structures and Algorithms",
    messages: [
      {
        id: "msg-1",
        role: "user",
        content: "Can you explain what a binary tree is in simple terms?",
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: "msg-2",
        role: "assistant",
        content: "A binary tree is a data structure made up of nodes. Think of it like an upside-down family tree. \n\nEach node contains:\n- A value (like a number or string).\n- A link to a 'left child'.\n- A link to a 'right child'.\n\nThe top node is called the **root**. Nodes with no children are called **leaves**.",
        timestamp: new Date(Date.now() - 86400000 * 2 + 1000).toISOString(),
      }
    ]
  },
  {
    id: "conv-2",
    title: "SQL Joins Explained",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    subjectContext: "Database Management Systems",
    messages: [
      {
        id: "msg-3",
        role: "user",
        content: "What is the difference between INNER JOIN and LEFT JOIN?",
        timestamp: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: "msg-4",
        role: "assistant",
        content: "Here is the difference between INNER JOIN and LEFT JOIN:\n\n### INNER JOIN\nReturns only the rows that have matching values in **both** tables.\n\n### LEFT JOIN\nReturns **all** rows from the left table, and the matched rows from the right table. If there is no match, the result is NULL on the right side.",
        timestamp: new Date(Date.now() - 86400000 + 2000).toISOString(),
      }
    ]
  }
];

export const MOCK_RESPONSES = [
  "That's a great question! Let's break it down step by step.",
  "Here is a simple example to illustrate that concept:\n```javascript\nconsole.log('Hello World!');\n```",
  "To understand this, we first need to look at the underlying principles.",
  "Excellent point. Let's compare those two approaches.",
  "I'm here to help you practice! Here is a quiz question:\nWhat is the time complexity of binary search?",
];
