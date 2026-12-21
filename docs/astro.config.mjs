// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

// https://astro.build/config
export default defineConfig({
  site: "https://disco.mariuti.com",
  // Pages that have been renamed or removed, so that the old links keep working.
  redirects: {
    "/core/providers": "/core/defining-providers",
    "/core/scoped-di": "/core/scopes-and-injection",
    // DiscoConfig (and its only option, `lazy`) has been removed in 3.0.0.
    "/core/configuration": "/core/scopes-and-injection/#creation-of-the-values",
  },
  integrations: [
    starlight({
      title: "Disco",
      editLink: {
        baseUrl: "https://github.com/disco-developers/disco/edit/main/docs/",
      },
      social: {
        github: "https://github.com/disco-developers/disco",
      },
      head: [
        {
          tag: "meta",
          attrs: {
            property: "og:image",
            content: "https://disco.mariuti.com/disco.png",
          },
        },
      ],
      sidebar: [
        {
          label: "",
          link: "https://pub.dev/packages/disco",
          badge: { text: "pub.dev", variant: "tip" },
          attrs: { target: "_blank", rel: "noopener noreferrer" },
        },
        {
          label: "Overview",
          link: "",
        },
        {
          label: "Installing",
          link: "installing",
        },
        {
          label: "Core",
          items: [
            "core/defining-providers",
            "core/scopes-and-injection",
            "core/immutability",
            "core/modals",
            "core/testing",
            "core/provider-retrieval-process",
          ],
        },
        {
          label: "Miscellaneous",
          items: [
            "miscellaneous/reactivity",
            "miscellaneous/comparison-with-alternatives",
          ],
        },
        {
          label: "Examples",
          items: [
            "examples/basic",
            "examples/solidart",
            "examples/preferences",
            "examples/bloc",
            "examples/auto-route",
          ],
        },
        {
          label: "Authors",
          link: "authors",
        },
      ],
    }),
  ],
});
