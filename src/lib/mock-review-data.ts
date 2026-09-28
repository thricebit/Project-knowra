export type ReviewStatus = "again" | "hard" | "good" | "easy";

export interface Flashcard {
  id: string;
  subject: string;
  topic: string;
  question: string;
  answer: string;
  explanation: string;
  example?: string;
  isDue: boolean;
  nextReviewDate?: string;
}

export const MOCK_FLASHCARDS: Flashcard[] = [
  {
    id: "fc-1",
    subject: "Data Structures",
    topic: "Arrays",
    question: "What is the time complexity of accessing an element in an array by its index?",
    answer: "O(1) - Constant Time",
    explanation: "Because arrays occupy contiguous memory locations, the address of any element can be calculated directly using its index and the base memory address.",
    example: "address = base_address + (index * element_size)",
    isDue: true
  },
  {
    id: "fc-2",
    subject: "Data Structures",
    topic: "Linked Lists",
    question: "What is the main advantage of a Linked List over an Array?",
    answer: "Dynamic size and efficient insertions/deletions.",
    explanation: "Unlike arrays, linked lists don't require contiguous memory and don't need to be resized or shifted when elements are added or removed (assuming you have a pointer to the location).",
    isDue: true
  },
  {
    id: "fc-3",
    subject: "Database Systems",
    topic: "Normalization",
    question: "What is First Normal Form (1NF)?",
    answer: "A relation is in 1NF if it contains only atomic (indivisible) values and each column contains values of a single type.",
    explanation: "This means no repeating groups or arrays as column values.",
    example: "Instead of { id: 1, phones: ['123', '456'] }, use two rows or a separate table.",
    isDue: true
  },
  {
    id: "fc-4",
    subject: "Database Systems",
    topic: "ACID Properties",
    question: "What does the 'I' in ACID stand for and what does it mean?",
    answer: "Isolation.",
    explanation: "Isolation ensures that concurrent execution of transactions leaves the database in the same state that would have been obtained if the transactions were executed sequentially.",
    isDue: true
  },
  {
    id: "fc-5",
    subject: "Operating Systems",
    topic: "Memory Management",
    question: "What is Virtual Memory?",
    answer: "A memory management technique that provides an idealized abstraction of the storage resources that are actually available on a given machine.",
    explanation: "It creates the illusion to users of a very large (main) memory by mapping virtual addresses to physical addresses.",
    isDue: false,
    nextReviewDate: "2026-10-01"
  }
];

// Helper to simulate a spaced repetition scheduling function
export function calculateNextReview(rating: ReviewStatus): string {
  const now = new Date();
  let addDays = 0;
  
  switch (rating) {
    case "again": addDays = 0; break;     // Review later today or tomorrow
    case "hard": addDays = 1; break;      // Review tomorrow
    case "good": addDays = 3; break;      // Review in 3 days
    case "easy": addDays = 7; break;      // Review in a week
  }
  
  now.setDate(now.getDate() + addDays);
  return now.toISOString();
}
