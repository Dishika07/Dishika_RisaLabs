import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CampusFest Growth Center" },
      { name: "description", content: "CampusFest 2025 results and the 2026 attendee growth plan." },
      { property: "og:title", content: "CampusFest Growth Center" },
      { property: "og:description", content: "CampusFest 2025 results and the 2026 attendee growth plan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <iframe
      src="/growth-center.html"
      title="CampusFest Growth Center"
      className="fixed inset-0 h-full w-full border-0"
    />
  );
}
