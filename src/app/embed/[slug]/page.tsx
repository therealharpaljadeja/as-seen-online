import { notFound } from "next/navigation";
import { VideoWall } from "@/components/VideoWall";
import { getWallBySlug, getWallVideos } from "@/lib/db";
import { dedupeCrossPlatformVideos } from "@/lib/oriane";

export const dynamic = "force-dynamic";

export default async function EmbedWallPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ theme?: string; layout?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const wall = await getWallBySlug(slug);
  if (!wall) notFound();

  const videos = dedupeCrossPlatformVideos(await getWallVideos(wall.id, false));
  const theme = sp.theme === "dark" || sp.theme === "light" ? sp.theme : wall.theme;
  const layout =
    sp.layout === "grid" || sp.layout === "carousel" || sp.layout === "masonry"
      ? sp.layout
      : wall.layout;

  return (
    <main
      className={`min-h-screen ${
        theme === "dark" ? "bg-[#0B0B0C]" : "bg-white"
      }`}
    >
      <VideoWall
        heading={wall.heading}
        subheading={wall.subheading}
        layout={layout}
        theme={theme}
        videos={videos}
      />
    </main>
  );
}
