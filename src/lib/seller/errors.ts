export const invalidRequest = "Check the submission details and try again.";

// Only explicitly authored validation messages may cross the HTTP boundary.
export class SubmissionError extends Error {}
