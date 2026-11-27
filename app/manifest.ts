import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Hikaye ile Kelime", short_name: "Hikaye", start_url: "/", display: "standalone", background_color: "#f3f4ef", theme_color: "#a8263a" };
}
