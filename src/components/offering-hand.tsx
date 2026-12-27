import localFont from "next/font/local";
import { OfferingStage } from "@/components/offering-stage";
import { Verse } from "@/components/verse";
import { bloom } from "@/lib/marigold";
import { LANDINGS } from "@/lib/offering-landings";
import { calyx, fingers, hand, loose, petals, size, stem, thumb } from "@/lib/offering-hand";
import "./offering-hand.css";

const tiro = localFont({
  src: "../../public/fonts/TiroDevanagariSanskrit-verse.woff2",
  weight: "400",
  variable: "--font-verse",
  adjustFontFallback: false,
  preload: false,
});

const stalk = `M${stem.tail}C${stem.bend} ${stem.neck} ${stem.end}`;

export function OfferingHand({ verse = true }: { verse?: boolean }) {
  return (
    <OfferingStage className={tiro.variable} verse={verse && <Verse />}>
      <svg viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
        <defs>
          {petals.map((d, i) => <path key={i} id={`marigold-${i}`} d={d} vectorEffect="non-scaling-stroke" />)}
        </defs>
        <g className="hand">
          {fingers.map(({ links }) => links.toReversed().map((d) => <path key={d} d={d} />))}
          <path d={hand} />
        </g>
        <path className="stem edge" d={stalk} />
        <path className="stem" d={stalk} />
        <g className="hand">
          <path d={thumb} />
          <path d={calyx} />
        </g>
        <g className="marigold">
          {bloom(1).map(({ id, shape, matrix }) => (
            <use key={id} href={`#marigold-${shape}`} transform={`matrix(${matrix.map((n) => n.toFixed(2)).join(" ")})`} />
          ))}
        </g>
        {LANDINGS.map(({ x, y, turn }) => (
          <path key={x} className="loose" d={loose} transform={`translate(${x} ${size.height + y}) scale(1 .55) rotate(${turn})`} />
        ))}
      </svg>
    </OfferingStage>
  );
}
