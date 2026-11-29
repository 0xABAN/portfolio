import { readdirSync } from "node:fs";
import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	env: {
		PUBLIC_IMAGES: JSON.stringify(
			readdirSync("public", { recursive: true, encoding: "utf8" })
				.filter((file) => /\.(png|jpg|webp|svg|cur)$/.test(file))
				.map((file) => `/${file}`),
		),
	},
};

export default createMDX()(nextConfig);
