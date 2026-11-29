import { readdirSync } from "node:fs";

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export function formatDate(date: string) {
	return DATE_FORMAT.format(new Date(date));
}

type Post = { slug: string; title: string; date: string };

export async function getPosts(): Promise<Post[]> {
	const slugs = readdirSync("content/blog")
		.filter((file) => file.endsWith(".mdx"))
		.map((file) => file.slice(0, -".mdx".length));

	const posts = await Promise.all(slugs.map(async (slug) => {
		const { metadata } = await import(`@/content/blog/${slug}.mdx`);
		return { slug, ...metadata };
	}));

	return posts.sort((a, b) => b.date.localeCompare(a.date));
}
