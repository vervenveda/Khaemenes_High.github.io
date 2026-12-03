# HS-DL02A — Visual regression repair

2026-12-03. PR #452 verified merged. Owner screenshots showed dark Science extension labels and Social Studies footer above the viewport bottom.

Science: existing cream card link sets inherited -webkit-text-fill-color to dark with !important; explicitly set both color and text fill to cream on extension action labels, including interactive states. Social Studies: legacy footer top margin was !important and defeated auto margin; moved footer outside main, explicitly sized body to viewport minimum and made main flex-grow. Footer remains in normal flow, 14px cream on charcoal. Only two department pages changed; exact href sequence and script elements preserved on both. Browser verification pending; no academic or shared runtime changes.
