import { renderOgImage } from "@/lib/og";

export const alt = "Elbrin — music catalog";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderOgImage();
}
