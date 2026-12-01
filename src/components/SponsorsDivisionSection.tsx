import React from 'react';
import { Award, Building2, Mail, ArrowRight } from 'lucide-react';

export interface SponsorsDivisionSectionProps {
  onNavigate?: (tab: string) => void;
}

export const SponsorsDivisionSection: React.FC<SponsorsDivisionSectionProps> = ({ onNavigate }) => {
  return (
    <section id="sponsors" className="relative z-20 w-full py-12 sm:py-16 md:py-20 lg:py-24 px-3 sm:px-6 md:px-8 lg:px-12 xl:px-16 bg-[#0e100d] text-white border-t border-white/15 overflow-hidden">
      {/* Background Ambient Lighting */}
      <div 
        className="absolute top-1/4 -left-32 w-72 sm:w-96 h-72 sm:h-96 bg-[#d0fe1d]/5 blur-[120px] rounded-full pointer-events-none"
        aria-hidden="true" 
      />
      <div 
        className="absolute bottom-10 right-0 w-72 sm:w-96 h-72 sm:h-96 bg-[#38bdf8]/5 blur-[120px] rounded-full pointer-events-none"
        aria-hidden="true" 
      />

      <div className="w-full max-w-[1440px] 2xl:max-w-[1600px] mx-auto space-y-8 sm:space-y-10 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5 sm:space-y-3 px-2">
          <div className="inline-flex items-center gap-2 text-xs font-rajdhani font-bold uppercase tracking-[0.22em] text-[#d0fe1d]">
            <Award className="w-3.5 h-3.5" />
            <span>OFFICIAL INDUSTRY ALLIANCES &amp; SPONSORSHIPS</span>
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-orbitron font-black text-white uppercase tracking-wider">
            SPONSORS &amp; <span className="text-[#d0fe1d]">INDUSTRY PARTNERS</span>
          </h2>
        </div>

        {/* Coming Soon Main Hero Block */}
        <div className="relative rounded-2xl bg-[#141612] border border-[#d0fe1d]/30 p-5 sm:p-8 md:p-11 lg:p-14 overflow-hidden shadow-[0_0_50px_rgba(208,254,29,0.08)]">
          {/* Subtle neon corner accents */}
          <div className="absolute top-0 left-0 w-12 sm:w-20 h-[2px] bg-[#d0fe1d]" />
          <div className="absolute top-0 left-0 h-12 sm:h-20 w-[2px] bg-[#d0fe1d]" />
          <div className="absolute bottom-0 right-0 w-12 sm:w-20 h-[2px] bg-[#d0fe1d]" />
          <div className="absolute bottom-0 right-0 h-12 sm:h-20 w-[2px] bg-[#d0fe1d]" />
          <div className="absolute -right-24 -top-24 w-64 sm:w-80 h-64 sm:h-80 rounded-full bg-[#d0fe1d]/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 text-center space-y-5 sm:space-y-6 max-w-4xl mx-auto">
            {/* Prominent Coming Soon Heading */}
            <div className="space-y-6 py-2 sm:py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
                <a
                  href="https://kdaerospacesystems.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block relative p-6 sm:p-8 bg-black/80 rounded-2xl border border-white/20 hover:border-[#d0fe1d] hover:shadow-[0_0_30px_rgba(208,254,29,0.25)] transition-all duration-300"
                  title="Visit KD Aerospace Systems"
                >
                  <div className="absolute top-3 right-3 text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded bg-[#d0fe1d]/10 text-[#d0fe1d] border border-[#d0fe1d]/30">
                    Official Sponsor
                  </div>
                  <div className="flex flex-col items-center justify-center space-y-4">
                    <div className="w-full h-24 sm:h-28 flex items-center justify-center bg-white p-3 rounded-xl shadow-inner overflow-hidden">
                      <img
                        src="/assets/aistudio/NotebookLM_Mind_Map_4b4fb9dd.png"
                        alt="KD Aerospace Systems Logo"
                        className="max-h-full max-w-full object-contain filter drop-shadow group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="space-y-1 text-center">
                      <h4 className="font-orbitron font-bold text-base sm:text-lg text-white group-hover:text-[#d0fe1d] transition-colors">
                        KD Aerospace Systems
                      </h4>
                      <p className="text-xs text-neutral-400 font-rajdhani tracking-wider flex items-center justify-center gap-1">
                        <span>kdaerospacesystems.com</span>
                        <ArrowRight className="w-3 h-3 text-[#d0fe1d] group-hover:translate-x-1 transition-transform" />
                      </p>
                    </div>
                  </div>
                </a>

                <a
                  href="https://vyomtics.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block relative p-6 sm:p-8 bg-black/80 rounded-2xl border border-white/20 hover:border-[#d0fe1d] hover:shadow-[0_0_30px_rgba(208,254,29,0.25)] transition-all duration-300"
                  title="Visit Vyomtics"
                >
                  <div className="absolute top-3 right-3 text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded bg-[#d0fe1d]/10 text-[#d0fe1d] border border-[#d0fe1d]/30">
                    Official Sponsor
                  </div>
                  <div className="flex flex-col items-center justify-center space-y-4">
                    <div className="w-full h-24 sm:h-28 flex items-center justify-center bg-white p-3 rounded-xl shadow-inner overflow-hidden">
                      <img
                        src="/assets/aistudio/WhatsApp_Image_2026-12-01_at_2.17.08_PM_913c2562.jpeg"
                        alt="Vyomtics Logo"
                        className="max-h-full max-w-full object-contain filter drop-shadow group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="space-y-1 text-center">
                      <h4 className="font-orbitron font-bold text-base sm:text-lg text-white group-hover:text-[#d0fe1d] transition-colors">
                        Vyomtics
                      </h4>
                      <p className="text-xs text-neutral-400 font-rajdhani tracking-wider flex items-center justify-center gap-1">
                        <span>vyomtics.com</span>
                        <ArrowRight className="w-3 h-3 text-[#d0fe1d] group-hover:translate-x-1 transition-transform" />
                      </p>
                    </div>
                  </div>
                </a>
              </div>
            </div>

            {/* Sponsorship Inquiries & Partnership Deck CTA */}
            <div className="pt-6 sm:pt-8 border-t border-white/10 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 sm:gap-5 bg-white/[0.02] p-4 sm:p-6 rounded-xl border border-white/5">
              <div className="text-left space-y-1">
                <div className="flex items-center gap-2 text-white font-orbitron font-bold text-xs sm:text-sm uppercase">
                  <Building2 className="w-4 h-4 text-[#d0fe1d] shrink-0" />
                  <span>Interested in Sponsoring GDSL 2026?</span>
                </div>
                <p className="text-xs text-neutral-400 font-rajdhani font-medium">
                  Connect with the GCDIS Organizing Committee to explore brand placement, exhibit stalls, and pilot prize sponsorships.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('contact')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#d0fe1d] text-black font-orbitron font-black text-xs uppercase tracking-wider hover:bg-[#b8e214] hover:shadow-[0_0_20px_rgba(208,254,29,0.4)] transition-all cursor-pointer"
                >
                  <span>Become a Sponsor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href="mailto:gdsl@galgotiasuniversity.edu.in?subject=GDSL%202026%20Sponsorship%20Inquiry"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 text-neutral-300 border border-white/15 hover:border-white/40 hover:text-white font-rajdhani font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#d0fe1d] shrink-0" />
                  <span>gdsl@galgotiasuniversity.edu.in</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SponsorsDivisionSection;
