import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Business, JobPost } from '@app/shared';

interface Posted {
  job: JobPost;
  business: Business;
}
const KEY = 'mock:posted-jobs';

/** Jobs posted on this phone, so switching to a worker role shows them in the feed. */
export async function postedJobs(): Promise<Posted[]> {
  const saved = await AsyncStorage.getItem(KEY);
  return saved ? (JSON.parse(saved) as Posted[]) : [];
}

export async function publish(posts: Posted[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify([...posts, ...(await postedJobs())]));
}
