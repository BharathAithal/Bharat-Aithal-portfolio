import { getPublicationsData } from '../lib/api';
import PublicationsClient from './PublicationsClient';

export const dynamic = 'force-dynamic';

export default async function PublicationsPage() {
  const { items, covers } = await getPublicationsData();
  return <PublicationsClient items={items} covers={covers} />;
}
