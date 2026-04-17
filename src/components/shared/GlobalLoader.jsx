import { Spinner } from "./Spinner";

export function GlobalLoader({ text = "Loading..." }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border border-border rounded-xl mb-4 bg-white text-sm text-muted-foreground">
      <Spinner />
      <span>{text}</span>
    </div>
  );
}
