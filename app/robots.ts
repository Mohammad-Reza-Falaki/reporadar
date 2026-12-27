import type { MetadataRoute } from "next";

// Search result pages are an unbounded URL space (query x language x sort x page).
// Keep well-behaved crawlers out of them, and out of the JSON API.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/?", "/api/", "/favorites"] },
      // AI/SEO crawlers: no value for a demo project, so disallow entirely
      {
        userAgent: ["GPTBot", "ChatGPT-User", "OAI-SearchBot", "ClaudeBot", "Claude-Web", "anthropic-ai", "CCBot", "Bytespider", "PerplexityBot", "Amazonbot", "Meta-ExternalAgent", "AhrefsBot", "SemrushBot", "MJ12bot"],
        disallow: "/",
      },
    ],
  };
}
