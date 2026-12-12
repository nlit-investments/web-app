import { Suspense } from 'react';

import PlanDetailClient from './PlanDetailClient';

export default function PlanDetailRoute() {
  return (
    <Suspense fallback={<div className="text-sm text-muted-foreground">Loading plan...</div>}>
      <PlanDetailClient />
    </Suspense>
  );
}
