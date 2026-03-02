import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import { parse } from "csv-parse/sync";
import { checkLimit, denyUpgradeRequired } from "@/lib/authz";

interface CsvRecord {
  email?: string;
  Email?: string;
  firstName?: string;
  "First Name"?: string;
  first_name?: string;
  lastName?: string;
  "Last Name"?: string;
  last_name?: string;
  [key: string]: string | undefined;
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's publication
    const publication = await prisma.publication.findFirst({
      where: { userId: session.user.id }
    });

    if (!publication) {
      return NextResponse.json(
        { error: "No publication found" },
        { status: 404 }
      );
    }

    // --- Tier enforcement: check subscriber limit before allowing import ---
    const currentSubCount = await prisma.subscriber.count({
      where: { publicationId: publication.id, status: "ACTIVE" },
    });
    const limitCheck = await checkLimit(session.user.id, "maxSubscribers", currentSubCount);
    if (!limitCheck.allowed) {
      denyUpgradeRequired("maxSubscribers", limitCheck.tier, limitCheck.requiredTier!);
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Read CSV file
    const csvText = await file.text();
    
    // Parse CSV
    const records = parse(csvText, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    }) as CsvRecord[];

    if (!records || records.length === 0) {
      return NextResponse.json(
        { error: "CSV file is empty" },
        { status: 400 }
      );
    }

    // Validate CSV structure (must have email column)
    if (!records[0].email && !records[0].Email) {
      return NextResponse.json(
        { error: "CSV must contain an 'email' column" },
        { status: 400 }
      );
    }

    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    // Process each record
    for (const record of records) {
      const email = (record.email || record.Email)?.trim().toLowerCase();
      const firstName = (record.firstName || record["First Name"] || record.first_name)?.trim();
      const lastName = (record.lastName || record["Last Name"] || record.last_name)?.trim();

      if (!email) {
        skipped++;
        continue;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        errors.push(`Invalid email format: ${email}`);
        skipped++;
        continue;
      }

      try {
        // Check if already exists
        const existing = await prisma.subscriber.findFirst({
          where: {
            email,
            publicationId: publication.id
          }
        });

        if (existing) {
          skipped++;
          continue;
        }

        // Create new subscriber
        await prisma.subscriber.create({
          data: {
            publicationId: publication.id,
            email,
            firstName: firstName || null,
            lastName: lastName || null,
            status: "ACTIVE",
            confirmedAt: new Date() // Auto-confirm imported subscribers
          }
        });

        imported++;
      } catch (error) {
        console.error(`Error importing ${email}:`, error);
        errors.push(`Failed to import: ${email}`);
        skipped++;
      }
    }

    return NextResponse.json({
      message: `Successfully imported ${imported} subscribers`,
      imported,
      skipped,
      total: records.length,
      errors: errors.slice(0, 10) // Return first 10 errors
    });
  } catch (error) {
    console.error("CSV import error:", error);
    return NextResponse.json(
      { error: "Failed to import CSV. Please check the file format." },
      { status: 500 }
    );
  }
}

