import Link from "next/link";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { resolveAdminAccess } from "@/lib/admin-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type FeedbackType = "NPS" | "BUG" | "FEATURE";

export default async function AdminFeedbackPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string; type?: string; key?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const session = await getSession();
  if (!session?.user?.id) {
    redirect("/auth/signin?callbackUrl=/admin/feedback");
  }

  const keyFromQuery = resolvedSearchParams?.key ?? "";
  const adminAccess = resolveAdminAccess({
    sessionEmail: session.user.email,
    providedSecret: keyFromQuery,
  });

  if (!adminAccess.authorized) {
    redirect("/dashboard");
  }

  const query = (resolvedSearchParams?.q ?? "").trim();
  const requestedType = (resolvedSearchParams?.type ?? "").toUpperCase();
  const typeFilter: FeedbackType | undefined =
    requestedType === "NPS" || requestedType === "BUG" || requestedType === "FEATURE"
      ? requestedType
      : undefined;

  const feedback = await prisma.feedback.findMany({
    where: {
      ...(typeFilter ? { type: typeFilter } : {}),
      ...(query
        ? {
            OR: [
              { body: { contains: query, mode: "insensitive" } },
              { page: { contains: query, mode: "insensitive" } },
              { user: { email: { contains: query, mode: "insensitive" } } },
              { user: { name: { contains: query, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    take: 300,
  });

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Admin Feedback</h1>
            <p className="text-sm text-muted-foreground">
              Creator feedback feed (latest first). Showing {feedback.length} entries.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/dashboard">Back to dashboard</Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Search by body, page, creator name, or email.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto]">
              <Input
                name="q"
                defaultValue={query}
                placeholder="Search feedback text, page path, or creator email"
              />
              <select
                name="type"
                defaultValue={typeFilter ?? ""}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">All types</option>
                <option value="NPS">NPS</option>
                <option value="BUG">BUG</option>
                <option value="FEATURE">FEATURE</option>
              </select>
              {adminAccess.hasSecretAccess && <input type="hidden" name="key" value={keyFromQuery} />}
              <Button type="submit">Apply</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Feedback Table</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {feedback.length === 0 ? (
              <p className="text-sm text-muted-foreground">No feedback found for the current filter.</p>
            ) : (
              <table className="w-full min-w-[900px] border-collapse text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="py-2 pr-3 font-medium">Created</th>
                    <th className="py-2 pr-3 font-medium">Type</th>
                    <th className="py-2 pr-3 font-medium">Score</th>
                    <th className="py-2 pr-3 font-medium">Creator</th>
                    <th className="py-2 pr-3 font-medium">Page</th>
                    <th className="py-2 pr-3 font-medium">Feedback</th>
                  </tr>
                </thead>
                <tbody>
                  {feedback.map((item) => (
                    <tr key={item.id} className="border-b align-top">
                      <td className="py-3 pr-3 whitespace-nowrap">
                        {format(new Date(item.createdAt), "MMM d, yyyy HH:mm")}
                      </td>
                      <td className="py-3 pr-3">
                        <span className="rounded border px-2 py-1 text-xs">{item.type}</span>
                      </td>
                      <td className="py-3 pr-3">{item.score ?? "-"}</td>
                      <td className="py-3 pr-3">
                        <div className="font-medium">{item.user.name || "Unnamed"}</div>
                        <div className="text-xs text-muted-foreground">{item.user.email}</div>
                      </td>
                      <td className="py-3 pr-3 font-mono text-xs">{item.page}</td>
                      <td className="py-3 pr-3">{item.body}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
