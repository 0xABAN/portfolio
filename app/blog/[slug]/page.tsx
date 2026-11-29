import Link from "next/link";
import { formatDate, getPosts } from "../posts";
import "../posts.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
	const posts = await getPosts();
	return posts.map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props) {
	const { slug } = await params;
	const { metadata } = await import(`@/content/blog/${slug}.mdx`);
	return { title: metadata.title };
}

export default async function BlogPost({ params }: Props) {
	const { slug } = await params;
	const { default: Post, metadata } = await import(`@/content/blog/${slug}.mdx`);

	return (
		<main className="post">
			<p><Link href="/blog">&lt;&lt; back to the blog</Link></p>
			<p className="post-date"><small>{formatDate(metadata.date)}</small></p>
			<h1>{metadata.title}</h1>
			<Post />
		</main>
	);
}
