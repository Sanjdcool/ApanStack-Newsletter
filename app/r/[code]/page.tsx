import { notFound } from "next/navigation";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import ReferralLandingClient from "@/components/referral-landing-client";

interface Props {
  params: Promise<{ code: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;

  const referralCode = await prisma.referralCode.findUnique({
    where: { code: code.toUpperCase() },
    include: { publication: { select: { name: true, description: true, logo: true } } },
  });

  if (!referralCode) {
    return { title: "Invalid Referral Link" };
  }

  const pub = referralCode.publication;
  return {
    title: `Join ${pub.name}`,
    description: pub.description || `Subscribe to ${pub.name}`,
    openGraph: {
      title: `Join ${pub.name}`,
      description: pub.description || `Subscribe to ${pub.name}`,
      images: pub.logo ? [pub.logo] : [],
    },
  };
}

export default async function ReferralLandingPage({ params }: Props) {
  const { code } = await params;

  const referralCode = await prisma.referralCode.findUnique({
    where: { code: code.toUpperCase() },
    include: {
      publication: {
        select: {
          id: true,
          name: true,
          description: true,
          logo: true,
          slug: true,
          _count: { select: { subscribers: { where: { status: "ACTIVE" } } } },
        },
      },
    },
  });

  if (!referralCode) return notFound();

  // Increment click count (fire-and-forget)
  prisma.referralCode
    .update({ where: { code: code.toUpperCase() }, data: { totalClicks: { increment: 1 } } })
    .catch(() => {});

  return (
    <ReferralLandingClient
      code={referralCode.code}
      publication={{
        id: referralCode.publication.id,
        name: referralCode.publication.name,
        description: referralCode.publication.description,
        logo: referralCode.publication.logo,
        slug: referralCode.publication.slug,
        subscriberCount: referralCode.publication._count.subscribers,
      }}
    />
  );
}
