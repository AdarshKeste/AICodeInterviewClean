"use client";

import { useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  readOnly?: boolean;
}

export default function CodeEditor({ value, onChange, className, readOnly = false }: CodeEditorProps) {
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div 
      ref={containerRef}
      className="relative h-full w-full"
    >
      <Textarea
        ref={editorRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        placeholder={readOnly ? "Code submitted and locked." : "Write your code here..."}
        className={cn(
            "font-code text-sm h-full bg-card/50 border-2 border-transparent focus:border-primary resize-none leading-relaxed",
            readOnly && "bg-muted cursor-not-allowed",
            className
          )}
        spellCheck="false"
      />
    </div>
  );
}
