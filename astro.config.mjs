// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	site: 'https://docs.usepod.ai',
	// The page formerly lived at /providers/byok; keep old links working.
	redirects: {
		'/providers/byok': '/providers/resell-keys/',
	},
	integrations: [
		starlight({
			title: 'UsePod Docs',
			description:
				'The inference marketplace. Drop-in OpenAI/Anthropic-compatible API, USDC billing, and a two-sided market of independent GPU operators.',
			favicon: '/favicon.ico',
			customCss: ['./src/styles/theme.css', './src/styles/code.css'],
			expressiveCode: {
				themes: ['github-light'],
				useStarlightDarkModeSwitch: false,
				styleOverrides: {
					borderRadius: '8px',
					borderColor: 'var(--code-border)',
					codeFontFamily: 'var(--sl-font-mono)',
					codeFontSize: '0.8125rem',
					codeLineHeight: '1.6',
					uiFontFamily: 'var(--sl-font-mono)',
					uiFontSize: '0.75rem',
					frames: {
						frameBoxShadowCssValue: 'none',
						editorActiveTabIndicatorBottomColor: 'var(--sl-color-accent)',
						editorActiveTabBorderColor: 'transparent',
						editorTabBarBorderBottomColor: 'var(--code-border)',
						terminalTitlebarBorderBottomColor: 'var(--code-border)',
						terminalBackground: 'var(--code-bg)',
						editorBackground: 'var(--code-bg)',
					},
				},
			},
			head: [
				// Light-mode only (matches basehub): force the theme before paint.
				{
					tag: 'script',
					content:
						"document.documentElement.dataset.theme='light';try{localStorage.setItem('starlight-theme','light');}catch(_){}",
				},
				// Preload the primary self-hosted fonts.
				{
					tag: 'link',
					attrs: { rel: 'preload', href: '/fonts/Inter-Variable.woff2', as: 'font', type: 'font/woff2', crossorigin: true },
				},
				{
					tag: 'link',
					attrs: { rel: 'preload', href: '/fonts/JetBrainsMono-Variable.woff2', as: 'font', type: 'font/woff2', crossorigin: true },
				},
				{ tag: 'meta', attrs: { property: 'og:site_name', content: 'UsePod Docs' } },
				{ tag: 'meta', attrs: { property: 'og:type', content: 'website' } },
				{ tag: 'meta', attrs: { name: 'theme-color', content: '#2f5fe0' } },
				// Social card image. Shared default; supplements Starlight's
				// per-page og:title / og:description / twitter:card.
				{ tag: 'meta', attrs: { property: 'og:image', content: 'https://docs.usepod.ai/og-image.png' } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '628' } },
				{ tag: 'meta', attrs: { property: 'og:image:alt', content: 'UsePod — the inference marketplace' } },
				{ tag: 'meta', attrs: { name: 'twitter:image', content: 'https://docs.usepod.ai/og-image.png' } },
				// Favicons — matches the usepod.ai homepage icon set.
				{ tag: 'link', attrs: { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' } },
				{ tag: 'link', attrs: { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' } },
				{ tag: 'link', attrs: { rel: 'manifest', href: '/site.webmanifest' } },
				// Agent-facing alternates: raw Markdown per page, the corpus index,
				// the full corpus, and the JSON manifest.
				{
					tag: 'link',
					attrs: { rel: 'alternate', type: 'text/plain', href: '/llms.txt', title: 'llms.txt' },
				},
				{
					tag: 'link',
					attrs: { rel: 'alternate', type: 'text/plain', href: '/llms-full.txt', title: 'llms-full.txt' },
				},
				{
					tag: 'link',
					attrs: { rel: 'alternate', type: 'application/json', href: '/api/pages.json', title: 'pages.json' },
				},
				// Structured data for search engines and assistants.
				{
					tag: 'script',
					attrs: { type: 'application/ld+json' },
					content: JSON.stringify({
						'@context': 'https://schema.org',
						'@type': 'WebSite',
						name: 'UsePod Docs',
						url: 'https://docs.usepod.ai',
						description:
							'Documentation for UsePod, the inference marketplace. Every page is available as raw Markdown by appending .md to its URL; /llms.txt and /llms-full.txt index the corpus.',
						publisher: { '@type': 'Organization', name: 'UsePod', url: 'https://usepod.ai' },
					}),
				},
			],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/Sortis-AI/usepod-agent' },
				{ icon: 'external', label: 'usepod.ai', href: 'https://usepod.ai' },
			],
			editLink: {
				baseUrl: 'https://github.com/Sortis-AI/usepod-docs/edit/main/',
			},
			sidebar: [
				{
					label: 'Introduction',
					items: [
						{ label: 'What is UsePod', slug: 'introduction/what-is-use-pod' },
						{ label: 'How it works', slug: 'introduction/how-it-works' },
					],
				},
				{
					label: 'Concepts',
					items: [
						{ label: 'Why inference is becoming a commodity', slug: 'concepts/inference-commodity' },
						{ label: 'From creator coin to a compute marketplace', slug: 'concepts/creator-coin-to-marketplace' },
					],
				},
				{
					label: 'Using UsePod (demand side)',
					items: [
						{ label: 'Quickstart', slug: 'using/quickstart' },
						{ label: 'Drop-in API', slug: 'using/drop-in-api' },
						{ label: 'Spend controls', slug: 'using/spend-controls' },
						{ label: 'Zero data retention', slug: 'using/zero-data-retention' },
						{ label: 'Funding your balance', slug: 'using/funding' },
					],
				},
				{
					label: 'Integrations',
					items: [
						{ label: 'All integrations', slug: 'integrations' },
						{ label: 'Claude Code', slug: 'integrations/claude-code' },
						{ label: 'Codex CLI', slug: 'integrations/codex' },
						{ label: 'OpenCode', slug: 'integrations/opencode' },
						{ label: 'Cline', slug: 'integrations/cline' },
						{ label: 'Aider', slug: 'integrations/aider' },
						{ label: 'Cursor', slug: 'integrations/cursor' },
					],
				},
				{
					label: 'Running a provider (supply side)',
					items: [
						{ label: 'Quickstart', slug: 'providers/quickstart' },
						{ label: 'The provider agent', slug: 'providers/agent' },
						{ label: 'Resell your keys', slug: 'providers/resell-keys' },
						{ label: 'Earnings & cashout', slug: 'providers/earnings-and-cashout' },
					],
				},
				{
					label: 'Marketplace',
					items: [
						{ label: 'Routing & matching', slug: 'marketplace/routing' },
						{ label: 'Pricing', slug: 'marketplace/pricing' },
						{ label: 'Trust & reputation', slug: 'marketplace/trust' },
					],
				},
				{
					label: 'API reference',
					items: [
						{ label: 'Register a token', slug: 'api/register' },
						{ label: 'Inference proxy', slug: 'api/proxy' },
						{ label: 'Pay per request with x402', slug: 'api/x402-payments' },
						{ label: 'Deposit on-chain', slug: 'api/deposit-on-chain' },
					],
				},
				{
					label: 'Vision',
					items: [{ label: 'Verification is the product', slug: 'vision/verification' }],
				},
				{
					label: 'Resources',
					items: [{ label: 'For agents', slug: 'resources/for-agents' }],
				},
			],
		}),
	],
});
