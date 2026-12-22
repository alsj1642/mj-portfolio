import type { Metadata } from "next";
import CaseStory from "@/components/CaseStory";
import { vppStory } from "@/content/vpp-story";

export const metadata: Metadata = {
  title: `${vppStory.title} · 이민정`,
  description: vppStory.summary,
};

export default function VppPage() {
  return <CaseStory data={vppStory} />;
}
