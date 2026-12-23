/** Financial and service counts always show the actual value, never intermediate numbers. */
export function CountUp({ text }: { text: string }) {
  return <span className="count-up">{text}</span>;
}
