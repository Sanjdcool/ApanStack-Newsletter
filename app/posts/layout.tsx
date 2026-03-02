import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "All Posts",
  description: "Browse all published newsletter posts. Discover the latest articles, top discussions, and trending content.",
  openGraph: {
    title: "All Posts | Newsletter Platform",
    description: "Browse all published newsletter posts. Discover the latest articles, top discussions, and trending content.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "All Posts | Newsletter Platform",
    description: "Browse all published newsletter posts. Discover the latest articles, top discussions, and trending content.",
  },
};

export default function PostsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
