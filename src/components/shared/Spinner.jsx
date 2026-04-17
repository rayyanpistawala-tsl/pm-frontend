export function Spinner({ size = 14 }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full border-2 border-sky-200 border-t-sky-500 animate-spin"
    />
  );
}
