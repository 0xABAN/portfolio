import Link from "next/link";
import { formatDate, getPosts } from "./posts";
import "./posts.css";

export const metadata = { title: "adam's blogs" };

export default async function BlogIndex() {
	const posts = await getPosts();

	return (
		<main className="posts">
			<h1>adam&apos;s blogs</h1>

			<table>
				<tbody>
					{posts.map((post) => (
						<tr key={post.slug}>
							<td><Link href={`/blog/${post.slug}`}>{post.title}</Link></td>
							<td>{formatDate(post.date)}</td>
						</tr>
					))}
				</tbody>
			</table>
		</main>
	);
}
