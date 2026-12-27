import { notFound } from "next/navigation";
import Practice from "../../../../components/Practice";
import { getQuestionBank } from "../../../../lib/questions";

export const metadata = { title: "Practice" };

/** /practice/economy/banking-structure */
export default async function PracticePage({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const { subject, topic } = await params;
  const file = getQuestionBank().topics.find((item) => item.subject === subject && item.topic === topic);
  if (!file?.questions.length) notFound();

  return <Practice title={file.title} questions={file.questions} />;
}
