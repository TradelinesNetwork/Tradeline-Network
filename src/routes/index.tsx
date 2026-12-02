import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Buy Authorized User Tradelines Online | Tradelines Network" },
      { name: "description", content: "Explore authorized user tradelines by bank, account age, credit limit and price. Review reporting dates and buy online. Results vary by credit profile." },
      { property: "og:title", content: "Buy Authorized User Tradelines Online | Tradelines Network" },
      { property: "og:description", content: "Explore authorized user tradelines by bank, account age, credit limit and price. Review reporting dates and buy online. Results vary by credit profile." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.tradelinesnetwork.trade/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: "https://www.tradelinesnetwork.trade/" },
    ],
  }),
  component: Index,
});

function Index() {
  if (typeof window !== "undefined") {
    window.location.replace("/index.html");
  }
  return (
    <div className="grid min-h-screen place-items-center bg-background text-foreground">
      <p>Loading Tradelines Marketplace…</p>
      <noscript>
        <meta httpEquiv="refresh" content="0; url=/index.html" />
        <a href="/index.html" className="text-primary">Enter site</a>
      </noscript>
    </div>
  );
}
