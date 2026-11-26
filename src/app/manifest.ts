import type { MetadataRoute } from "next";

/** Manifesto do PWA: nome, ícones e cores do app instalado. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Minhas Finanças",
    short_name: "Finanças",
    description: "Controle financeiro pessoal",
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#fdf7fa",
    theme_color: "#db2777",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
