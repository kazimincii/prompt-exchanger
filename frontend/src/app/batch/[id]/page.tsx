'use client';

import { BatchResults } from '@/components/BatchGeneration/BatchResults';

export default function BatchResultsPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto">
      <BatchResults batchId={params.id} />
    </div>
  );
}
