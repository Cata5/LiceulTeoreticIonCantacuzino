import { Card } from "@/components/ui/card";

interface StatsGridItem {
  id?: string;
  label: string;
  value: string;
}

interface StatsGridProps {
  items?: StatsGridItem[];
}

const defaultStats: StatsGridItem[] = [
  { id: "stat-1", label: "Elevi", value: "1,200+" },
  { id: "stat-2", label: "Profesori", value: "80+" },
  { id: "stat-3", label: "Promovabilitate BAC", value: "91%" },
  { id: "stat-4", label: "Proiecte active", value: "15" },
];

export default function StatsGrid({ items = defaultStats }: StatsGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.id ?? item.label} className="p-5">
          <p className="text-sm text-muted-foreground">{item.label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight">{item.value}</p>
        </Card>
      ))}
    </div>
  );
}
