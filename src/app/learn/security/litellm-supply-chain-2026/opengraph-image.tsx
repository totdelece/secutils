import {
  getArticleOgAlt,
  ogImageContentType,
  ogImageSize,
  renderArticleOg,
} from "@/lib/og";

export const size = ogImageSize;
export const contentType = ogImageContentType;
export const alt = getArticleOgAlt("litellm-supply-chain-2026");

export default function Image() {
  return renderArticleOg("litellm-supply-chain-2026");
}
