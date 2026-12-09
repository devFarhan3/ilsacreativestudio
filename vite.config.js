import { CONFIG as C } from "./src/config.js";
import { FAQ } from "./src/faq.js";
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const N = 8;
const vids = Array.from({ length: N }, (_, i) => ({
  "@type": "VideoObject", name: `UGC video sample ${i + 1}`, description: `Vertical UGC ad sample ${i + 1} by ${C.name}`,
  thumbnailUrl: `${C.siteUrl}/videos/v${i + 1}.jpg`, contentUrl: `${C.siteUrl}/videos/v${i + 1}.mp4`, uploadDate: "2026-12-09",
}));
const ld = { "@context": "https://schema.org", "@graph": [
  { "@type": "WebSite", "@id": C.siteUrl + "/#site", url: C.siteUrl + "/", name: `${C.name} | UGC Creator` },
  { "@type": ["Person", "ProfessionalService"], "@id": C.siteUrl + "/#me", name: C.name, jobTitle: "UGC Creator", url: C.siteUrl + "/",
    image: C.siteUrl + "/og-image.jpg", telephone: "+" + C.whatsapp, email: C.email, priceRange: "$$",
    address: { "@type": "PostalAddress", addressCountry: C.country }, areaServed: "Worldwide", knowsLanguage: ["en"],
    knowsAbout: ["UGC video ads", "TikTok ads", "Instagram Reels", "product demo videos", "short-form video scripts"],
    sameAs: [C.instagram, C.tiktok].filter(Boolean),
    makesOffer: ["UGC video ads", "Product demo and review videos", "Scripts and hooks"].map(n => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: n } })) },
  { "@type": "ItemList", name: "UGC portfolio", itemListElement: vids.map((v, i) => ({ "@type": "ListItem", position: i + 1, item: v })) },
  { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
] };
const faqHtml = FAQ.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
const bots = ["GPTBot", "ChatGPT-User", "OAI-SearchBot", "ClaudeBot", "Claude-Web", "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot"];
const llms = `# ${C.name} | UGC Creator\n\n> ${C.name} is a UGC creator making hook-first vertical video ads for TikTok, Instagram Reels, YouTube Shorts and paid social. Works with brands worldwide.\n\n## Contact\n- WhatsApp: https://wa.me/${C.whatsapp}\n- Phone: +${C.whatsapp}\n- Email: ${C.email}\n- Website: ${C.siteUrl}/\n\n## Services\n- UGC video ads\n- Product demo, review and unboxing videos\n- Scripts and hook frameworks\n\n## FAQ\n${FAQ.map(([q, a]) => `**${q}**\n${a}`).join("\n\n")}\n`;
export default {
  build: { chunkSizeWarningLimit: 600 },
  plugins: [{
    name: "seo",
    transformIndexHtml: h => h.replaceAll("__SITE__", C.siteUrl).replaceAll("__NAME__", C.name)
      .replace("__FAQ_HTML__", () => faqHtml).replace("__JSONLD__", () => JSON.stringify(ld)),
    generateBundle() {
      const f = (fileName, source) => this.emitFile({ type: "asset", fileName, source });
      f("robots.txt", `User-agent: *\nAllow: /\n\n${bots.map(b => `User-agent: ${b}\nAllow: /\n`).join("\n")}\nSitemap: ${C.siteUrl}/sitemap.xml\n`);
      f("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${C.siteUrl}/</loc><lastmod>2026-12-09</lastmod></url></urlset>\n`);
      f("llms.txt", llms);
    },
  }],
};
