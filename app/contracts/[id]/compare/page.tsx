"use client";

import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function ComparePage({ params }: { params: { id: string } }) {
  const router = useRouter();

  return (
    <AppShell title="Compare Template">
      <div className="mx-auto flex max-w-md flex-col gap-6 text-center">
        <Card className="flex flex-col items-center gap-4 py-8">
          <p className="text-sm text-slate-300">Template comparison is currently unavailable.</p>
          <Button onClick={() => router.push(`/contracts/${params.id}`)} variant="outline">
            Back to Contract
          </Button>
        </Card>
      </div>
    </AppShell>
  );
}

