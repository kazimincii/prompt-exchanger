'use client';

import { WorkflowPlayer } from '@/components/Workflow/WorkflowPlayer';

export default function WorkflowPlayerPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto">
      <WorkflowPlayer workflowId={params.id} />
    </div>
  );
}
