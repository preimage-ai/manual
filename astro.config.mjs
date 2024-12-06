import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import path from 'path';

import tailwind from '@astrojs/tailwind';
import starlightImageZoomPlugin from 'starlight-image-zoom';
import starlightHeadingBadgesPlugin from 'starlight-heading-badges';
import starlightSiteGraphPlugin from 'starlight-site-graph';
import starlightSidebarTopicsPlugin from 'starlight-sidebar-topics';

// https://astro.build/config
export default defineConfig({
	integrations: [
		starlight({
			title: 'Preimage',
			social: {
				github: 'https://github.com/preimage-ai',
			},
			logo: {
				src: './src/assets/logo_with_name.svg',
				replacesTitle: true,
			},
			customCss: [
				'./src/styles/tailwind.css',
				'./src/styles/index.css',
				'@fontsource-variable/roboto-flex',
			],
			plugins: [
				starlightImageZoomPlugin(), 
				starlightHeadingBadgesPlugin(), 
				starlightSiteGraphPlugin(), 
				starlightSidebarTopicsPlugin([
					// list all the topics here
					{
						label: 'Documentation',
						link: '/guides/example',
						icon: 'open-book',
						items: [
							{
								label: 'Guides',
								autogenerate: { directory: 'guides' },
							},
							{
								label: 'GraphQL API Reference',
								autogenerate: { directory: 'graphql-api-reference' },
							},
							{
								label: 'Reference',
								autogenerate: { directory: 'reference' },
							}
						]
					},
					{
						label: 'Publicity',
						link: '/case-studies/isprava/turing',
						icon: 'seti:favicon',
						items: [
							{
								label: 'Case Studies',
								autogenerate: { directory: 'case-studies' },
							},
							{
								label: 'Blog',
								autogenerate: { directory: 'blog' },
							},
							{
								label: 'Changelog',
								autogenerate: { directory: 'changelog' },
							},			
						]
					},
					{
						label: 'For Preimage Staff',
						badge: 'Dev',
						link: '/for-staff/badges',
						icon: 'seti:json',
						items: [
							{
								label: 'For Site Admins',
								autogenerate: { directory: 'for-staff' }
							}			
						]
					}
				])
			]
		}),
		tailwind({
			applyBaseStyles: false,
		}),
	],
});
