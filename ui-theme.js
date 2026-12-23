/* Unified Windillion UI theme: 0px crisp corners + frosted misty-blue ("Milchglas Dunkel") palette. */
(()=>{
const CSS=`
:root{
 --radius:0px!important;
 --ui-radius:0px;
 --ui-blur:10px;
 --ui-bg:rgba(28,46,62,0.74);
 --ui-bg-solid:rgba(30,49,66,0.94);
 --ui-surface:rgba(44,69,90,0.74);
 --ui-surface-hover:rgba(62,93,118,0.86);
 --ui-field:rgba(18,32,45,0.72);
 --ui-border:rgba(186,214,232,0.28);
 --ui-border-strong:rgba(202,226,240,0.44);
 --ui-accent:#b8d6e6;
 --ui-accent-bright:#dceef8;
 --ui-hover-border:#dceef8;
 --ui-hover-glow:inset 0 0 0 1px rgba(220,238,248,0.30);
 --ui-cta:#b8d6e6;
 --ui-cta-bright:#dceef8;
 --ui-cta-ink:#f6fbfe;
 --ui-accent-bg:rgba(56,92,118,0.80);
 --ui-accent-bg-hover:rgba(72,114,144,0.92);
 --ui-accent-soft:rgba(210,232,245,0.24);
 --ui-ink:#eef5fa;
 --ui-ink-strong:#f8fcff;
 --ui-muted:#bdd2e0;
 --ui-title-shadow:2px 2px rgba(13,26,38,0.85),-1px -1px rgba(196,224,240,0.55);
 --ui-danger:#f08492;
 --ui-shadow:0 16px 42px rgba(6,16,26,0.46);
 --bg:#0d1a26;
 --panel:#1c2e3e;
 --line:rgba(186,214,232,0.28);
 --ink:#eef5fa;
 --muted:#bdd2e0;
 --mint:#b8d6e6;
 --coral:#f08492;
}

/* Global 0px corners everywhere except circular instrument gauges */
.panel,.key-box,.rules,.topic-picker,.topic-option,.feedback,.rarity,.timebar,.timebar i,
.segments .segment,.round-panel,.lan-panel,.question-card,.lan-list li,.summary li,
#intro,#lobby,#loading,#generating,#error-screen,#handoff,#finish,#depth-hud,#live01,#round-results,
#env-panel,#lang-panel,#exit-panel,#history-panel,#flight-profile,#w20Dialog,#w20Trash,#net,#ai-progress,
.v17-select-options,.v17-select-options .v17-option,
button,.primary,.secondary,.text-button,.menu-mode,a.menu-mode,#menu-back,#solo-menu-back,#start,#solo-start,
#submit,#next,#replay,#skip,#retry196,input,select,textarea,
#w20Dialog input,#w20Dialog select,#w20Dialog button,
#game #vote button,#game #vote select,
#v17-settings button,#env-panel button,#lang-panel button,#exit-panel button,#history-panel button,
#room-list>div,.ai-diagnostics,.ai-diagnostics button{
 border-radius:0!important;
}
#game #timer,#game #timer:before,#game #timer:after,
.ppi-loading,.ppi-loading::before,.ppi-loading::after,
.mini-spinner,.signal{
 border-radius:50%!important;
}

/* Unified hover & keyboard focus discipline: never show mismatched outlines on mouse hover */
button:hover:not(:focus-visible),a:hover:not(:focus-visible),input:hover:not(:disabled):not(:focus-visible),select:hover:not(:disabled):not(:focus-visible),summary:hover:not(:focus-visible){
 outline:none!important;
}
button:focus-visible,input:focus-visible,select:focus-visible,a:focus-visible,summary:focus-visible,[tabindex]:focus-visible{
 outline:2px solid var(--ui-hover-border)!important;
 outline-offset:2px!important;
}

/* Panels & cards */
body[data-screen=intro] .shell>section#intro:not([hidden]),
body:not([data-screen]) .shell>section#intro:not([hidden]),
body:not([data-screen=game]) #intro,
body:not([data-screen=game]) #lobby,
body:not([data-screen=game]) #loading,
body:not([data-screen=game]) #generating,
body:not([data-screen=game]) #error-screen,
body:not([data-screen=game]) #handoff,
body:not([data-screen=game]) #finish,
#game .round-panel,#game .lan-panel,#game .question-card{
 background:var(--ui-bg)!important;
 backdrop-filter:blur(var(--ui-blur))!important;
 -webkit-backdrop-filter:blur(var(--ui-blur))!important;
 border:1px solid var(--ui-border-strong)!important;
 border-top:2px solid var(--ui-accent)!important;
 color:var(--ui-ink)!important;
 box-shadow:var(--ui-shadow),inset 0 1px 0 var(--ui-accent-soft)!important;
}

#intro h1,#intro-title,#lobby h1,#finish h1,#handoff h1{
 color:var(--ui-ink-strong)!important;
 text-shadow:var(--ui-title-shadow)!important;
}
#intro .intro-brand>p,#intro #solo-menu .solo-subtitle,.muted,.lan-hint,#intro .menu-version,.footnote,footer{
 color:var(--ui-muted)!important;
}
.eyebrow,.brand-name span{color:var(--ui-accent)!important}
.brand:before{display:none!important}
.brand svg.brand-vario{display:block!important;width:30px!important;height:30px!important;flex:none;image-rendering:pixelated;filter:drop-shadow(0 2px 6px rgba(6,16,26,0.45))}

/* Main menu mode tiles */
#intro .menu-mode{
 border:1px solid var(--ui-border-strong)!important;
 border-top:2px solid var(--ui-accent)!important;
 background:var(--ui-surface)!important;
 color:var(--ui-ink)!important;
 box-shadow:none!important;
 transition:background .14s ease,border-color .14s ease,box-shadow .14s ease,transform .14s ease!important;
}
#intro .menu-mode:after{display:none!important}
#intro .menu-mode:hover,#intro .menu-mode:focus-visible{
 background:var(--ui-surface-hover)!important;
 border-color:var(--ui-hover-border)!important;
 border-top-color:var(--ui-hover-border)!important;
 box-shadow:var(--ui-hover-glow)!important;
 color:var(--ui-ink-strong)!important;
 transform:translateY(-1px);
}
#intro .menu-mode strong{color:var(--ui-ink-strong)!important}
#intro .menu-mode small{color:var(--ui-muted)!important}

/* Internal dividers */
#intro .key-box,#intro #solo-menu:not([hidden]),#intro .mp-code034,#intro #room-directory,.topic-picker,.ai-diagnostics{
 border-color:var(--ui-border)!important;
}
.ai-diagnostics{
 background:var(--ui-field)!important;
 color:var(--ui-muted)!important;
}
.ai-diagnostics summary{
 color:var(--ui-ink)!important;
}
#intro #online-menu{
 background:transparent!important;
 border:0!important;
 border-top:1px solid var(--ui-border)!important;
 box-shadow:none!important;
}

/* Labels & form fields */
#intro label,#intro .setup-grid>label:not([hidden]),#intro #solo-menu .setup-grid>label,#lobby label,#game label{
 color:var(--ui-muted)!important;
}
input[type=text],input[type=search],input[type=number],input:not([type]),select,
#intro #room-visibility,#lobby #biome-mode,#lobby #rounds,#game #answer,
button.v17-select,#intro .setup-grid button.v17-select,#intro #solo-menu .setup-grid button.v17-select{
 background:var(--ui-field)!important;
 border:1px solid var(--ui-border)!important;
 color:var(--ui-ink)!important;
 box-shadow:none!important;
}
input::placeholder{color:var(--ui-muted)!important;opacity:.75}
input:hover:not(:disabled),input:focus:not(:disabled),button.v17-select:hover:not(:disabled),
#intro .setup-grid button.v17-select:hover:not(:disabled),
#intro #solo-menu .setup-grid button.v17-select:hover:not(:disabled){
 border-color:var(--ui-hover-border)!important;
 background:var(--ui-surface)!important;
 box-shadow:var(--ui-hover-glow)!important;
}
button.v17-select:disabled,#intro .setup-grid button.v17-select:disabled,#intro #solo-menu .setup-grid button.v17-select:disabled{
 opacity:.45!important;
 background:var(--ui-field)!important;
 border-color:var(--ui-border)!important;
}
.v17-select-options{
 background:var(--ui-bg-solid)!important;
 backdrop-filter:blur(var(--ui-blur))!important;
 -webkit-backdrop-filter:blur(var(--ui-blur))!important;
 border:1px solid var(--ui-accent)!important;
 box-shadow:0 12px 28px rgba(6,16,26,0.55)!important;
}
.v17-select-options .v17-option{color:var(--ui-ink)!important}
.v17-select-options .v17-option[aria-selected=true]{
 background:var(--ui-accent-bg)!important;
 color:var(--ui-cta-ink)!important;
}
.v17-select-options .v17-option:hover,.v17-select-options .v17-option:focus{
 background:var(--ui-surface-hover)!important;
 color:var(--ui-ink-strong)!important;
 outline:none!important;
 box-shadow:inset 0 0 0 1px var(--ui-hover-border)!important;
}

/* Primary & secondary buttons */
body:not([data-screen=game]) .primary,#intro #start,#intro #solo-start,#lobby #start,#game #next,#finish #replay,#game #submit{
 background:var(--ui-accent-bg)!important;
 border:1px solid var(--ui-cta)!important;
 color:var(--ui-cta-ink)!important;
 box-shadow:inset 0 0 0 1px var(--ui-accent-soft),0 4px 14px rgba(6,16,26,0.35)!important;
 transition:background .14s ease,border-color .14s ease,box-shadow .14s ease,transform .14s ease!important;
}
body:not([data-screen=game]) .primary:hover:not(:disabled),#intro #start:hover:not(:disabled),#intro #solo-start:hover:not(:disabled),#lobby #start:hover:not(:disabled),#game #next:hover:not(:disabled),#finish #replay:hover:not(:disabled),#game #submit:hover:not(:disabled){
 background:var(--ui-accent-bg-hover)!important;
 border-color:var(--ui-hover-border)!important;
 box-shadow:var(--ui-hover-glow),0 4px 14px rgba(6,16,26,0.40)!important;
 color:var(--ui-cta-ink)!important;
}
body:not([data-screen=game]) .secondary,#intro #menu-back,#intro #solo-menu-back,#lobby #lobby-copy,#room-refresh,#retry196,.ai-diagnostics button{
 background:var(--ui-surface)!important;
 border:1px solid var(--ui-border-strong)!important;
 color:var(--ui-ink)!important;
 box-shadow:none!important;
 transition:background .14s ease,border-color .14s ease,box-shadow .14s ease,color .14s ease!important;
}
body:not([data-screen=game]) .secondary:hover:not(:disabled),#intro #menu-back:hover,#intro #solo-menu-back:hover,#lobby #lobby-copy:hover,#room-refresh:hover,#retry196:hover,.ai-diagnostics button:hover{
 background:var(--ui-surface-hover)!important;
 border-color:var(--ui-hover-border)!important;
 box-shadow:var(--ui-hover-glow)!important;
 color:var(--ui-ink-strong)!important;
}

/* Game HUD, lists, feedback & voting */
.lan-list li,.summary li,#room-list>div,.topic-option{
 background:var(--ui-field)!important;
 border-color:var(--ui-border)!important;
 color:var(--ui-ink)!important;
}
#game .timebar{background:var(--ui-field)!important;border:1px solid var(--ui-border)!important}
#game .timebar i{background:var(--ui-accent)!important}
#game .segments .segment{background:var(--ui-field)!important;border-color:var(--ui-border)!important}
#game .segments .segment.current{background:var(--ui-surface-hover)!important;border-color:var(--ui-accent)!important}
#game .text-button{color:var(--ui-muted)!important}
#game .text-button:hover{color:var(--ui-ink-strong)!important}
#game #vote button,#game #vote select{
 background:var(--ui-surface)!important;
 border:1px solid var(--ui-border-strong)!important;
 color:var(--ui-ink)!important;
 box-shadow:none!important;
}
#game #vote button:hover,#game #vote button[aria-pressed=true]{
 background:var(--ui-accent-bg-hover)!important;
 border-color:var(--ui-hover-border)!important;
 box-shadow:var(--ui-hover-glow)!important;
 color:var(--ui-cta-ink)!important;
}
#game #timer{
 background:var(--ui-bg-solid)!important;
 border-color:var(--ui-border-strong)!important;
 box-shadow:0 0 0 2px var(--ui-field)!important;
 color:var(--ui-accent-bright)!important;
}
#game #timer .track{stroke:var(--ui-border)!important}
#game #timer .arc{stroke:var(--ui-accent)!important}
.ppi-loading{
 background:var(--ui-field)!important;
 border:2px solid var(--ui-border-strong)!important;
 box-shadow:0 0 0 2px rgba(18,32,45,0.55),0 0 18px rgba(184,214,230,0.14)!important;
}
.ppi-loading::before{
 background:conic-gradient(from 0deg,transparent 0deg 278deg,rgba(184,214,230,0.10) 295deg,rgba(202,226,240,0.48) 359deg,rgba(220,238,248,0.85) 360deg)!important;
}
.ppi-loading::after{
 background:repeating-radial-gradient(circle at center,transparent 0 15px,rgba(186,214,232,0.26) 15px 16px),linear-gradient(90deg,transparent 49.5%,rgba(186,214,232,0.26) 49.5% 50.5%,transparent 50.5%),linear-gradient(0deg,transparent 49.5%,rgba(186,214,232,0.26) 49.5% 50.5%,transparent 50.5%)!important;
}

/* Top-right settings bar, environment & history popovers, flight profile, HUD */
#v17-settings{color:var(--ui-ink)!important}
#v17-settings button,#history-panel button,#env-panel button,#lang-panel button,#exit-panel button{
 background:var(--ui-bg)!important;
 backdrop-filter:blur(var(--ui-blur))!important;
 -webkit-backdrop-filter:blur(var(--ui-blur))!important;
 color:var(--ui-ink)!important;
 border:1px solid var(--ui-border-strong)!important;
 box-shadow:none!important;
 transition:background .14s ease,border-color .14s ease,box-shadow .14s ease,color .14s ease!important;
}
#v17-settings button:hover,#history-panel button:hover,#env-panel button:hover,#lang-panel button:hover,#exit-panel button:hover{
 background:var(--ui-surface-hover)!important;
 border-color:var(--ui-hover-border)!important;
 box-shadow:var(--ui-hover-glow)!important;
 color:var(--ui-ink-strong)!important;
}
#v17-settings button[aria-expanded=true]{
 background:var(--ui-accent-bg)!important;
 border-color:var(--ui-accent)!important;
 color:var(--ui-cta-ink)!important;
}
#env-panel,#lang-panel,#exit-panel,#history-panel{
 background:var(--ui-bg-solid)!important;
 backdrop-filter:blur(var(--ui-blur))!important;
 -webkit-backdrop-filter:blur(var(--ui-blur))!important;
 color:var(--ui-ink)!important;
 border:1px solid var(--ui-border-strong)!important;
 border-top:2px solid var(--ui-accent)!important;
 box-shadow:var(--ui-shadow)!important;
}
#lang-panel .lang-head{color:var(--ui-muted)!important;border-bottom-color:var(--ui-border)!important}
#lang-panel .lang-opt{background:var(--ui-field)!important;border-color:var(--ui-border)!important}
#lang-panel .lang-opt:hover{background:var(--ui-surface-hover)!important;border-color:var(--ui-hover-border)!important;box-shadow:var(--ui-hover-glow)!important}
#lang-panel .lang-check{color:var(--ui-accent-bright)!important}
#env-panel small,#lang-panel small,#history-panel small,#exit-panel small{color:var(--ui-muted)!important}
#env-panel .env-seg button{
 background:transparent!important;
 border:1px solid transparent!important;
 color:var(--ui-muted)!important;
}
#env-panel .env-seg button:hover:not(.selected):not(:disabled){
 background:rgba(44,69,90,0.45)!important;
 border-color:var(--ui-hover-border)!important;
 box-shadow:var(--ui-hover-glow)!important;
 color:var(--ui-ink)!important;
}
#env-panel .env-time-scale button{
 background:transparent!important;
 border:0!important;
 box-shadow:none!important;
 color:var(--ui-muted)!important;
 backdrop-filter:none!important;
 -webkit-backdrop-filter:none!important;
}
#env-panel .env-time-scale button:hover:not(:disabled){
 background:transparent!important;
 border-color:transparent!important;
 box-shadow:none!important;
 color:var(--ui-ink-strong)!important;
}
#env-panel .weather-grid button{
 background:var(--ui-field)!important;
 border-color:var(--ui-border)!important;
}
#env-panel .weather-grid button:hover:not(:disabled){
 background:var(--ui-surface-hover)!important;
 border-color:var(--ui-hover-border)!important;
 box-shadow:var(--ui-hover-glow)!important;
}
#env-panel button.selected,#lang-panel button.selected{
 background:var(--ui-accent-bg-hover)!important;
 border-color:var(--ui-accent)!important;
 color:var(--ui-cta-ink)!important;
}
#env-minute{
 background:linear-gradient(90deg,rgba(14,28,42,0.95) 0%,rgba(62,98,126,0.9) 25%,rgba(164,204,228,0.92) 50%,rgba(62,98,126,0.9) 75%,rgba(14,28,42,0.95) 100%)!important;
}
#env-panel .env-range{background:var(--ui-border)!important}
#env-minute::-webkit-slider-thumb,#env-panel .env-range::-webkit-slider-thumb{background:var(--ui-accent-bright)!important;border:1px solid var(--ui-bg-solid)!important;border-radius:0!important}
#env-minute::-moz-range-thumb,#env-panel .env-range::-moz-range-thumb{background:var(--ui-accent-bright)!important;border:1px solid var(--ui-bg-solid)!important;border-radius:0!important}
#exit-toggle{color:var(--ui-danger)!important}
#exit-panel .exit-head{color:var(--ui-ink-strong)!important}
#exit-panel #exit-no{
 background:var(--ui-field)!important;
 border-color:var(--ui-border)!important;
 color:var(--ui-ink)!important;
}
#exit-panel #exit-no:hover{
 background:var(--ui-surface-hover)!important;
 border-color:var(--ui-hover-border)!important;
 box-shadow:var(--ui-hover-glow)!important;
 color:var(--ui-ink-strong)!important;
}
#exit-panel #exit-yes{
 background:rgba(128,38,54,0.56)!important;
 border-color:rgba(240,132,146,0.62)!important;
 color:#ffeef0!important;
}
#exit-panel #exit-yes:hover{
 background:rgba(164,48,68,0.78)!important;
 border-color:var(--ui-danger)!important;
 box-shadow:inset 0 0 0 1px rgba(240,132,146,0.34)!important;
 color:#ffffff!important;
}
#depth-hud,#live01,#round-results,#flight-profile,#net,#ai-progress{
 background:var(--ui-bg)!important;
 backdrop-filter:blur(var(--ui-blur))!important;
 -webkit-backdrop-filter:blur(var(--ui-blur))!important;
 border:1px solid var(--ui-border-strong)!important;
 color:var(--ui-ink)!important;
}
#lobby #lobby-code-value,.live01-row.lead{color:var(--ui-accent-bright)!important}
.live01-row.self{background:var(--ui-accent-bg)!important;color:var(--ui-cta-ink)!important}

/* Account dialog & admin controls */
#w20Dialog{
 background:var(--ui-bg-solid)!important;
 backdrop-filter:blur(12px)!important;
 -webkit-backdrop-filter:blur(12px)!important;
 color:var(--ui-ink)!important;
 border:1px solid var(--ui-border-strong)!important;
 border-top:2px solid var(--ui-accent)!important;
 box-shadow:var(--ui-shadow),inset 0 1px 0 var(--ui-accent-soft)!important;
 font-family:var(--pixel,KrillionPixel,monospace)!important;
}
#w20Dialog input,#w20Dialog select{
 background:var(--ui-field)!important;
 color:var(--ui-ink)!important;
 border:1px solid var(--ui-border)!important;
}
#w20Dialog input:hover:not(:disabled),#w20Dialog input:focus:not(:disabled),
#w20Dialog select:hover:not(:disabled),#w20Dialog select:focus:not(:disabled){
 border-color:var(--ui-hover-border)!important;
 box-shadow:var(--ui-hover-glow)!important;
 background:var(--ui-surface)!important;
}
#w20Dialog .w20-icon-btn,#w20Dialog .w20-secondary,#w20Dialog .w20-tile{
 background:var(--ui-surface)!important;
 color:var(--ui-ink)!important;
 border:1px solid var(--ui-border-strong)!important;
}
#w20Dialog .w20-icon-btn:hover,#w20Dialog .w20-secondary:hover,#w20Dialog .w20-tile:hover{
 background:var(--ui-surface-hover)!important;
 border-color:var(--ui-hover-border)!important;
 box-shadow:var(--ui-hover-glow)!important;
 color:var(--ui-ink-strong)!important;
}
#w20Dialog .w20-primary{
 background:var(--ui-accent-bg)!important;
 border:1px solid var(--ui-cta)!important;
 color:var(--ui-cta-ink)!important;
 box-shadow:inset 0 0 0 1px var(--ui-accent-soft),0 4px 14px rgba(6,16,26,0.3)!important;
}
#w20Dialog .w20-primary:hover:not(:disabled){
 background:var(--ui-accent-bg-hover)!important;
 border-color:var(--ui-hover-border)!important;
 box-shadow:var(--ui-hover-glow),0 4px 14px rgba(6,16,26,0.35)!important;
 color:var(--ui-cta-ink)!important;
}
#w20Dialog .w20-tab{
 background:transparent!important;
 border:1px solid transparent!important;
 color:var(--ui-muted)!important;
}
#w20Dialog .w20-tab:hover:not(.active){
 background:rgba(44,69,90,0.45)!important;
 border-color:var(--ui-hover-border)!important;
 box-shadow:var(--ui-hover-glow)!important;
 color:var(--ui-ink)!important;
}
#w20Dialog .w20-tab.active{
 background:var(--ui-accent-bg)!important;
 border-color:var(--ui-accent)!important;
 color:var(--ui-cta-ink)!important;
}
#w20Dialog .w20-danger{
 background:rgba(104,42,54,0.52)!important;
 border:1px solid rgba(240,132,146,0.5)!important;
 color:#ffd6dc!important;
}
#w20Dialog .w20-danger:hover:not(:disabled){
 background:rgba(128,48,62,0.78)!important;
 border-color:var(--ui-danger)!important;
 box-shadow:inset 0 0 0 1px rgba(240,132,146,0.34)!important;
 color:#fff!important;
}
#w20Dialog td,#w20Dialog th{border-bottom-color:var(--ui-border)!important}
#w20Dialog a:not(.w20-tile){color:var(--ui-accent-bright)!important}
#w20Trash{background:rgba(104,42,54,0.88)!important;border-color:var(--ui-danger)!important;color:var(--ui-ink-strong)!important}

@media(prefers-reduced-motion:reduce){
 #intro .menu-mode{transition:none!important;transform:none!important}
}
`;

function injectStyle(){
 let st=document.getElementById('windillion-theme-css');
 if(!st){st=document.createElement('style');st.id='windillion-theme-css';st.textContent=CSS;}
 document.head.appendChild(st);
}
injectStyle();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(injectStyle,0));
else setTimeout(injectStyle,0);
})();
