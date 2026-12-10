// @ts-check
import { defineConfig } from "astro/config";
import autoprefixer from "autoprefixer";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "tailwindcss";

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
	site: 'https://terry.is-a.dev',
	integrations: [react(), sitemap()],
	vite: {
		css: {
			postcss: {
				plugins: [tailwindcss(), autoprefixer()],
			},
		},
		resolve: {
			alias: {
				'@': '/src',
				'@components': '/src/components'
			}
		}
	},
	output: 'static',
	build: {
		inlineStylesheets: 'auto'
	},
	server: {
		host: true,
		port: 4321,
	}
});
