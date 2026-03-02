import JobsBoardClient from "./jobs-board-client";

export const metadata = {
  title: "Job Board - Find Your Next Opportunity",
  description: "Browse job listings from top publications and find your next career opportunity.",
};

export default function JobsPage() {
  return <JobsBoardClient />;
}
