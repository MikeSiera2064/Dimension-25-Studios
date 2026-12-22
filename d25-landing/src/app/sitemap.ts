import type { MetadataRoute } from "next";
import { servicesData } from "@/data/services";
import { workItems } from "@/data/work";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://d25.studio";
  const staticRoutes = [
    "",
    "/work",
    "/services",
    "/industries",
    "/about",
    "/contact",
    "/start-a-project",
    "/privacy-policy",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const serviceRoutes = servicesData.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  const workRoutes = workItems.map((item) => ({
    url: `${baseUrl}/work/${item.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...serviceRoutes, ...workRoutes];
}
