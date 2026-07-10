/**
 * Static question bank for each role.
 * In a production system this could be moved to a database,
 * but a static bank keeps the demo fast, offline-friendly, and free of
 * extra AI calls just to fetch a question.
 */

const QUESTION_BANK = {
  frontend: [
    "What is the difference between the Virtual DOM and the real DOM, and why does it matter for performance?",
    "Explain the difference between 'let', 'const', and 'var' in JavaScript.",
    "How would you optimize the loading performance of a web page?",
    "What are React hooks, and why were they introduced?",
    "Explain the CSS box model.",
    "What is the difference between synchronous and asynchronous JavaScript, and how does the event loop work?",
    "How do you ensure your web application is accessible (a11y)?",
    "What is responsive design, and what techniques do you use to achieve it?",
    "Explain the concept of state management in a frontend application. When would you use something like Redux or Context API?",
    "What is the difference between client-side rendering (CSR) and server-side rendering (SSR)?"
  ],
  backend: [
    "Explain the difference between SQL and NoSQL databases, and when you would choose one over the other.",
    "What is RESTful API design, and what makes an API 'RESTful'?",
    "How do you handle authentication and authorization in a backend service?",
    "Explain the concept of database indexing and how it improves performance.",
    "What is the difference between a process and a thread?",
    "How would you design a rate limiter for a public API?",
    "Explain ACID properties in the context of relational databases.",
    "What are microservices, and what are the trade-offs compared to a monolithic architecture?",
    "How do you handle errors and exceptions gracefully in a production backend system?",
    "Explain caching strategies you would use to improve API response times."
  ],
  "data analyst": [
    "What is the difference between a JOIN and a UNION in SQL?",
    "How would you handle missing or null values in a dataset?",
    "Explain the difference between correlation and causation, with an example.",
    "What is A/B testing, and how would you determine if results are statistically significant?",
    "How do you decide which type of chart or visualization to use for a given dataset?",
    "Explain the difference between supervised and unsupervised learning.",
    "What steps would you take to clean a messy real-world dataset before analysis?",
    "How would you explain a complex data finding to a non-technical stakeholder?",
    "What is the difference between mean, median, and mode, and when does each matter most?",
    "Describe how you would design a dashboard to track key business metrics."
  ]
};

module.exports = QUESTION_BANK;
