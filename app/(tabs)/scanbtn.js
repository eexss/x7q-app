import { Redirect } from 'expo-router';

// Placeholder route for the middle "scan" tab; pressing the tab opens /scan instead.
export default function ScanButton() {
  return <Redirect href="/scan" />;
}
