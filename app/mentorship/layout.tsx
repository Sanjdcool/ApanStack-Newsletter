import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mentorship - Find Your Perfect Mentor",
  description: "Connect with industry experts for personalized mentorship sessions",
};

export default function MentorshipLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
