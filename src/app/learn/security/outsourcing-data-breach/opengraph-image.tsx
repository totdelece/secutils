import {
  getArticleOgAlt,
  ogImageContentType,
  ogImageSize,
  renderArticleOg,
} from "@/lib/og";

export const size = ogImageSize;
export const contentType = ogImageContentType;
export const alt = getArticleOgAlt("outsourcing-data-breach");

export default function Image() {
  return renderArticleOg("outsourcing-data-breach");
}
