import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";

export default defineConfig({
  site: "https://hostdebitmedia.com",
  output: "server",
  trailingSlash: "ignore",
  // Astro 7 / adapter 14 migration:
  // - passthrough image service preserves the Astro 5 behavior (plain <img>,
  //   no image optimization endpoint, no Cloudflare IMAGES binding required).
  // - session: false disables the adapter's default KV session driver, which
  //   would otherwise auto-provision a SESSION KV binding at deploy time.
  //   This site does not use Astro sessions.
  session: false,
  adapter: cloudflare({
    imageService: "passthrough",
  })
});
