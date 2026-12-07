// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
	site: 'https://kirranator.com',
	integrations: [
		starlight({
			title: 'kirranator',
			description: 'Unity tools by kirranator: Yapper, Iconic and more.',
			logo: { src: './src/assets/kirranator-wordmark.png', replacesTitle: true },
			favicon: '/favicon.svg',
			customCss: ['./src/styles/docs.css'],
			components: { PageTitle: './src/components/PageTitle.astro' },
			social: [{ icon: 'email', label: 'Contact', href: 'mailto:contact@kirranator.com' }],
			sidebar: [
				{ slug: 'products', label: 'All products' },
				{
					label: 'Yapper',
					items: [
						{ slug: 'products/yapper', label: 'Overview' },
						{ slug: 'products/yapper/graph-editor' },
						{ slug: 'products/yapper/nodes' },
						{ slug: 'products/yapper/conditions-and-actions' },
						{ slug: 'products/yapper/integration' },
						{ slug: 'products/yapper/presenters' },
						{ slug: 'products/yapper/saving' },
						{ slug: 'products/yapper/troubleshooting' },
						{ slug: 'products/yapper/api' },
					],
				},
				{
					label: 'Iconic',
					items: [
						{ slug: 'products/iconic', label: 'Overview' },
						{ slug: 'products/iconic/settings' },
						{ slug: 'products/iconic/extending' },
						{ slug: 'products/iconic/troubleshooting' },
					],
				},
				{
					label: 'Roadmap',
					items: [
						{ slug: 'products/roadmap', label: 'Overview' },
						{ slug: 'products/roadmap/yapper', label: 'Yapper' },
						{ slug: 'products/roadmap/hoarder', label: 'Hoarder' },
						{ slug: 'products/roadmap/gopher', label: 'Gopher' },
					],
				},
				{
					label: 'Support',
					items: [
						{ slug: 'products/contact' },
						{ link: '/products/report-a-bug/', label: 'Report a bug' },
					],
				},
			],
		}),
	],
});
