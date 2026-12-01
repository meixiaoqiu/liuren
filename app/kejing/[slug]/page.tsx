import { KnowledgeDetail } from '../../knowledge-pages.js';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <KnowledgeDetail family="kejing" slug={(await params).slug} />;
}
