import type { NextConfig } from "next";

/**
 * Cabeçalhos de segurança enviados em todas as páginas:
 * impedem que o app seja aberto dentro de outro site (golpes de "clickjacking"),
 * que o navegador "adivinhe" tipos de arquivo e que o endereço vaze para outros sites.
 */
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
