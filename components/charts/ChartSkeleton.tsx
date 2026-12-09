/** Same-size placeholder shown until the chart mounts in the browser. */
export function ChartSkeleton({ height }: { height: number }) {
  return <div className="w-full animate-pulse rr-10 bg-well" style={{ height }} aria-hidden />;
}
