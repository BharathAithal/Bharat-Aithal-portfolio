import { getTalksAndTraining } from '../lib/api';
import TalksClient from './TalksClient';

export const dynamic = 'force-dynamic';

export default async function TalksAndTrainingPage() {
  const talks = await getTalksAndTraining();
  return <TalksClient talks={talks} />;
}
