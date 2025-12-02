'use client';

import { CollectionDetail } from '@/components/Collections/CollectionDetail';

export default function CollectionDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto">
      <CollectionDetail collectionId={params.id} />
    </div>
  );
}
