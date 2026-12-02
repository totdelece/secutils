import {
  getArticleOgAlt,
  ogImageContentType,
  ogImageSize,
  renderArticleOg,
} from "@/lib/og";

export const size = ogImageSize;
export const contentType = ogImageContentType;
export const alt = getArticleOgAlt("qdir-desktopok-supply-chain");

export default function Image() {
  return renderArticleOg("qdir-desktopok-supply-chain");
}
