import {
  getOgAlt,
  ogImageContentType,
  ogImageSize,
  renderToolOg,
} from "@/lib/og";

export const size = ogImageSize;
export const contentType = ogImageContentType;
export const alt = getOgAlt("spf-dmarc-checker");

export default function Image() {
  return renderToolOg("spf-dmarc-checker");
}
