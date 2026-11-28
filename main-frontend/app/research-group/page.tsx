import { getResearchGroup } from '../lib/api';
import ResearchGroupClient from './ResearchGroupClient';

export const dynamic = 'force-dynamic';

export default async function ResearchGroupPage() {
  const { members, highlights } = await getResearchGroup();
  return <ResearchGroupClient members={members} highlights={highlights} />;
}
