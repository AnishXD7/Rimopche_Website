/** The lotus from the logo, redrawn as clean lines. */
const HALF = [
  "M497 652C450 590 408 552 360 545C318 539 285 547 248 532C274 578 282 640 330 645C390 653 445 650 497 652Z",
  "M330 647C230 658 112 676 68 627C82 676 122 702 190 698C250 692 286 662 330 647Z",
  "M497 652C400 645 345 668 275 719C362 736 448 730 497 652Z",
];
const CENTRE = "M497 465C462 512 440 542 444 578C450 616 474 640 497 652C520 640 544 616 550 578C554 542 532 512 497 465Z";

function Petals() {
  return (
    <>
      <path d={CENTRE} />
      {HALF.map((d) => <path key={d} d={d} />)}
      <g transform="matrix(-1 0 0 1 994 0)">{HALF.map((d) => <path key={d} d={d} />)}</g>
    </>
  );
}

export default function Lotus({ className, filled = false }: { className?: string; filled?: boolean }) {
  return (
    <svg className={className} viewBox="50 452 894 296" fill="none" stroke="currentColor" strokeWidth="9" strokeLinejoin="round" aria-hidden="true">
      {filled && (
        <g className="lotus__fill" fill="currentColor" stroke="none">
          <Petals />
        </g>
      )}
      <g className="lotus__lines">
        <Petals />
      </g>
    </svg>
  );
}
