import { KnowledgeDetail } from '../../knowledge-pages.js';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <KnowledgeDetail family="bifa" slug={(await params).slug} />;
}
