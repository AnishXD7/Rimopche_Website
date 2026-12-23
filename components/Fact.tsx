/** One line from content/shop.ts. Shows nothing until the owner fills it in. */
export default function Fact({ label, value, heading }: { label?: string; value: string; heading?: string }) {
  if (!value) return null;
  return (
    <>
      {heading && <h2>{heading}</h2>}
      <p>{label && `${label}: `}{value}</p>
    </>
  );
}
