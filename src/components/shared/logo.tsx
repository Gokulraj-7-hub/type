import { ClipboardCheck } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <ClipboardCheck className="h-7 w-7 text-primary" />
      <h1 className="text-xl font-bold tracking-tight text-foreground">
        Shiksha
      </h1>
    </div>
  );
}
