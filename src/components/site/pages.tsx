import { horizontalWheelDelta } from "@/lib/horizontal-scroll";
import { useEffect, useRef, useState } from "react";
import { MapPin, MessageCircle, ArrowRight } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { saveLead } from "@/lib/leads-store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import heroImg from "@/assets/hero-forklift.jpg";
import maintenanceImg from "@/assets/maintenance.jpg";
import teamJoaquimImg from "@/assets/team-joaquim.jpeg";

const WHATSAPP_NUMBER = "5585999999999"; // Substituir pelo número real (DDD 85 — Ceará)
const WHATSAPP_DISPLAY = "(85) 99999-9999";

const leadSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome").max(100),
  telefone: z.string().trim().min(8, "Telefone inválido").max(20),
  email: z.string().trim().email("E-mail inválido").max(120).or(z.literal("")),
  localizacao: z.string().trim().min(2, "Informe sua cidade").max(120),
  tipoServico: z.string().trim().min(2, "Selecione um tipo de serviço").max(60),
  descricao: z.string().trim().min(10, "Descreva o serviço (mín. 10 caracteres)").max(1000),
});

const SERVICO_EVENT = "servico-selecionado";
function chooseService(tipo: string) {
  try { sessionStorage.setItem("servico", tipo); } catch { /* sem storage */ }
  window.dispatchEvent(new CustomEvent(SERVICO_EVENT, { detail: tipo }));
}

const TIPOS_SERVICO = [
  "Venda de peças",
  "Manutenção preventiva",
  "Reparo emergencial",
  "Diagnóstico técnico",
  "Outro",
];


const pages = [
  {to: '/#topo', label: 'Início', range: [0, 0]},
  {to: '/#servicos', label: 'Serviços', range: [1, 2]},
  {to: '/#diferenciais', label: 'Sobre', range: [3, 5]},
  {to: '/#contato', label: 'Contato', range: [6, 7]},
] as const;
export function SiteLayout({children}: {children: React.ReactNode}) {
  const contentRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const labels = ['Início', 'Serviços', 'Como funciona', 'Sobre', 'Depoimentos', 'Equipe', 'Contato', 'Informações'];
  const moveTo = (index: number) => {
    const root = contentRef.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.scrollTo({left: Math.max(0, Math.min(labels.length - 1, index)) * root.clientWidth, behavior: reduced ? 'instant' : 'smooth'});
  };
  useEffect(() => {
    const root = contentRef.current;
    if (!root) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let wheelTotal = 0;
    let lastWheelAt = 0;
    let wheelLockedUntil = 0;
    const onWheel = (event: WheelEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const panel = target?.closest<HTMLElement>('.horizontal-panel');
      let canScrollVertically = false;
      for (let element = target; element && element !== root; element = element.parentElement) {
        const style = getComputedStyle(element);
        if (!/(auto|scroll)/.test(style.overflowY)) continue;
        if (element.scrollHeight <= element.clientHeight + 1) continue;
        if (event.deltaY > 0 ? element.scrollTop + element.clientHeight < element.scrollHeight - 2 : element.scrollTop > 2) {
          canScrollVertically = true;
          break;
        }
        if (element === panel) break;
      }
      const delta = horizontalWheelDelta({deltaX: event.deltaX, deltaY: event.deltaY, deltaMode: event.deltaMode, width: root.clientWidth, controlKey: event.ctrlKey, interactive: !!target?.closest('textarea, input, select, [role="listbox"], [role="option"]'), canScrollVertically});
      if (delta === null) return;
      event.preventDefault();
      const now = Date.now();
      if (now < wheelLockedUntil) return;
      if (now - lastWheelAt > 180) wheelTotal = 0;
      lastWheelAt = now;
      wheelTotal += delta;
      if (Math.abs(wheelTotal) < 40) return;
      const next = Math.max(0, Math.min(root.children.length - 1, Math.round(root.scrollLeft / root.clientWidth) + Math.sign(wheelTotal)));
      root.scrollTo({left: next * root.clientWidth, behavior: preference.matches ? 'instant' : 'smooth'});
      wheelTotal = 0;
      wheelLockedUntil = now + 650;
    };
    const syncHash = (animate = true) => {
      const id = window.location.hash.slice(1);
      const target = id ? document.getElementById(id) : null;
      const panel = target?.closest<HTMLElement>('.horizontal-panel');
      if (!panel || !root.contains(panel)) return;
      // Clique no menu abre a tela direto, sem passar pelas outras.
      root.scrollTo({left: panel.offsetLeft - root.offsetLeft, behavior: 'instant'});
      if (animate && !preference.matches) {
        panel.classList.remove('panel-jump');
        void panel.offsetWidth;
        panel.classList.add('panel-jump');
      }
    };
    const onHash = () => syncHash();
    const onLink = (event: MouseEvent) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target.closest('a') : null;
      if (!target || target.target === '_blank') return;
      const url = new URL(target.href, window.location.href);
      if (url.origin !== location.origin || url.pathname !== '/' || !url.hash) return;
      const destination = document.getElementById(url.hash.slice(1));
      if (!destination || !root.contains(destination)) return;
      event.preventDefault();
      history.replaceState(history.state, '', url.hash);
      syncHash();
    };
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActive(Math.round(root.scrollLeft / root.clientWidth)));
    };
    const onResize = () => {
      const index = Math.round(root.scrollLeft / root.clientWidth);
      root.scrollTo({left: index * root.clientWidth, behavior: 'instant'});
      onScroll();
    };
    const resize = new ResizeObserver(onResize);
    resize.observe(root);
    root.addEventListener('wheel', onWheel, {passive: false});
    root.addEventListener('scroll', onScroll, {passive: true});
    document.addEventListener('click', onLink);
    window.addEventListener('hashchange', onHash);
    const initialFrame = requestAnimationFrame(() => syncHash(false));
    const targets = Array.from(root.querySelectorAll<HTMLElement>('section > .site-container > *, .horizontal-panel > .site-container > *'));
    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove('scroll-pending');
        entry.target.classList.add('scroll-enter');
        observer?.unobserve(entry.target);
      }
    }, {root, threshold: 0, rootMargin: '0px -24px 0px 0px'}) : null;
    if (!preference.matches && observer) targets.forEach((element, index) => {
      element.style.setProperty('--scroll-delay', ((index % 3) * 65) + 'ms');
      element.classList.add('scroll-pending');
      observer.observe(element);
    });
    const showAll = () => {
      if (!preference.matches) return;
      observer?.disconnect();
      targets.forEach(element => element.classList.remove('scroll-pending', 'scroll-enter'));
    };
    preference.addEventListener('change', showAll);
    return () => {
      root.removeEventListener('wheel', onWheel);
      root.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onLink);
      window.removeEventListener('hashchange', onHash);
      preference.removeEventListener('change', showAll);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(initialFrame);
      resize.disconnect();
      observer?.disconnect();
      targets.forEach(element => {
        element.classList.remove('scroll-pending', 'scroll-enter');
        element.style.removeProperty('--scroll-delay');
      });
    };
  }, []);
  return <><Toaster richColors position="top-center" /><div className="horizontal-site bg-background text-foreground">
    <Nav active={active} />
    <main id="conteudo" ref={contentRef} className="horizontal-track" tabIndex={0} aria-label="Conteúdo com rolagem horizontal" onKeyDown={event => {
      if ((event.target as HTMLElement).closest('input, textarea, select, button, a, [role="combobox"], [contenteditable]') || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowRight' || event.key === 'PageDown') { event.preventDefault(); moveTo(active + 1); }
      if (event.key === 'ArrowLeft' || event.key === 'PageUp') { event.preventDefault(); moveTo(active - 1); }
      if (event.key === 'Home') { event.preventDefault(); moveTo(0); }
      if (event.key === 'End') { event.preventDefault(); moveTo(labels.length - 1); }
    }}>{children}<div className="horizontal-panel footer-panel"><Footer /></div></main>
    <nav className="scroll-controls" aria-label="Navegar pelas telas">
      <span className="text-xs text-muted-foreground hidden sm:block">Role para explorar <ArrowRight className="inline h-3 w-3" /></span>
      <div className="flex items-center gap-2 sm:gap-4">
        <button type="button" onClick={() => moveTo(active - 1)} disabled={active === 0} aria-label="Tela anterior" className="scroll-button"><ArrowRight className="h-4 w-4 rotate-180" /></button>
        <span className="text-sm min-w-32 text-center" aria-live="polite"><strong>{String(active + 1).padStart(2, '0')}</strong> / {labels.length} · {labels[active]}</span>
        <button type="button" onClick={() => moveTo(active + 1)} disabled={active === labels.length - 1} aria-label="Próxima tela" className="scroll-button"><ArrowRight className="h-4 w-4" /></button>
      </div>
      <div className="scroll-progress" aria-hidden="true"><span style={{width: ((active + 1) / labels.length * 100) + '%'}} /></div>
    </nav>
  </div></>;
}

function BrandMark() {
  return <span className="grid h-10 w-10 sm:h-11 sm:w-11 shrink-0 place-items-center bg-ember" aria-hidden="true">
    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-ink"><rect x="5" y="3" width="3.2" height="18" /><rect x="8.2" y="6" width="11" height="2.6" /><rect x="8.2" y="13" width="11" height="2.6" /></svg>
  </span>;
}

function Nav({active}: {active: number}) {
  const [open, setOpen] = useState(false);
  return <header className="sticky top-0 z-40 bg-background border-b border-ink/15 pt-[env(safe-area-inset-top)]">
    <a href="#conteudo" className="sr-only focus:not-sr-only focus:block focus:p-3">Pular para o conteúdo</a>
    <div className="site-container flex min-h-[4.25rem] sm:min-h-[4.5rem] items-center justify-between gap-2 sm:gap-3 py-2">
      <a href="/#topo" onClick={() => setOpen(false)} className="flex min-w-0 items-center gap-3" aria-label="Manutenção elétrica e a combustão — início">
        <BrandMark />
        <span className="font-display text-[0.92rem] min-[400px]:text-[1.05rem] sm:text-xl font-bold uppercase tracking-normal sm:tracking-wide leading-[1.05] text-ink">Manutenção elétrica<br />e a combustão</span>
      </a>
      <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-7 text-[15px] font-semibold">{pages.map(p => { const on = active >= p.range[0] && active <= p.range[1]; return <a key={p.to} href={p.to} aria-current={on ? 'page' : undefined} className={'py-2 border-b-2 transition-colors hover:text-ink ' + (on ? 'border-ember text-ink' : 'border-transparent text-ink/70')}>{p.label}</a>; })}</nav>
      <div className="flex items-center gap-2">
        <a href={'https://wa.me/' + WHATSAPP_NUMBER} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp" className="inline-flex h-11 items-center justify-center gap-2 bg-ink text-white font-semibold text-sm w-11 lg:w-auto lg:px-4 hover:bg-ember hover:text-ink transition-colors"><MessageCircle className="h-5 w-5 lg:h-4 lg:w-4" /><span className="hidden lg:inline">WhatsApp</span></a>
        <button type="button" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} aria-controls="menu-mobile" onClick={() => setOpen(!open)} className="md:hidden h-11 border-2 border-ink px-3 text-sm font-bold">{open ? 'Fechar' : 'Menu'}</button>
      </div>
    </div>
    {open && <nav id="menu-mobile" aria-label="Navegação no celular" className="site-container md:hidden flex flex-col pb-3">{pages.map(p => { const on = active >= p.range[0] && active <= p.range[1]; return <a key={p.to} href={p.to} onClick={() => setOpen(false)} aria-current={on ? 'page' : undefined} className={'flex min-h-12 items-center border-t border-ink/10 text-base font-semibold ' + (on ? 'text-ink' : 'text-ink/70')}>{on && <span className="mr-3 h-5 w-1 bg-ember" aria-hidden="true" />}{p.label}</a>; })}</nav>}
  </header>;
}
export function HomePage() { return <SiteLayout><div className="horizontal-panel intro-panel"><Hero /><LogosStrip /></div><div className="horizontal-panel"><Services /></div><div className="horizontal-panel"><HowItWorks /></div><div className="horizontal-panel"><WhyUs /></div><div className="horizontal-panel"><Testimonials /></div><div className="horizontal-panel"><Team /></div><div className="horizontal-panel"><LeadForm /></div></SiteLayout>; }

/* ---------------- HERO ---------------- */
function Hero() {
  return (
    <section id="topo">
      <div className="site-container grid lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-14 items-center">
        <div>
          <p className="text-sm font-semibold text-ink-soft">
            <MapPin className="inline h-4 w-4 text-ember mr-1.5 -mt-0.5" aria-hidden="true" />
            Fortaleza e região metropolitana · desde 2008
          </p>
          <h1 className="mt-4 text-[2.25rem] sm:text-5xl lg:text-[3.25rem] xl:text-[4rem] leading-[1.03] font-bold text-balance text-ink">
            Empilhadeira parada não carrega nada.{" "}
            <br className="hidden sm:block" />
            <span className="text-ember">A gente resolve.</span>
          </h1>
          <p className="mt-4 sm:mt-6 text-base sm:text-lg text-ink-soft max-w-xl leading-relaxed">
            Peças originais, manutenção preventiva e reparos rápidos para sua frota. Solicite orçamento e fale direto com um técnico em minutos.
          </p>
          <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3">
            <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 bg-ember px-6 font-bold text-ink hover:bg-ink hover:text-white transition-colors">
              <MessageCircle className="h-5 w-5" aria-hidden="true" /> Falar no WhatsApp
            </a>
            <a href="/#contato"
              className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 border-2 border-ink px-6 font-bold text-ink hover:bg-ink hover:text-white transition-colors">
              Solicitar orçamento <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
        <figure>
          <img src={heroImg} alt="Empilhadeira laranja em galpão" className="aspect-[16/9] sm:aspect-[4/3] w-full object-cover [filter:saturate(.88)]" width={1600} height={1200} />
          <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-l-4 border-ember bg-ink px-4 py-3 text-white">
            <span className="font-bold">Resposta em até 1 hora</span>
            <span className="text-sm text-white/75">no horário comercial</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ---------------- BRANDS ---------------- */
function LogosStrip() {
  const brands = ["Toyota", "Hyster", "Yale", "Linde", "Still", "Crown"];
  return (
    <section className="border-t-4 border-ember bg-ink text-white">
      <div className="site-container py-5 flex flex-col sm:flex-row sm:items-center gap-x-10 gap-y-3">
        <span className="text-sm font-semibold text-white/75 shrink-0">Marcas que atendemos</span>
        <ul className="grid grid-cols-3 sm:flex sm:flex-wrap gap-x-8 gap-y-2">
          {brands.map((b) => (
            <li key={b} className="font-display text-xl font-bold uppercase tracking-wide">{b}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- SERVICES ---------------- */
function Services() {
  const items = [
    {
      title: "Peças originais e paralelas",
      desc: "Estoque amplo de filtros, garfos, correntes, bombas hidráulicas e componentes elétricos para todas as marcas.",
      tag: "Pronta entrega",
      tipo: "Venda de peças",
    },
    {
      title: "Manutenção elétrica e a combustão",
      desc: "Manutenção preventiva de empilhadeiras elétricas e a combustão, com checklist completo para evitar paradas e prolongar a vida útil da máquina.",
      tag: "Plano mensal",
      tipo: "Manutenção preventiva",
    },
    {
      title: "Reparos e diagnóstico",
      desc: "Equipe técnica para reparos hidráulicos, motor, transmissão e sistema elétrico — atendimento no local.",
      tag: "Atendimento no local",
      tipo: "Reparo emergencial",
    },
  ];
  return (
    <section id="servicos" className="bg-ink text-white">
      <div className="site-container grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)] gap-8 lg:gap-16 items-start">
        <div>
          <h2 className="text-4xl sm:text-5xl font-bold text-balance">Peça, manutenção, reparo. Tudo com a mesma equipe.</h2>
          <p className="mt-5 text-base sm:text-lg text-white/80 max-w-md leading-relaxed">
            Da peça que falta até o reparo emergencial — sem enrolação, técnicos certificados e orçamento transparente.
          </p>
        </div>
        <ul className="border-t border-white/25">
          {items.map((it) => (
            <li key={it.title} className="grid sm:grid-cols-[minmax(0,1fr)_auto] gap-x-8 gap-y-4 border-b border-white/25 py-6">
              <div>
                <h3 className="text-2xl sm:text-[1.75rem] font-bold leading-tight">{it.title}</h3>
                <p className="mt-2 text-base text-white/80 leading-relaxed max-w-xl">{it.desc}</p>
                <p className="mt-3 text-sm font-bold text-ember">{it.tag}</p>
              </div>
              <a href="/#contato" onClick={() => chooseService(it.tipo)} aria-label={`Solicitar orçamento: ${it.title}`}
                className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 self-center border-2 border-ember px-5 font-bold text-ember hover:bg-ember hover:text-ink transition-colors">
                Solicitar orçamento <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- HOW IT WORKS ---------------- */
function HowItWorks() {
  const steps = [
    { title: "Você solicita", desc: "Preenche o formulário ou chama no WhatsApp com o que precisa." },
    { title: "A gente analisa", desc: "Verificamos peça, modelo, urgência e enviamos a melhor solução." },
    { title: "Entramos em contato", desc: "Orçamento claro, prazo definido e confirmação rápida." },
    { title: "Realizamos o serviço", desc: "Entrega da peça ou atendimento técnico no local combinado." },
  ];
  return (
    <section id="como-funciona" className="bg-ember text-ink">
      <div className="site-container grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)] gap-8 lg:gap-16 items-start">
        <div>
          <h2 className="text-4xl sm:text-5xl font-bold text-balance">Quatro passos. Direto ao ponto.</h2>
          <p className="mt-5 text-base sm:text-lg max-w-md leading-relaxed">Sem cadastros complicados, sem espera. Do primeiro contato à máquina rodando.</p>
          <a href="/#contato" className="mt-7 inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 bg-ink px-6 font-bold text-white hover:bg-white hover:text-ink transition-colors">
            Pedir orçamento <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <ol>
          {steps.map((st, i) => (
            <li key={st.title} className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-5 pb-7 lg:pb-9 last:pb-0">
              {i < steps.length - 1 && <span className="absolute left-5 top-10 bottom-0 w-0.5 -translate-x-1/2 bg-ink/70" aria-hidden="true" />}
              <span className="relative z-10 grid h-10 w-10 place-items-center bg-ink text-lg font-bold text-white" aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className="text-2xl lg:text-[1.9rem] font-bold leading-tight">{st.title}</h3>
                <p className="mt-1.5 text-base lg:text-lg leading-relaxed max-w-lg">{st.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- ABOUT ---------------- */
function WhyUs() {
  const bullets = [
    { title: "Resposta em até 1 hora", desc: "Equipe dedicada no horário comercial e plantão para emergências." },
    { title: "Garantia em todos os serviços", desc: "Peças e mão de obra com garantia formal e nota fiscal." },
    { title: "Atendimento na sua operação", desc: "Vamos até o seu galpão, sem custo de deslocamento na região." },
  ];
  return (
    <section id="diferenciais">
      <div className="site-container grid lg:grid-cols-2 gap-8 lg:gap-14 items-center">
        <img src={maintenanceImg} alt="Técnico fazendo manutenção em empilhadeira" className="w-full max-h-[26rem] lg:max-h-none lg:h-full object-cover border-l-8 border-ember [filter:saturate(.9)]" loading="lazy" width={1200} height={900} />
        <div>
          <h2 className="text-4xl sm:text-5xl font-bold text-ink text-balance">Comecei em 2008 com uma caixa de ferramentas na garupa da moto.</h2>
          <p className="mt-5 text-base sm:text-lg text-ink-soft leading-relaxed">
            Hoje são 18 anos de oficina e a equipe cresceu, mas o jeito de atender continua o mesmo: aparecer rápido e resolver de verdade.
          </p>
          <dl className="mt-7 divide-y divide-ink/20 border-y border-ink/20">
            {bullets.map((b) => (
              <div key={b.title} className="grid sm:grid-cols-[13rem_minmax(0,1fr)] gap-x-6 gap-y-1 py-4">
                <dt className="font-bold text-ink">{b.title}</dt>
                <dd className="text-base text-ink-soft leading-relaxed">{b.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ---------------- TESTIMONIALS ---------------- */
function Testimonials() {
  // TODO: substituir pelos depoimentos reais autorizados pelos clientes (ver formulário-informacoes-cliente.md).
  const items = [
    { name: "Marcos R.", company: "Logística Vega", text: "Chamei às 8h, às 11h o técnico já estava aqui. Empilhadeira voltou no mesmo dia." },
    { name: "Patrícia L.", company: "Indústria Norte", text: "Plano preventivo mudou nossa operação. Zero parada nos últimos 6 meses." },
    { name: "Eduardo S.", company: "Centro de Distribuição", text: "Preço justo, peça original e nota fiscal. Atendimento humano, sem robô." },
  ];
  return (
    <section id="depoimentos" className="bg-ink text-white">
      <div className="site-container">
        <h2 className="text-4xl sm:text-5xl font-bold text-balance max-w-2xl">O que os clientes dizem.</h2>
        <div className="mt-8 lg:mt-12 grid md:grid-cols-3 gap-x-10 gap-y-8">
          {items.map((t) => (
            <figure key={t.name} className="flex flex-col justify-between border-t-2 border-ember pt-5">
              <blockquote className="text-xl lg:text-2xl leading-snug text-white">“{t.text}”</blockquote>
              <figcaption className="mt-6 text-base lg:text-lg">
                <span className="block font-bold">{t.name}</span>
                <span className="block text-white/75">{t.company}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- TEAM ---------------- */
type Member = {
  name: string;
  role: string;
  figure?: string;
  figureLabel?: string;
  quote: string;
  img?: string;
};

function Team() {
  // TODO: substituir pelas fotos reais de cada pessoa (img) e confirmar nomes, cargos e tempo de casa com o cliente.
  const members: Member[] = [
    { name: "Joaquim Andrade", role: "Fundador e mestre de oficina", figure: "32", figureLabel: "anos com empilhadeiras",
      quote: "Máquina parada é prejuízo. A gente trata cada chamado como se fosse o nosso próprio galpão." },
    { name: "Rafael Moura", role: "Coordenador técnico", figure: "12", figureLabel: "anos na equipe",
      quote: "Gosto do problema difícil. O cliente fica tranquilo quando entende o que estamos fazendo na máquina dele." },
    { name: "Carla Nogueira", role: "Atendimento e peças", figure: "7", figureLabel: "anos na empresa",
      quote: "Atendo no WhatsApp como atenderia um vizinho. Resposta rápida, sem enrolação e com a peça certa." },
    { name: "Diego Tavares", role: "Técnico de campo", figure: "9", figureLabel: "anos em manutenção",
      quote: "Saio com a van abastecida de peças. Quando dá pra resolver no mesmo dia, a gente resolve no mesmo dia." },
    { name: "Joaquim", role: "Atendimento e notas fiscais", img: teamJoaquimImg,
      quote: "Cuido do atendimento e da nota fiscal de cada serviço, e ainda acompanho o pessoal nas visitas de manutenção pela região." },
  ];
  return (
    <section id="equipe">
      <div className="site-container grid lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.6fr)] gap-6 lg:gap-14 items-start">
        <div>
          <h2 className="text-4xl sm:text-5xl font-bold text-ink text-balance">A equipe por trás do atendimento.</h2>
          <p className="mt-4 text-base sm:text-lg text-ink-soft leading-relaxed max-w-md">
            Cada chamado tem um nome e um rosto. Estas são as pessoas que vão resolver o seu problema.
          </p>
        </div>
        <ul className="divide-y divide-ink/20 border-y border-ink/20">
          {members.map((m) => (
            <li key={m.name} className="grid grid-cols-[4.5rem_minmax(0,1fr)] md:grid-cols-[5.5rem_minmax(0,0.8fr)_minmax(0,1.3fr)] gap-x-5 gap-y-1 py-4">
              <div className="row-span-2 md:row-span-1">
                {m.img ? (
                  <img src={m.img} alt={`Foto de ${m.name}`} className="h-[4.5rem] w-[4.5rem] object-cover object-[50%_20%]" loading="lazy" width={72} height={72} />
                ) : (
                  <>
                    <span className="block text-4xl font-bold leading-none tabular-nums text-ink">{m.figure}</span>
                    <span className="mt-1 block text-sm leading-tight text-ink-soft">{m.figureLabel}</span>
                  </>
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold leading-tight text-ink">{m.name}</h3>
                <p className="text-sm font-semibold text-ink-soft">{m.role}</p>
              </div>
              <p className="col-start-2 md:col-start-auto text-base leading-relaxed text-ink-soft">“{m.quote}”</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- LEAD FORM ---------------- */
type FormState = { nome: string; telefone: string; localizacao: string; tipoServico: string; descricao: string };
const EMPTY_FORM: FormState = { nome: "", telefone: "", localizacao: "", tipoServico: "", descricao: "" };
const FIELD_IDS: Record<keyof FormState, string> = {
  nome: "lead-nome", telefone: "lead-telefone", localizacao: "lead-localizacao", tipoServico: "lead-tipo-servico", descricao: "lead-descricao",
};

function fieldClass(value: string, error?: string) {
  return "w-full min-h-12 border bg-white px-4 text-base text-ink placeholder:text-ink/50 transition-colors focus:outline-none focus:border-ink focus:ring-2 focus:ring-ember/50 " +
    (error ? "border-destructive ring-2 ring-destructive/20" : value ? "border-ink/60" : "border-ink/30");
}

function LeadForm() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [sent, setSent] = useState<{ protocolo: string; url: string } | null>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("servico");
      if (saved && TIPOS_SERVICO.includes(saved)) setForm((f) => (f.tipoServico ? f : { ...f, tipoServico: saved }));
    } catch { /* sem storage */ }
    const onPick = (event: Event) => {
      const tipo = (event as CustomEvent<string>).detail;
      if (!TIPOS_SERVICO.includes(tipo)) return;
      setForm((f) => ({ ...f, tipoServico: tipo }));
      setErrors((er) => ({ ...er, tipoServico: undefined }));
      setStatus("idle");
      setSent(null);
    };
    window.addEventListener(SERVICO_EVENT, onPick);
    return () => window.removeEventListener(SERVICO_EVENT, onPick);
  }, []);

  function update<K extends keyof FormState>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    const parsed = leadSchema.safeParse({ ...form, email: "" });
    if (!parsed.success) {
      const next: Partial<Record<keyof FormState, string>> = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as keyof FormState;
        if (k in FIELD_IDS && !next[k]) next[k] = issue.message;
      }
      setErrors(next);
      const first = (Object.keys(FIELD_IDS) as (keyof FormState)[]).find((k) => next[k]);
      if (first) document.getElementById(FIELD_IDS[first])?.focus();
      return;
    }
    setStatus("sending");
    const lead = saveLead(parsed.data);
    const protocolo = lead.id.slice(0, 8).toUpperCase();
    const msg = encodeURIComponent(
      `Olá, Manutenção elétrica e a combustão!\n\n` +
      `Enviei uma solicitação pelo site (protocolo ${protocolo}, ${new Date(lead.createdAt).toLocaleString("pt-BR")}).\n\n` +
      `Nome: ${parsed.data.nome}\n` +
      `Telefone: ${parsed.data.telefone}\n` +
      `Localização: ${parsed.data.localizacao}\n` +
      `Serviço: ${parsed.data.tipoServico}\n\n` +
      `Descrição:\n${parsed.data.descricao}\n\n` +
      `Aguardo retorno, obrigado!`
    );
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
    const win = window.open(url, "_blank");
    if (!win || win.closed) {
      toast.error("Não foi possível abrir o WhatsApp automaticamente.", {
        action: { label: "Abrir manualmente", onClick: () => window.open(url, "_blank") },
        duration: 10000,
      });
    }
    setSent({ protocolo, url });
    window.setTimeout(() => {
      setStatus("sent");
      setForm(EMPTY_FORM);
      try { sessionStorage.removeItem("servico"); } catch { /* sem storage */ }
    }, 600);
  }

  const err = (k: keyof FormState) => errors[k];

  return (
    <section id="contato" className="bg-ink text-white">
      <div className="site-container grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-8 lg:gap-14 items-start">
        <div>
          <h2 className="text-4xl sm:text-5xl font-bold text-balance">Fale com a nossa equipe.</h2>
          <p className="mt-4 text-base sm:text-lg text-white/80 leading-relaxed max-w-md">
            Preencha o formulário ou chame direto no WhatsApp. Respondemos em até 1 hora no horário comercial.
          </p>
          <ul className="mt-7 divide-y divide-white/25 border-y border-white/25">
            <li>
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="group flex min-h-16 items-center justify-between gap-4 py-3">
                <span><span className="block text-sm text-white/75">WhatsApp direto</span><span className="block text-xl font-bold">{WHATSAPP_DISPLAY}</span></span>
                <ArrowRight className="h-5 w-5 text-ember transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="tel:+558540028922" className="group flex min-h-16 items-center justify-between gap-4 py-3">
                <span><span className="block text-sm text-white/75">Telefone fixo</span><span className="block text-xl font-bold">(85) 4002-8922</span></span>
                <ArrowRight className="h-5 w-5 text-ember transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </a>
            </li>
            <li className="flex min-h-16 items-center py-3">
              <span><span className="block text-sm text-white/75">Atendimento</span><span className="block text-xl font-bold">Fortaleza e Região Metropolitana</span></span>
            </li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} noValidate aria-busy={status === "sending"} className="border-t-4 border-ember bg-white p-6 sm:p-8 text-ink">
          {status === "sent" && sent ? (
            <div role="status" aria-live="polite">
              <p className="font-display text-3xl font-bold">Solicitação enviada.</p>
              <p className="mt-3 text-base text-ink-soft leading-relaxed">
                Protocolo <strong className="text-ink">{sent.protocolo}</strong>. Abrimos o WhatsApp com os dados já preenchidos — é só enviar a mensagem para falar com um técnico.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <a href={sent.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 bg-ember px-6 font-bold text-ink hover:bg-ink hover:text-white transition-colors">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" /> Abrir o WhatsApp de novo
                </a>
                <button type="button" onClick={() => { setStatus("idle"); setSent(null); }} className="inline-flex min-h-12 items-center justify-center border-2 border-ink px-6 font-bold hover:bg-ink hover:text-white transition-colors">
                  Nova solicitação
                </button>
              </div>
            </div>
          ) : (
            <>
              <h3 className="font-display text-2xl font-bold">Peça seu orçamento</h3>
              <p className="mt-1 text-sm text-ink-soft">Todos os campos são obrigatórios. Leva menos de um minuto.</p>
              <div className="mt-6 grid sm:grid-cols-2 gap-x-4 gap-y-5">
                <Field id={FIELD_IDS.nome} label="Nome" value={form.nome} onChange={(v) => update("nome", v)} placeholder="Seu nome" autoComplete="name" error={err("nome")} />
                <Field id={FIELD_IDS.telefone} label="WhatsApp ou telefone" value={form.telefone} onChange={(v) => update("telefone", v)} placeholder="(85) 99999-9999" type="tel" inputMode="tel" autoComplete="tel" error={err("telefone")} />
                <Field id={FIELD_IDS.localizacao} label="Cidade" value={form.localizacao} onChange={(v) => update("localizacao", v)} placeholder="Ex.: Fortaleza - CE" autoComplete="address-level2" error={err("localizacao")} />
                <div>
                  <label htmlFor={FIELD_IDS.tipoServico} className="mb-1.5 block text-sm font-semibold">Serviço</label>
                  <Select value={form.tipoServico} onValueChange={(v) => update("tipoServico", v)}>
                    <SelectTrigger id={FIELD_IDS.tipoServico} aria-invalid={!!err("tipoServico")} aria-describedby={err("tipoServico") ? "lead-tipo-servico-erro" : undefined}
                      className={fieldClass(form.tipoServico, err("tipoServico")) + " h-auto rounded-none py-3 shadow-none"}>
                      <SelectValue placeholder="Selecione o serviço" />
                    </SelectTrigger>
                    <SelectContent>
                      {TIPOS_SERVICO.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {err("tipoServico") && <p id="lead-tipo-servico-erro" role="alert" className="mt-1.5 text-sm font-medium text-destructive">{err("tipoServico")}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={FIELD_IDS.descricao} className="mb-1.5 block text-sm font-semibold">O que você precisa?</label>
                  <textarea
                    id={FIELD_IDS.descricao}
                    value={form.descricao}
                    onChange={(e) => update("descricao", e.target.value)}
                    rows={4}
                    maxLength={1000}
                    aria-invalid={!!err("descricao")}
                    aria-describedby={err("descricao") ? "lead-descricao-erro" : undefined}
                    placeholder="Ex.: Empilhadeira Toyota 2,5 t parou de funcionar — preciso de diagnóstico e orçamento."
                    className={fieldClass(form.descricao, err("descricao")) + " py-3 resize-none"}
                  />
                  {err("descricao") && <p id="lead-descricao-erro" role="alert" className="mt-1.5 text-sm font-medium text-destructive">{err("descricao")}</p>}
                </div>
              </div>
              <button type="submit" disabled={status === "sending"}
                className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-3 bg-ember px-6 text-lg font-bold text-ink transition-colors hover:bg-ink hover:text-white disabled:cursor-wait disabled:opacity-70">
                {status === "sending"
                  ? <><span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" /> Enviando…</>
                  : <>Enviar pelo WhatsApp <ArrowRight className="h-5 w-5" aria-hidden="true" /></>}
              </button>
              <p className="mt-3 text-sm text-ink-soft">Ao enviar, você concorda em ser contatado por WhatsApp ou telefone.</p>
            </>
          )}
        </form>
      </div>
    </section>
  );
}

function Field({ id, label, value, onChange, placeholder, type = "text", inputMode, autoComplete, error }: {
  id: string; label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]; autoComplete?: string; error?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={255}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-erro` : undefined}
        className={fieldClass(value, error)}
      />
      {error && <p id={`${id}-erro`} role="alert" className="mt-1.5 text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}

/* ---------------- FOOTER ---------------- */
function Footer() {
  const servicos = ["Venda de peças", "Manutenção preventiva", "Reparo emergencial", "Diagnóstico técnico"];
  return (
    <footer className="bg-ink text-white/80">
      <div className="site-container py-8 sm:py-12 grid md:grid-cols-[1.4fr_1fr_1fr] gap-8 sm:gap-10">
        <div>
          <div className="flex items-center gap-3">
            <BrandMark />
            <div className="font-display text-xl font-bold uppercase leading-tight tracking-wide text-white">Manutenção elétrica<br />e a combustão</div>
          </div>
          <p className="mt-5 text-base leading-relaxed max-w-sm">
            Especialistas em manter sua frota em movimento. Atendimento técnico humano, peças confiáveis e prazo cumprido.
          </p>
        </div>
        <div>
          <h4 className="mb-4 font-bold text-white">Serviços</h4>
          <ul className="space-y-1 text-base">
            {servicos.map((t) => (
              <li key={t}><a href="/#contato" onClick={() => chooseService(t)} className="inline-flex min-h-9 items-center hover:text-ember">{t}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-bold text-white">Contato</h4>
          <ul className="space-y-2 text-base">
            <li>{WHATSAPP_DISPLAY}</li>
            <li>contato@joaquimempilhadeiras.com.br</li>
            <li>Fortaleza e Região Metropolitana</li>
            <li>Seg-Sex 08h às 18h · Plantão 24h</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="site-container py-5 text-sm text-white/65">
          <span>© {new Date().getFullYear()} Manutenção elétrica e a combustão. Todos os direitos reservados.</span>
          {/* TODO: inserir CNPJ real assim que o cliente enviar — não publicar com número fictício */}
        </div>
      </div>
    </footer>
  );
}
