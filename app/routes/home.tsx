import { HomePage } from '../pages/home/HomePage';
import { submitDiscQuery } from '../features/disc-query/submitDiscQuery.server';
import type { Route } from './+types/home';

export function meta(_args: Route.MetaArgs) {
  return [
    { title: 'Discs · Field Guide' },
    {
      name: 'description',
      content:
        'A natural-language disc finder. Describe your shot — wind, distance, plastic, stability — and get a recommendation.',
    },
  ];
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  return submitDiscQuery(formData);
}

export default function Home() {
  return <HomePage />;
}
