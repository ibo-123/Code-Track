import api from "./api";

export const REVIEW_TYPES = [
  {
    id: "explain",
    label: "Explain",
    hint: "Walk through what the solution is doing",
  },
  {
    id: "line_by_line",
    label: "Line by line",
    hint: "Comment on important blocks, not every line",
  },
  {
    id: "correctness",
    label: "Correctness",
    hint: "Spot logic gaps and likely wrong answers",
  },
  {
    id: "complexity",
    label: "Complexity",
    hint: "Time and extra space from the written code",
  },
  {
    id: "optimization",
    label: "Optimization",
    hint: "Faster or simpler approaches that fit this problem",
  },
  {
    id: "edge_cases",
    label: "Edge cases",
    hint: "Inputs and constraints this code may miss",
  },
];

export const getAiStatus = async () => {
  const response = await api.get("/ai/status");
  return response.data;
};

export const requestAiReview = async (submissionId, reviewType = "explain") => {
  const response = await api.post(`/submissions/${submissionId}/review`, {
    reviewType,
  });
  return response.data;
};

export const getSubmissionReview = async (submissionId, reviewType) => {
  try {
    const response = await api.get(`/submissions/${submissionId}/review`, {
      params: reviewType ? { reviewType } : undefined,
    });
    return response.data.review;
  } catch (err) {
    if (err.response?.status === 404) return null;
    throw err;
  }
};
