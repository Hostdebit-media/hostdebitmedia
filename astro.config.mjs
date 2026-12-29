import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";

export default defineConfig({
  site: "https://hostdebitmedia.com",
  output: "server",
  trailingSlash: "ignore",
  adapter: cloudflare()
});
