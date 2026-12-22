import type { Metadata } from "next";
import CaseStory from "@/components/CaseStory";
import { skuStory } from "@/content/sku-story";

export const metadata: Metadata = {
  title: `${skuStory.title} · 이민정`,
  description: skuStory.summary,
};

export default function SkuPage() {
  return <CaseStory data={skuStory} />;
}
