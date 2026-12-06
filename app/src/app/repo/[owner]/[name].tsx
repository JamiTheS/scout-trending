import { useLocalSearchParams } from 'expo-router';

import { RepoDetail } from '@/screens/repo';

export default function RepoRoute() {
  const { owner, name } = useLocalSearchParams<{ owner: string; name: string }>();
  return <RepoDetail id={`${owner}/${name}`} />;
}
