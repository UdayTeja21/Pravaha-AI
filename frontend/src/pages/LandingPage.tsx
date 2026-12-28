import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, FileText, Mic, ShieldCheck, Sparkles } from 'lucide-react';
import { PravahaLogo } from '@/components/layout/PravahaLogo';
import { HeroFlowVisual } from '@/components/dashboard/HeroFlowVisual';

const steps = [
  {
    num: '01',
    title: 'Bring information',
    desc: 'Upload a school circular PDF, bill image, or record a Telugu voice note alongside a quick instruction.',
    icon: FileText,
  },
  {
    num: '02',
    title: 'PRAVAHA understands',
    desc: 'Saaras v4 transcribes Telugu speech, Document AI parses pages, and Sarvam-105B extracts verified tasks.',
    icon: Sparkles,
  },
  {
    num: '03',
    title: 'You take action',
    desc: 'Inspect exact page/transcript evidence, approve actions explicitly, and listen to a Telugu spoken summary.',
    icon: CheckCircle2,
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#24251F]">
      {/* Top Navbar */}
      <header className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <PravahaLogo className="w-8 h-7" />
          <span className="font-editorial text-xl tracking-tight">PRAVAHA AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/app"
            className="px-4 py-2 rounded-xl text-sm font-medium text-[#24251F]/80 hover:text-[#24251F] transition-colors"
          >
            Open Dashboard
          </Link>
          <Link
            to="/app/workspace"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#35422B] text-[#FFFEFA] text-sm font-medium hover:bg-[#59684B] transition-colors"
          >
            Start with PRAVAHA
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 pt-8 pb-16 grid lg:grid-cols-12 gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFEFA] border border-[#E5E1D7] text-xs font-medium text-[#59684B]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C97854]" />
            Telugu-first • Evidence-grounded • Powered by Sarvam AI
          </span>

          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] tracking-tight text-[#24251F]">
            Your information has a <span className="italic text-[#C97854]">next step.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#24251F]/75 leading-relaxed max-w-xl">
            Documents, voice notes and everyday instructions—understood and turned into actions with exact page and transcript evidence.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#35422B] text-[#FFFEFA] text-sm font-semibold hover:bg-[#59684B] transition-all shadow-sm hover:-translate-y-0.5"
            >
              Start with PRAVAHA
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FFFEFA] border border-[#E5E1D7] text-[#24251F] text-sm font-semibold hover:border-[#A9B49B] transition-colors"
            >
              See how it works
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <HeroFlowVisual />
        </motion.div>
      </section>

      {/* Three-step explanation */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-6 py-12 border-t border-[#E5E1D7]">
        <div className="mb-8">
          <p className="font-mono-meta text-xs uppercase tracking-widest text-[#59684B]">How PRAVAHA works</p>
          <h2 className="font-editorial text-3xl mt-1">Bring information → PRAVAHA understands → You take action</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="paper-card paper-card-hover rounded-2xl p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#F7F5EF] border border-[#E5E1D7] flex items-center justify-center text-[#59684B]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono-meta text-xs text-[#C97854] font-medium">{step.num}</span>
                </div>
                <h3 className="font-editorial text-xl mb-2">{step.title}</h3>
                <p className="text-sm text-[#24251F]/70 leading-relaxed">{step.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Telugu Demo Callout */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="rounded-2xl bg-[#35422B] text-[#FFFEFA] p-7 sm:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono-meta text-[#A9B49B]">
              <Mic className="w-3.5 h-3.5 text-[#C97854]" />
              PRIMARY DEMO LANGUAGE: TELUGU (te-IN)
            </div>
            <h3 className="font-editorial text-2xl sm:text-3xl">
              No invented deadlines. Every task backed by exact source evidence.
            </h3>
            <p className="text-sm text-[#FFFEFA]/80">
              Try the interactive school circular &amp; Telugu voice note demo inside the workspace.
            </p>
          </div>
          <Link
            to="/app"
            className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFFEFA] text-[#24251F] text-sm font-semibold hover:bg-[#F7F5EF] transition-colors"
          >
            Launch Demo Dashboard
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
