import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { Button } from "@/components/ui/button";
import { Calendar, ArrowLeft, Mail, Heart, MessageCircle, Share, FileText } from "lucide-react";
import { format } from "date-fns";
import EngagementBar from "@/components/engagement-bar";
import { InlineUserLink } from "@/components/user-link";
import SubscribeButton from "@/components/subscribe-button";
import UserSettingsMenu from "@/components/user-settings-menu";
import NotificationBell from "@/components/notification-bell";
import ReaderSidebar from "@/components/reader-sidebar";
import PaywallGate from "@/components/paywall-gate";
import ContextualCardsSidebar from "@/components/contextual-cards-sidebar";
import { Search } from "lucide-react";
import { sanitizeForRender } from "@/lib/sanitize-html";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { publication: true }
  });

  if (!post) {
    return {
      title: "Post Not Found",
    };
  }

  const publishedTime = post.publishedAt?.toISOString();
  const modifiedTime = post.updatedAt.toISOString();

  return {
    title: post.title,
    description: post.excerpt || post.title,
    authors: [{ name: post.publication.name }],
    openGraph: {
      title: post.title,
      description: post.excerpt || post.title,
      type: "article",
      publishedTime,
      modifiedTime,
      authors: [post.publication.name],
      url: `/posts/${post.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt || post.title,
    },
  };
}

export default async function PostViewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.post.findFirst({
    where: {
      slug: slug,
      status: "PUBLISHED"
    },
    include: {
      publication: {
        include: {
          user: true
        }
      }
    }
  });

  if (!post) {
    notFound();
  }

  const session = await getSession();
  const isLoggedIn = !!session?.user;

  let isSubscribed = false;
  let subscriptions: any[] = [];

  if (session?.user?.email) {
    const subscriber = await prisma.subscriber.findFirst({
      where: {
        publicationId: post.publication.id,
        email: session.user.email,
        status: "ACTIVE"
      }
    });
    isSubscribed = !!subscriber;

    // Get user's subscriptions for sidebar
    subscriptions = await prisma.subscriber.findMany({
      where: {
        email: session.user.email,
        status: "ACTIVE"
      },
      include: {
        publication: true
      }
    });
  }

  // Determine paid-content access server-side
  let canAccessPaid = !post.isPaidContent; // free posts always accessible
  if (post.isPaidContent) {
    if (session?.user?.id === post.publication.userId) {
      canAccessPaid = true; // publication owner
    } else if (session?.user?.email) {
      const paidSub = await prisma.subscriber.findFirst({
        where: {
          publicationId: post.publication.id,
          email: session.user.email,
          status: "ACTIVE",
          subscriptionType: "PAID",
        },
        select: { id: true },
      });
      canAccessPaid = !!paidSub;
    }
  }

  const paidUpgradeProduct = post.isPaidContent
    ? await prisma.product.findFirst({
        where: {
          publicationId: post.publication.id,
          type: "SUBSCRIPTION",
          status: "LIVE",
          stripePriceId: { not: null },
        },
        select: { id: true },
      })
    : null;

  // Get author's other posts
  const authorPosts = await prisma.post.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: post.id },
      publicationId: post.publicationId
    },
    include: {
      publication: true
    },
    orderBy: {
      publishedAt: "desc"
    },
    take: 5
  });

  // Fetch recommended posts from other publications
  const moreRecommendations = await prisma.post.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: post.id },
      publicationId: { not: post.publicationId }
    },
    include: {
      publication: true
    },
    orderBy: {
      likeCount: "desc"
    },
    take: 6
  });

  // LOGGED IN USER VIEW - With Sidebar
  if (isLoggedIn) {
    return (
      <div className="min-h-screen bg-white text-gray-900">
        {/* Top Navigation Bar */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="px-4">
            <div className="flex items-center justify-between h-14">
              {/* Left - Logo */}
              <Link href="/home" className="flex items-center gap-2">
                <div className="w-8 h-8 flex items-center justify-center">
                  <span className="text-2xl font-serif font-bold">M</span>
                </div>
                <span className="font-semibold text-gray-900 hidden sm:inline">
                  Letterstack
                </span>
              </Link>

              {/* Center - Search */}
              <div className="hidden md:block flex-1 max-w-md mx-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search"
                    className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
                  />
                </div>
              </div>

              {/* Right - Icons */}
              <div className="flex items-center gap-3">
                <Link
                  href="/dashboard/posts/new"
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  <span className="hidden sm:inline">Write</span>
                </Link>
                <NotificationBell userId={session.user?.id || ""} />
                <UserSettingsMenu
                  userName={session.user?.name || null}
                  userEmail={session.user?.email || null}
                  userImage={session.user?.image || null}
                />
              </div>
            </div>
          </div>
        </header>

        <div className="flex">
          {/* Left Sidebar */}
          <ReaderSidebar subscriptions={subscriptions} />

          {/* Main Content + Contextual Cards */}
          <div className="flex-1 min-w-0 flex gap-8 px-8 py-8">
            {/* Article */}
            <main className="flex-1 min-w-0 max-w-3xl">
            {/* Article Header */}
            <header className="mb-8">
              {/* Cover Image */}
              {post.ogImage && (
                <img
                  src={post.ogImage}
                  alt={post.title}
                  className="w-full h-64 object-cover rounded-lg mb-6"
                />
              )}

              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                {post.title}
              </h1>

              {post.excerpt && (
                <p className="text-xl text-gray-600 mb-6 leading-relaxed">
                  {post.excerpt}
                </p>
              )}

              {/* Author & Meta Info */}
              <div className="flex items-center gap-4 py-4 border-t border-gray-200">
                <Link href={`/u/${post.publication.slug}`} className="flex-shrink-0 hover:opacity-80 transition-opacity">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary via-purple-500 to-pink-500 rounded-full flex items-center justify-center overflow-hidden">
                    {post.publication.logo ? (
                      <img
                        src={post.publication.logo}
                        alt={post.publication.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white font-bold text-lg">
                        {post.publication.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                </Link>

                <div className="flex-1">
                  <InlineUserLink
                    name={post.publication.name}
                    handle={post.publication.slug}
                    className="text-gray-900"
                  />
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="h-4 w-4" />
                    <time dateTime={post.publishedAt?.toISOString()}>
                      {post.publishedAt ? format(new Date(post.publishedAt), "MMMM d, yyyy") : "Draft"}
                    </time>
                  </div>
                </div>
              </div>
            </header>

            {/* Article Content */}
            <div className="article-content prose prose-lg prose-gray max-w-none mb-8">
              <PaywallGate
                contentHtml={sanitizeForRender(post.contentHtml || "<p>No content available.</p>")}
                isPaidContent={post.isPaidContent}
                postId={post.id}
                postSlug={post.slug}
                publicationName={post.publication.name}
                publicationId={post.publicationId}
                paidProductId={paidUpgradeProduct?.id ?? null}
                isLoggedIn={true}
                initialCanAccess={canAccessPaid}
              />
            </div>

            {/* Engagement Bar */}
            <EngagementBar
              postId={post.id}
              postSlug={post.slug}
              initialLikeCount={post.likeCount}
              initialCommentCount={post.commentCount}
              initialRestackCount={post.restackCount || 0}
              publicationName={post.publication.name}
              publicationId={post.publicationId}
            />

            {/* Author Profile Section */}
            <section className="mt-12 pt-8 border-t border-gray-200">
              <div className="flex items-start gap-4 mb-6">
                <Link href={`/u/${post.publication.slug}`}>
                  <div className="w-16 h-16 bg-gradient-to-br from-primary via-purple-500 to-pink-500 rounded-full flex items-center justify-center overflow-hidden">
                    {post.publication.logo ? (
                      <img src={post.publication.logo} alt={post.publication.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white font-bold text-xl">{post.publication.name.charAt(0)}</span>
                    )}
                  </div>
                </Link>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900">{post.publication.name}</h3>
                  {post.publication.description && (
                    <p className="text-gray-600 text-sm mt-1">{post.publication.description}</p>
                  )}
                  <div className="mt-3">
                    <SubscribeButton
                      publicationId={post.publication.id}
                      publicationName={post.publication.name}
                      isSubscribed={isSubscribed}
                      isLoggedIn={true}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Comments Section */}
            <section className="mt-8 pt-8 border-t border-gray-200">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Discussion ({post.commentCount})
              </h3>

              {/* Comment Input */}
              <div className="flex gap-3 mb-8">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                  {session.user?.image ? (
                    <img src={session.user.image} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <span className="text-white font-bold">
                      {(session.user?.name || "U").charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <textarea
                    placeholder="What are your thoughts?"
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none text-gray-900"
                  />
                  <div className="flex justify-end mt-2">
                    <Button className="bg-green-600 hover:bg-green-700 text-white">
                      Comment
                    </Button>
                  </div>
                </div>
              </div>

              {post.commentCount === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <MessageCircle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>No comments yet. Be the first to share your thoughts!</p>
                </div>
              )}
            </section>

            {/* More from this author */}
            {authorPosts.length > 0 && (
              <section className="mt-12 pt-8 border-t border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 mb-6">
                  More from {post.publication.name}
                </h2>
                <div className="space-y-4">
                  {authorPosts.map((p) => (
                    <Link
                      key={p.id}
                      href={`/posts/${p.slug}`}
                      className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <h3 className="font-bold text-gray-900 mb-1">{p.title}</h3>
                      {p.excerpt && (
                        <p className="text-sm text-gray-600 line-clamp-2">{p.excerpt}</p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Heart className="h-4 w-4" />
                          {p.likeCount}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="h-4 w-4" />
                          {p.commentCount}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Recommendations from Letterstack */}
            {moreRecommendations.length > 0 && (
              <section className="mt-12 pt-8 border-t border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 mb-6">
                  Recommendations from Letterstack
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {moreRecommendations.slice(0, 4).map((rec) => (
                    <Link
                      key={rec.id}
                      href={`/posts/${rec.slug}`}
                      className="flex gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      {rec.ogImage && (
                        <img src={rec.ogImage} alt="" className="w-20 h-20 object-cover rounded" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {rec.publication.logo ? (
                            <img src={rec.publication.logo} alt="" className="w-5 h-5 rounded-full object-cover" />
                          ) : (
                            <div className="w-5 h-5 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                              <span className="text-white text-xs font-bold">{rec.publication.name.charAt(0)}</span>
                            </div>
                          )}
                          <span className="text-xs text-gray-600">{rec.publication.name}</span>
                        </div>
                        <h4 className="font-bold text-gray-900 text-sm line-clamp-2">{rec.title}</h4>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            </main>

            {/* Contextual Cards Sidebar — sticky on desktop, hidden on mobile */}
            <aside className="hidden xl:block w-64 flex-shrink-0 sticky top-20 self-start">
              <ContextualCardsSidebar
                authorUsername={post.publication.user.name ?? ""}
                isSubscribed={isSubscribed}
                publicationId={post.publicationId}
              />
            </aside>
          </div>
        </div>

        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: post.title,
              description: post.excerpt,
              author: { "@type": "Person", name: post.publication.name },
              publisher: { "@type": "Organization", name: post.publication.name },
              datePublished: post.publishedAt?.toISOString(),
              dateModified: post.updatedAt.toISOString(),
            }),
          }}
        />
      </div>
    );
  }

  // NOT LOGGED IN USER VIEW - No Sidebar, Subscribe Prompt
  return (
    <div className="min-h-screen bg-white">
      {/* Header - Simple Navigation */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-3">
            <Button variant="ghost" size="sm" asChild className="text-gray-600 hover:text-gray-600 hover:bg-gray-100">
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Link>
            </Button>

            <Link href={`/publications/${post.publication.slug}`} className="flex items-center gap-2">
              {post.publication.logo ? (
                <img src={post.publication.logo} alt={post.publication.name} className="w-8 h-8 rounded-lg object-cover" />
              ) : (
                <div className="w-8 h-8 bg-gradient-to-br from-primary via-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <Mail className="h-4 w-4 text-white" />
                </div>
              )}
              <span className="font-semibold text-gray-900 hidden sm:inline">{post.publication.name}</span>
            </Link>

            <SubscribeButton
              publicationId={post.publication.id}
              publicationName={post.publication.name}
              isSubscribed={false}
              isLoggedIn={false}
            />
          </div>
        </div>
      </header>

      {/* Article Content */}
      <article className="bg-white">
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          {/* Header */}
          <header className="mb-10">
            {post.ogImage && (
              <img src={post.ogImage} alt={post.title} className="w-full h-64 object-cover rounded-lg mb-6" />
            )}

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6 leading-tight">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">{post.excerpt}</p>
            )}

            <div className="flex items-center gap-4 py-6 border-t border-gray-200">
              <Link href={`/u/${post.publication.slug}`}>
                <div className="w-12 h-12 bg-gradient-to-br from-primary via-purple-500 to-pink-500 rounded-full flex items-center justify-center overflow-hidden">
                  {post.publication.logo ? (
                    <img src={post.publication.logo} alt={post.publication.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white font-bold text-lg">{post.publication.name.charAt(0).toUpperCase()}</span>
                  )}
                </div>
              </Link>
              <div>
                <InlineUserLink name={post.publication.name} handle={post.publication.slug} className="text-gray-900" />
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="h-4 w-4" />
                  <time>{post.publishedAt ? format(new Date(post.publishedAt), "MMMM d, yyyy") : "Draft"}</time>
                </div>
              </div>
            </div>
          </header>

          {/* Article Content */}
          <div className="article-content prose prose-lg prose-gray max-w-none">
            <PaywallGate
              contentHtml={sanitizeForRender(post.contentHtml || "<p>No content available.</p>")}
              isPaidContent={post.isPaidContent}
              postId={post.id}
              postSlug={post.slug}
              publicationName={post.publication.name}
              publicationId={post.publicationId}
              paidProductId={paidUpgradeProduct?.id ?? null}
              isLoggedIn={false}
              initialCanAccess={canAccessPaid}
            />
          </div>

          {/* Subscribe Prompt */}
          <div className="my-12 py-10 border-t border-b border-gray-200">
            <div className="text-center max-w-md mx-auto">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Welcome to {post.publication.name} 👋
              </h3>
              <p className="text-gray-600 mb-6">
                Subscribe to get full access to the newsletter and website.
              </p>

              <form className="space-y-3">
                <input
                  type="email"
                  placeholder="Type your email..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-center"
                />
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium">
                  Subscribe
                </Button>
              </form>

              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-500">
                <span>Already a subscriber?</span>
                <Link href="/auth/signin" className="text-green-600 hover:underline font-medium">
                  Sign in
                </Link>
              </div>
            </div>
          </div>

          {/* Engagement Bar */}
          <EngagementBar
            postId={post.id}
            postSlug={post.slug}
            initialLikeCount={post.likeCount}
            initialCommentCount={post.commentCount}
            initialRestackCount={post.restackCount || 0}
            publicationName={post.publication.name}
            publicationId={post.publicationId}
          />

          {/* Author Section */}
          <section className="mt-12 pt-8 border-t border-gray-200">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary via-purple-500 to-pink-500 rounded-full flex items-center justify-center overflow-hidden">
                {post.publication.logo ? (
                  <img src={post.publication.logo} alt={post.publication.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white font-bold text-xl">{post.publication.name.charAt(0)}</span>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900">{post.publication.name}</h3>
                {post.publication.description && (
                  <p className="text-gray-600 text-sm mt-1">{post.publication.description}</p>
                )}
                <div className="mt-3">
                  <SubscribeButton
                    publicationId={post.publication.id}
                    publicationName={post.publication.name}
                    isSubscribed={false}
                    isLoggedIn={false}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* More from author */}
          {authorPosts.length > 0 && (
            <section className="mt-12 pt-8 border-t border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-6">More from {post.publication.name}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {authorPosts.slice(0, 4).map((p) => (
                  <Link key={p.id} href={`/posts/${p.slug}`} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <h4 className="font-bold text-gray-900 mb-1 line-clamp-2">{p.title}</h4>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{p.likeCount}</span>
                      <span className="flex items-center gap-1"><MessageCircle className="h-3 w-3" />{p.commentCount}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>

      {/* Recommendations */}
      {moreRecommendations.length > 0 && (
        <section className="bg-gray-50 py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Recommendations from Letterstack</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {moreRecommendations.map((rec) => (
                <Link key={rec.id} href={`/posts/${rec.slug}`} className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  {rec.ogImage && <img src={rec.ogImage} alt="" className="w-full h-40 object-cover" />}
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      {rec.publication.logo ? (
                        <img src={rec.publication.logo} alt="" className="w-5 h-5 rounded-full object-cover" />
                      ) : (
                        <div className="w-5 h-5 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">{rec.publication.name.charAt(0)}</span>
                        </div>
                      )}
                      <span className="text-sm text-gray-600">{rec.publication.name}</span>
                    </div>
                    <h3 className="font-bold text-gray-900 line-clamp-2">{rec.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.excerpt,
            author: { "@type": "Person", name: post.publication.name },
            publisher: { "@type": "Organization", name: post.publication.name },
            datePublished: post.publishedAt?.toISOString(),
            dateModified: post.updatedAt.toISOString(),
          }),
        }}
      />
    </div>
  );
}
