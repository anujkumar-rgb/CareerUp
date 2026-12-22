import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/common';

export default function NotFound() {
  return <EmptyState title="Page not found" hint="The page you are looking for does not exist." action={<Button asChild><Link to="/">Go home</Link></Button>} />;
}
