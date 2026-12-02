import {
  getArticleOgAlt,
  ogImageContentType,
  ogImageSize,
  renderArticleOg,
} from "@/lib/og";

export const size = ogImageSize;
export const contentType = ogImageContentType;
export const alt = getArticleOgAlt("supply-chain-2026-provenance");

export default function Image() {
  return renderArticleOg("supply-chain-2026-provenance");
}
