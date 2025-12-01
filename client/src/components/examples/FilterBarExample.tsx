import { FilterBar } from "../FilterBar";

export default function FilterBarExample() {
  return (
    <div className="min-h-screen">
      <FilterBar />
      <div className="p-8">
        <p className="text-muted-foreground text-center">
          Content area - filter actions will appear in console
        </p>
      </div>
    </div>
  );
}
