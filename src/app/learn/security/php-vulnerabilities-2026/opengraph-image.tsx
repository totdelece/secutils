import {
  getArticleOgAlt,
  ogImageContentType,
  ogImageSize,
  renderArticleOg,
} from "@/lib/og";

export const size = ogImageSize;
export const contentType = ogImageContentType;
export const alt = getArticleOgAlt("php-vulnerabilities-2026");

export default function Image() {
  return renderArticleOg("php-vulnerabilities-2026");
}
