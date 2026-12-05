import {
  getArticleOgAlt,
  ogImageContentType,
  ogImageSize,
  renderArticleOg,
} from "@/lib/og";

export const size = ogImageSize;
export const contentType = ogImageContentType;
export const alt = getArticleOgAlt("rakuten-securities-data-breach-2026");

export default function Image() {
  return renderArticleOg("rakuten-securities-data-breach-2026");
}
