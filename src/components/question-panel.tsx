import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface QuestionPanelProps {
  title: string;
  description: string;
}

export default function QuestionPanel({ title, description }: QuestionPanelProps) {
    const descriptionWithImage = description.replace(
        /!\[(.*?)\]\((.*?)\)/g,
        (match, alt, src) =>
        `<img src="${src}" alt="${alt}" class="my-4 rounded-md border shadow-sm" style="max-width: 400px;" />`
    );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl text-primary">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div
          className="text-muted-foreground prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: descriptionWithImage }}
        />
      </CardContent>
    </Card>
  );
}
