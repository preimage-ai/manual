import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import path from "path";

import tailwind from "@astrojs/tailwind";
import starlightImageZoomPlugin from "starlight-image-zoom";
import starlightHeadingBadgesPlugin from "starlight-heading-badges";
import starlightSiteGraphPlugin from "starlight-site-graph";
import starlightSidebarTopicsPlugin from "starlight-sidebar-topics";
import starlightSidebarTopicsDropdownPlugin from "starlight-sidebar-topics-dropdown";

// https://astro.build/config
export default defineConfig({
  site: "https://docs.preimage.ai",
  output: "static",
  integrations: [
    starlight({
      title: "Preimage",
      logo: {
        src: "./src/assets/blank_logo.svg",
        replacesTitle: true,
      },
      customCss: [
        "./src/styles/tailwind.css",
        "./src/styles/index.css",
        "@fontsource-variable/roboto-flex",
      ],
      plugins: [
        starlightImageZoomPlugin(),
        starlightHeadingBadgesPlugin(),
        // starlightSiteGraphPlugin(),
        // starlightSidebarTopicsDropdownPlugin(),
        starlightSidebarTopicsDropdownPlugin([
          // list all the topics here
          {
            label: "FAQ",
            link: "/faq",
            icon: "open-book",
            items: [
              {
                label: "FAQ",
                autogenerate: { directory: "faq" },
              },
            ],
          },
          {
            label: "Help Center",
            link: "/help_center",
            icon: "open-book",
            items: [
              {
                label: "Help Center",
                autogenerate: { directory: "help_center" },
              },
            ],
          },
          {
            label: "Changelog",
            link: "/changelog",
            icon: "seti:plan",
            items: [
              {
                label: "Changelog",
                autogenerate: { directory: "changelog" },
              },
            ],
          },
          {
            label: "Public API",
            link: "/public-api",
            icon: "forward-slash",
            items: [
              {
                label: "Public API",
                autogenerate: { directory: "public-api" },
              },
            ],
          },
        ]),
      ],
    }),
    tailwind({
      applyBaseStyles: false,
    }),
  ],
});
