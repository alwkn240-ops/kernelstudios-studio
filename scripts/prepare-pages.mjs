import { copyFile, mkdir, readFile } from "node:fs/promises";

const root = new URL("../site-dist/", import.meta.url);
const html = await readFile(new URL("index.html", root), "utf8");
if (!html.includes("KernelStudios.cc")) throw Error("The studio build is missing.");
await mkdir(new URL("auth/", root), { recursive: true });
await copyFile(new URL("index.html", root), new URL("auth/index.html", root));
await copyFile(new URL("index.html", root), new URL("404.html", root));
console.log("GitHub Pages: /auth/ and fallback prepared.");
