import { notFound } from "next/navigation";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { CustomSubscribeClient } from "@/components/custom-subscribe-client";

interface Props {
  params: Promise<{ publicationSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { publicationSlug } = await params;
  const publication = await prisma.publication.findUnique({
    where: { slug: publicationSlug },
    select: { name: true, description: true, logo: true },
  });
  if (!publication) return { title: "Not Found" };
  return {
    title: `Subscribe to ${publication.name}`,
    description:
      publication.description ??
      `Subscribe to ${publication.name} and never miss an issue.`,
    openGraph: {
      title: `Subscribe to ${publication.name}`,
      description:
        publication.description ??
        `Subscribe to ${publication.name} and never miss an issue.`,
      ...(publication.logo ? { images: [{ url: publication.logo }] } : {}),
    },
  };
}

export default async function PublicSubscribePage({ params }: Props) {
  const { publicationSlug } = await params;

  const publication = await prisma.publication.findUnique({
    where: { slug: publicationSlug },
    select: {
      id: true,
      name: true,
      description: true,
      logo: true,
      slug: true,
      customSubscribePageEnabled: true,
      customSubscribePageContent: true,
      _count: { select: { subscribers: { where: { status: "ACTIVE" } } } },
    },
  });

  if (!publication) notFound();

  return (
    <CustomSubscribeClient
      publication={{
        id: publication.id,
        name: publication.name,
        description: publication.description,
        logo: publication.logo,
        slug: publication.slug,
        customEnabled: publication.customSubscribePageEnabled,
        customContent: publication.customSubscribePageContent,
        subscriberCount: publication._count.subscribers,
      }}
    />
  );
}
