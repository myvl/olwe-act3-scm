import path from "node:path";
import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Ancla la raíz del proyecto: si existe otro package-lock.json más arriba en
  // el sistema, Next la infiere mal y avisa en cada build.
  outputFileTracingRoot: path.dirname(fileURLToPath(import.meta.url)),
};

export default nextConfig;
