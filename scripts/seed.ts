import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // Create a sample user
  const user = await prisma.user.upsert({
    where: { email: "admin@apnastack.com" },
    update: {},
    create: {
      email: "admin@apnastack.com",
      name: "Admin User",
      onboardingCompleted: true,
    },
  });

  console.log("✅ User created:", user.email);

  // Create a sample publication (newsletter)
  const publication = await prisma.publication.upsert({
    where: { slug: "apnastack-newsletter" },
    update: {},
    create: {
      userId: user.id,
      name: "Apnastack Newsletter", 
      slug: "apnastack-newsletter",
      description: "Welcome to your newsletter platform! Share your thoughts, insights, and stories with your audience.",
      primaryColor: "#000000",
      accentColor: "#0066ff",
      fontFamily: "Inter",
      fromEmail: "noreply@apnastack.com",
      fromName: "Apnastack Newsletter",
      contentTags: ["Technology", "Startup", "Newsletter"],
      publishFrequency: "Weekly",
    },
  });

  console.log("✅ Publication created:", publication.name);

  // Create sample posts
  const posts = await Promise.all([
    prisma.post.upsert({
      where: { 
        publicationId_slug: { 
          publicationId: publication.id, 
          slug: "welcome-to-apnastack" 
        } 
      },
      update: {},
      create: {
        publicationId: publication.id,
        title: "Welcome to Apnastack! 🚀",
        slug: "welcome-to-apnastack",
        contentHtml: `
          <h1>Welcome to Your Newsletter Platform!</h1>
          <p>Congratulations! You've successfully set up Apnastack, a powerful newsletter platform built with Next.js and modern web technologies.</p>
          
          <h2>What you can do with Apnastack:</h2>
          <ul>
            <li>📝 Write and publish engaging newsletters</li>
            <li>👥 Manage your subscriber base</li>
            <li>📊 Track engagement and analytics</li>
            <li>💰 Monetize with paid subscriptions</li>
            <li>🎨 Customize your brand and design</li>
            <li>🤖 Use AI writing assistance</li>
            <li>💬 Enable community chat features</li>
          </ul>

          <h2>Getting Started:</h2>
          <ol>
            <li>Customize your publication settings</li>
            <li>Write your first newsletter post</li>
            <li>Set up your branding and design</li>
            <li>Configure payment and subscription options</li>
            <li>Start growing your audience!</li>
          </ol>

          <p>Ready to start building your newsletter empire? Let's go! 🎉</p>
        `,
        excerpt: "Welcome to your new newsletter platform! Learn how to get started with Apnastack and build your audience.",
        status: "PUBLISHED",
        publishedAt: new Date(),
        tags: ["Welcome", "Getting Started"],
        viewCount: 0,
        likeCount: 0,
        commentCount: 0,
      },
    }),
    
    prisma.post.upsert({
      where: { 
        publicationId_slug: { 
          publicationId: publication.id, 
          slug: "features-overview" 
        } 
      },
      update: {},
      create: {
        publicationId: publication.id,
        title: "Exploring Apnastack Features",
        slug: "features-overview",
        contentHtml: `
          <h1>Feature Overview</h1>
          <p>Apnastack comes packed with features to help you succeed in the newsletter business!</p>

          <h2>Core Features:</h2>
          <ul>
            <li><strong>Rich Text Editor:</strong> Beautiful WYSIWYG editor for crafting content</li>
            <li><strong>Subscriber Management:</strong> Import, export, and manage your audience</li>
            <li><strong>Email Campaigns:</strong> Send newsletters to your subscribers</li>
            <li><strong>Analytics Dashboard:</strong> Track opens, clicks, and engagement</li>
            <li><strong>Monetization:</strong> Paid subscriptions with Stripe and Razorpay</li>
          </ul>

          <h2>Advanced Features:</h2>
          <ul>
            <li><strong>AI Writing Assistant:</strong> Get help with content creation</li>
            <li><strong>Chat Space:</strong> Build a community around your newsletter</li>
            <li><strong>Job Board:</strong> Monetize with job listings</li>
            <li><strong>Mentorship Marketplace:</strong> Connect with your audience</li>
          </ul>

          <p>Start exploring these features and build your newsletter empire!</p>
        `,
        excerpt: "Discover all the powerful features that Apnastack offers for newsletter creators.",
        status: "PUBLISHED",
        publishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        tags: ["Features", "Tutorial"],
        viewCount: 12,
        likeCount: 3,
        commentCount: 1,
      },
    }),
  ]);

  console.log("✅ Posts created:", posts.length);

  // Create sample subscribers
  const subscribers = await Promise.all([
    prisma.subscriber.upsert({
      where: {
        publicationId_email: {
          publicationId: publication.id,
          email: "user1@example.com"
        }
      },
      update: {},
      create: {
        publicationId: publication.id,
        email: "user1@example.com",
        firstName: "John",
        lastName: "Doe",
        status: "ACTIVE",
        subscriptionType: "FREE",
        subscribedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
        confirmedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
    }),
    
    prisma.subscriber.upsert({
      where: {
        publicationId_email: {
          publicationId: publication.id,
          email: "user2@example.com"
        }
      },
      update: {},
      create: {
        publicationId: publication.id,
        email: "user2@example.com",
        firstName: "Jane",
        lastName: "Smith",
        status: "ACTIVE",
        subscriptionType: "PAID",
        subscribedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        confirmedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
    }),
  ]);

  console.log("✅ Subscribers created:", subscribers.length);

  console.log("\n🎉 Database seeded successfully!");
  console.log("📧 Publication: Apnastack Newsletter");
  console.log("📝 Posts: 2 sample posts created");
  console.log("👥 Subscribers: 2 sample subscribers added");
  console.log("\n🚀 Your newsletter platform is ready to use!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });