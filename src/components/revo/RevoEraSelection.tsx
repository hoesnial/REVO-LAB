import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { ERAS } from "@/lib/revo/eras";
import { REVO_ROUTES } from "@/lib/revo/routes";
import RevoEraPreview from "./RevoEraPreview";
import EraGridKeyboard from "./EraGridKeyboard";
import RevoScreenHeader from "./RevoScreenHeader";

export default function RevoEraSelection() {
  return <main className="revo-flow-screen revo-era-screen" lang="id" aria-label="Pilih era REVO">
    <RevoScreenHeader step="01 / PILIH ERA" back={{ href: REVO_ROUTES.menu, label: "Kembali ke Menu" }} />
    <div className="revo-era-intro revo-flow-entrance">
      <div><p className="revo-flow-eyebrow">REVO — PILIH ERA PERJALANANMU</p><h1 aria-label="JELAJAHI EMPAT REVOLUSI INDUSTRI">JELAJAHI EMPAT<br /><span>REVOLUSI INDUSTRI</span></h1></div>
      <p>Dari kekuatan mesin uap hingga lahirnya industri cerdas. Pilih era dan mulailah perjalananmu.</p>
    </div>
    <EraGridKeyboard>
      {ERAS.map(era => <article key={era.id} className="revo-era-card is-playable" aria-labelledby={`${era.id}-title`} data-era={era.id}>
        <div className="revo-era-card-top"><div><span className="revo-era-label">{era.label}</span><span className="revo-era-availability"><i />TERSEDIA</span></div><span className="revo-era-number" aria-hidden="true">{era.number}</span></div>
        <h2 id={`${era.id}-title`}>{era.title}</h2>
        <div className="revo-era-art"><RevoEraPreview era={era.id} sizes="(max-width: 600px) 130px, (max-width: 1000px) 45vw, 23vw" /></div>
        <p className="revo-era-description">{era.description}</p>
        <div className="revo-era-card-bottom"><Link href={era.briefingHref} className="revo-era-enter">{era.id === "industry-2" ? "Buka Briefing 2.0" : "Jelajahi Era"}<ArrowRight size={17} aria-hidden="true" /></Link></div>
      </article>)}
    </EraGridKeyboard>
    <footer className="revo-flow-footer"><span>RASA INGIN TAHU TANPA BATAS.</span><span className="revo-era-scroll-hint"><ArrowDown size={12} />Gulir daftar untuk melihat semua era</span><span className="revo-flow-school">Informatika Terapan — SMAN 16 Bandung</span></footer>
  </main>;
}
