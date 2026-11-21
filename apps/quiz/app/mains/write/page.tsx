import { notFound } from "next/navigation";
import { getMainsPaper } from "../../../data/mains";
import "../mains.css";
import Writer from "./Writer";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ paper?: string }>;
}) {
  const { paper: paperId } = await searchParams;
  const paper = paperId ? getMainsPaper(paperId) : undefined;
  return { title: paper?.name ?? "Mains practice" };
}

export default async function MainsWritePage({
  searchParams,
}: {
  searchParams: Promise<{ paper?: string }>;
}) {
  const { paper: paperId } = await searchParams;
  const paper = paperId ? getMainsPaper(paperId) : undefined;
  if (!paper) notFound();

  return <Writer key={paper.id} paperId={paper.id} title={paper.name} questions={paper.questions} />;
}

