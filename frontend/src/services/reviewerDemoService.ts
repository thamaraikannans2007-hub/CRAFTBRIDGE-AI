import { apiClient } from "./apiClient";
import type { LoginResponse, ReviewerDemoAvailability, ReviewerDemoRole } from "../types/models";

export function getReviewerDemoAvailability() {
  return apiClient.get<ReviewerDemoAvailability>("/accounts/reviewer-demo/").then(({ data }) => data);
}

export function loginAsReviewerDemo(demoRole: ReviewerDemoRole) {
  return apiClient.post<LoginResponse>("/accounts/reviewer-demo/", { demo_role: demoRole }).then(({ data }) => data);
}
