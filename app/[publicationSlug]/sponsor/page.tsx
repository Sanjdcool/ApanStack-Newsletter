import { notFound } from "next/navigation";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { PublicSponsorClient } from "@/components/public-sponsor-client";

interface Props {
  params: Promise<{ publicationSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { publicationSlug } = await params;
  const publication = await prisma.publication.findUnique({
    where: { slug: publicationSlug },
    select: { name: true, description: true },
  });
  if (!publication) return { title: "Not Found" };
  return {
    title: `Sponsor ${publication.name} — Letterstack`,
    description: `Advertise to ${publication.name}'s audience. Browse available sponsorship slots.`,
  };
}

export default async function PublicSponsorPage({ params }: Props) {
  const { publicationSlug } = await params;

  const publication = await prisma.publication.findUnique({
    where: { slug: publicationSlug },
    select: {
      id: true,
      name: true,
      description: true,
      logo: true,
      slug: true,
      sponsorshipSlots: {
        include: { sponsorship: true },
        orderBy: { slotDate: "asc" },
      },
    },
  });

  if (!publication) notFound();

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        {/* Publication header */}
        <div className="flex items-center gap-4">
          {publication.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={publication.logo}
              alt={publication.name}
              className="w-14 h-14 rounded-full object-cover border"
            />
          )}
          <div>
            <h1 className="text-2xl font-bold">{publication.name}</h1>
            {publication.description && (
              <p className="text-muted-foreground text-sm mt-0.5">{publication.description}</p>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold">Sponsor This Newsletter</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Select an available date and submit your sponsorship inquiry. The creator
            will review and confirm your booking.
          </p>
        </div>

        <PublicSponsorClient
          publicationId={publication.id}
          publicationName={publication.name}
          slots={publication.sponsorshipSlots.map((s) => ({
            ...s,
            slotDate: s.slotDate.toISOString(),
            price: s.price.toString(),
            sponsorship: s.sponsorship
              ? {
                  ...s.sponsorship,
                  price: s.sponsorship.price.toString(),
                  paidAt: s.sponsorship.paidAt?.toISOString() ?? null,
                  createdAt: s.sponsorship.createdAt.toISOString(),
                  updatedAt: s.sponsorship.updatedAt.toISOString(),
                }
              : null,
            createdAt: s.createdAt.toISOString(),
            updatedAt: s.updatedAt.toISOString(),
          }))}
        />
      </div>
    </div>
  );
}
