export interface SubService {
  title: string;
  description: string;
}

export interface ServiceData {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  subServices: SubService[];
}

export const servicesData: ServiceData[] = [
  {
    id: "web-dev",
    slug: "web-development",
    title: "Web & Development",
    shortDescription: "Building scalable web applications, agentic AI systems, and landing pages that drive growth.",
    fullDescription: "Our comprehensive Web & Development services are designed to bring your digital vision to life. From high-converting landing pages to complex agentic AI workflows, our team of expert engineers and designers deliver solutions that are robust, scalable, and visually stunning.",
    subServices: [
      {
        title: "Custom Website Development",
        description: "Business websites, corporate websites, portfolio websites."
      },
      {
        title: "Landing Page Development",
        description: "High-converting landing pages for products, campaigns, and startups."
      },
      {
        title: "Full Stack Application Development",
        description: "Custom web applications, dashboards, portals, and SaaS products."
      },
      {
        title: "E-Commerce Development",
        description: "Online stores, payment integrations, inventory and order management."
      },
      {
        title: "UI/UX Design",
        description: "Wireframes, prototypes, user interfaces, and user experience design."
      },
      {
        title: "Website Redesign & Optimization",
        description: "Modernizing outdated websites with better UX and performance."
      },
      {
        title: "AI Agent Development",
        description: "Custom AI agents, chatbots, knowledge assistants, and automation systems."
      },
      {
        title: "Voice AI Solutions",
        description: "Voice agents, AI receptionists, voice automation, and conversational AI."
      },
      {
        title: "Website Maintenance & Support",
        description: "Updates, monitoring, bug fixes, backups, security, and ongoing support."
      }
    ]
  },
  {
    id: "branding",
    slug: "branding-and-design",
    title: "Branding & Design",
    shortDescription: "Creating premium brand identities, UI/UX designs, and modern corporate assets.",
    fullDescription: "Our Branding & Design services help you establish a powerful, cohesive, and memorable identity. From foundational strategy to eye-catching visual assets, we craft marketing materials that resonate with your target audience and elevate your market presence.",
    subServices: [
      {
        title: "Marketing Strategy",
        description: "Strategic marketing plans designed to grow your brand and reach the right audience."
      },
      {
        title: "Social Media Management",
        description: "Managing, optimizing, and growing your brand across social media platforms."
      },
      {
        title: "Content Strategy",
        description: "Planning content that aligns with your business goals and audience interests."
      },
      {
        title: "Script Writing",
        description: "Creating engaging scripts for reels, advertisements, and promotional videos."
      },
      {
        title: "Content Writing",
        description: "Crafting compelling website, marketing, and brand communication content."
      },
      {
        title: "Graphic Design",
        description: "Designing impactful visuals for digital, print, and marketing campaigns."
      },
      {
        title: "Packaging Design",
        description: "Creating attractive and functional packaging that enhances product appeal."
      },
      {
        title: "Brochure Design",
        description: "Designing professional brochures, company profiles, and marketing materials."
      },
      {
        title: "Product Photography",
        description: "Capturing high-quality product visuals that elevate brand perception and sales."
      }
    ]
  },
  {
    id: "media",
    slug: "media-production",
    title: "Media Production",
    shortDescription: "Producing high-quality cinematic content, promotional videos, and short-form reels.",
    fullDescription: "Our Media Production team turns your concepts into captivating visual stories. Using state-of-the-art equipment and cutting-edge editing techniques, we produce high-impact videos, 3D animations, and photography that engage viewers and amplify your message.",
    subServices: [
      {
        title: "Cinematography",
        description: "Creating cinematic visuals that bring stories, brands, and ideas to life."
      },
      {
        title: "Reels Production",
        description: "Producing engaging short-form content optimized for social media growth."
      },
      {
        title: "Long-Form Video Production",
        description: "Crafting professional long-format videos for YouTube, brands, and businesses."
      },
      {
        title: "Podcast Production",
        description: "End-to-end podcast recording, filming, and production services."
      },
      {
        title: "VFX & CGI",
        description: "Creating visual effects and CGI elements for immersive digital experiences."
      },
      {
        title: "3D Modeling",
        description: "Designing high-quality 3D assets, products, environments, and visual concepts."
      },
      {
        title: "Motion Graphics",
        description: "Producing dynamic motion graphic reels and animated visual content."
      },
      {
        title: "Advertisement Production",
        description: "Creating high-converting commercial and promotional advertising content."
      },
      {
        title: "Product Photography & Videography",
        description: "Capturing premium product visuals that enhance brand presentation and sales."
      },
      {
        title: "AI Video Production",
        description: "Leveraging AI-powered tools to create innovative, scalable, and engaging video content."
      }
    ]
  }
];

export function getServiceBySlug(slug: string): ServiceData | undefined {
  return servicesData.find(service => service.slug === slug);
}
