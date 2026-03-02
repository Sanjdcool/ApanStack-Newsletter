import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
// @ts-ignore - rss-parser types may not be available
import Parser from "rss-parser";
import mammoth from "mammoth";

const parser = new Parser();

// Helper function to extract title from content
function extractTitleFromContent(content: string): string {
  // Try to find a heading or use first line
  const lines = content.split('\n').filter(line => line.trim());
  if (lines.length > 0) {
    return lines[0].trim().slice(0, 100);
  }
  return "Imported Document";
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const contentType = req.headers.get("content-type") || "";

    // Handle file upload
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File;
      const publicationId = formData.get("publicationId") as string;

      if (!file) {
        return NextResponse.json({ error: "No file provided" }, { status: 400 });
      }

      // Verify publication belongs to user
      const publication = await prisma.publication.findFirst({
        where: {
          id: publicationId,
          userId: session.user.id,
        },
      });

      if (!publication) {
        return NextResponse.json({ error: "Publication not found" }, { status: 404 });
      }

      try {
        const buffer = Buffer.from(await file.arrayBuffer());
        let extractedContent = "";
        let title = "";

        // Parse based on file type
        if (
          file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
          file.type === "application/msword"
        ) {
          const result = await mammoth.convertToHtml({ buffer });
          extractedContent = result.value;
          // Extract title from HTML
          const textContent = result.value.replace(/<[^>]*>/g, " ").trim();
          title = extractTitleFromContent(textContent);
        } else if (file.type === "text/plain") {
          extractedContent = buffer.toString("utf-8");
          title = extractTitleFromContent(extractedContent);
        } else {
          return NextResponse.json(
            { error: "Unsupported file type. Please upload a Word document (.docx) or text file (.txt)" },
            { status: 400 }
          );
        }

        // Generate slug from title
        const baseSlug = title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");

        // Ensure unique slug
        let slug = baseSlug;
        let counter = 1;
        while (
          await prisma.post.findFirst({
            where: {
              publicationId: publication.id,
              slug,
            },
          })
        ) {
          slug = `${baseSlug}-${counter}`;
          counter++;
        }

        // Create post as draft for editing
        const post = await prisma.post.create({
          data: {
            title,
            slug,
            contentHtml: extractedContent,
            excerpt: extractedContent.replace(/<[^>]*>/g, " ").slice(0, 200),
            status: "DRAFT",
            publicationId: publication.id,
          },
        });

        return NextResponse.json({
          success: true,
          postId: post.id,
          message: "File imported successfully",
        });
      } catch (error: any) {
        console.error("File parsing error:", error);
        return NextResponse.json(
          { error: "Failed to parse file. Please check the file format and try again." },
          { status: 400 }
        );
      }
    }

    // Handle JSON requests (RSS/manual import)
    const body = await req.json();
    const { type, publicationId } = body;

    // Verify publication belongs to user
    const publication = await prisma.publication.findFirst({
      where: {
        id: publicationId,
        userId: session.user.id,
      },
    });

    if (!publication) {
      return NextResponse.json({ error: "Publication not found" }, { status: 404 });
    }

    if (type === "rss") {
      const { url } = body;

      if (!url) {
        return NextResponse.json({ error: "RSS URL is required" }, { status: 400 });
      }

      try {
        const feed = await parser.parseURL(url);
        const postIds: string[] = [];
        let postsCreated = 0;

        // Import up to 10 most recent posts
        const itemsToImport = feed.items.slice(0, 10);

        for (const item of itemsToImport) {
          if (!item.title) continue;

          // Generate slug from title
          const slug = item.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");

          // Check if post with this slug already exists
          const existingPost = await prisma.post.findFirst({
            where: {
              publicationId: publication.id,
              slug,
            },
          });

          if (existingPost) continue;

          // Create post as draft for editing
          const post = await prisma.post.create({
            data: {
              title: item.title,
              slug,
              contentHtml: item.content || item.contentSnippet || "",
              excerpt: item.contentSnippet?.slice(0, 200) || "",
              status: "DRAFT",
              publicationId: publication.id,
              publishedAt: item.pubDate ? new Date(item.pubDate) : null,
            },
          });

          postIds.push(post.id);
          postsCreated++;
        }

        return NextResponse.json({
          success: true,
          postsCreated,
          postIds,
          message: `Successfully imported ${postsCreated} post(s)`,
        });
      } catch (error: any) {
        console.error("RSS parsing error:", error);
        return NextResponse.json(
          { error: "Failed to parse RSS feed. Please check the URL and try again." },
          { status: 400 }
        );
      }
    } else if (type === "manual") {
      const { title, content } = body;

      if (!title || !content) {
        return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
      }

      // Generate slug from title
      const baseSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

      // Ensure unique slug
      let slug = baseSlug;
      let counter = 1;
      while (
        await prisma.post.findFirst({
          where: {
            publicationId: publication.id,
            slug,
          },
        })
      ) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      // Create post as draft for editing
      const post = await prisma.post.create({
        data: {
          title,
          slug,
          contentHtml: content,
          excerpt: content.slice(0, 200),
          status: "DRAFT",
          publicationId: publication.id,
        },
      });

      return NextResponse.json({
        success: true,
        postId: post.id,
        message: "Post imported successfully",
      });
    } else {
      return NextResponse.json({ error: "Invalid import type" }, { status: 400 });
    }
  } catch (error) {
    console.error("Import error:", error);
    return NextResponse.json({ error: "Failed to import posts" }, { status: 500 });
  }
}

