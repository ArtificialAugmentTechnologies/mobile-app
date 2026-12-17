import { Redirect } from 'expo-router';

/** Holds the centre button's place in the tab bar, which opens the wizard itself. */
export default function NewJob() {
  return <Redirect href="/business/post" />;
}
