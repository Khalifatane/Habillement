import { precompute } from 'flags/next';
import { redirect } from 'next/navigation';
import { productFlags } from '@/flags';
import { flagsSecret } from '@/lib/flags-secret';

export default async function Page() {
  const code = await precompute(productFlags, flagsSecret);
  redirect(`/${code}`);
}
