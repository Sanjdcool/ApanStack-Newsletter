"use client";

type TopPost = {
  id: string;
  title: string;
  slug: string;
  viewCount: number;
  likeCount: number;
  publishedAt: string | null;
};

export function TopPostsTable({ posts }: { posts: TopPost[] }) {
  if (posts.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-6">
        <h3 className="font-semibold text-lg mb-4">Top Posts</h3>
        <p className="text-muted-foreground text-sm">No published posts yet.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card p-6">
      <h3 className="font-semibold text-lg mb-4">Top Posts</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="text-left py-2 font-medium">Title</th>
              <th className="text-right py-2 font-medium">Views</th>
              <th className="text-right py-2 font-medium">Likes</th>
              <th className="text-right py-2 font-medium">Published</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id} className="border-b last:border-0">
                <td className="py-2 max-w-[200px] truncate">{post.title}</td>
                <td className="text-right py-2 tabular-nums">
                  {post.viewCount.toLocaleString()}
                </td>
                <td className="text-right py-2 tabular-nums">
                  {post.likeCount.toLocaleString()}
                </td>
                <td className="text-right py-2 text-muted-foreground">
                  {post.publishedAt
                    ? new Date(post.publishedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
