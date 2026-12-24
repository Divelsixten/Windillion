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
.segments .segment,.round-panel,.lan-panel,.question-card,#result,#game #result,.lan-list li,.summary li,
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
#ai-progress{display:none!important}
html[lang^="de"] body[data-screen=game] #depth-hud:before{content:'HÖHE'!important}
html[lang^="en"] body[data-screen=game] #depth-hud:before{content:'ALTITUDE'!important}
body[data-screen=game] #depth-hud,#game .hud-score{
 background:var(--ui-bg)!important;
 backdrop-filter:blur(var(--ui-blur))!important;
 -webkit-backdrop-filter:blur(var(--ui-blur))!important;
 border:1px solid var(--ui-border-strong)!important;
 border-top:2px solid var(--ui-accent)!important;
 box-shadow:0 8px 24px rgba(6,16,26,0.34),inset 0 1px 0 var(--ui-accent-soft)!important;
 padding:9px 12px!important;
}
body[data-screen=game] #depth-hud:before,#game .hud-score .eyebrow{
 color:var(--ui-muted)!important;
 font-size:10px!important;
 letter-spacing:.16em!important;
}
body[data-screen=game] #depth-hud strong{
 color:var(--ui-accent-bright)!important;
 text-shadow:0 1px 6px rgba(6,16,26,0.45)!important;
}
#game #total{
 color:var(--ui-accent-bright);
 text-shadow:0 1px 6px rgba(6,16,26,0.45)!important;
}
#game .timebar{background:rgba(16,30,43,0.78)!important;border:1px solid var(--ui-border)!important}
#game .timebar i{background:var(--ui-accent-bright)!important}
#game .segments .segment{
 width:14px!important;
 height:14px!important;
 border-radius:0!important;
 background:rgba(18,32,45,0.72)!important;
 border:1px solid var(--ui-border-strong)!important;
 box-shadow:0 2px 6px rgba(6,16,26,0.22)!important;
 display:flex!important;
 align-items:center!important;
 justify-content:center!important;
 font-family:var(--pixel,monospace)!important;
}
#game .segments .segment.current{
 background:var(--ui-accent-bright)!important;
 border-color:#f4fbff!important;
 box-shadow:0 0 8px rgba(220,238,248,0.45)!important;
}
#game .segments .segment.done{
 background:var(--answer-tone,var(--ui-accent-bright))!important;
 border-color:var(--answer-tone,var(--ui-accent-bright))!important;
 box-shadow:0 0 6px color-mix(in srgb,var(--answer-tone,var(--ui-accent-bright)) 40%,transparent)!important;
}
#game .segments .segment.fail{
 background:rgba(46,12,20,0.88)!important;
 border-color:#ff4766!important;
 box-shadow:0 0 6px rgba(255,71,102,0.45)!important;
 position:relative!important;
}
#game .segments .segment.fail::after{
 content:'✕'!important;
 font-size:10px!important;
 line-height:1!important;
 font-weight:900!important;
 color:#ff4766!important;
 text-shadow:0 0 3px rgba(255,71,102,0.8)!important;
 display:block!important;
 text-align:center!important;
}
#game #round-label,#game #active-name{
 color:#eef6fb!important;
 text-shadow:0 1px 4px rgba(8,20,32,0.85),0 0 10px rgba(8,20,32,0.42)!important;
}
#game .question-card,#game #result{
 top:50%!important;
 left:50%!important;
 transform:translate(-50%,-50%)!important;
 border-radius:0!important;
 background:rgba(24,42,58,0.88)!important;
 backdrop-filter:blur(12px)!important;
 -webkit-backdrop-filter:blur(12px)!important;
 border:1px solid var(--ui-border-strong)!important;
 border-top:2px solid var(--ui-accent)!important;
 box-shadow:var(--ui-shadow),inset 0 1px 0 var(--ui-accent-soft)!important;
 color:var(--ui-ink)!important;
}
#game .question-card{
 width:min(var(--lagoon-width,620px),calc(100vw - 144px))!important;
 max-height:min(var(--lagoon-height,36vh),calc(100dvh - 240px))!important;
 padding:15px 22px 16px!important;
}
#game .question-card .eyebrow{
 display:block!important;
 color:var(--ui-accent)!important;
 border-bottom:1px solid rgba(186,214,232,0.22)!important;
 padding-bottom:7px!important;
 margin:0 0 10px!important;
 font-size:11px!important;
 letter-spacing:.14em!important;
}
#game .question-card .category{
 color:var(--ui-ink-strong)!important;
 text-shadow:0 1px 4px rgba(6,16,26,0.55)!important;
 line-height:1.24!important;
}
#game .question-card .muted{
 color:var(--ui-muted)!important;
 font-size:12px!important;
 margin:10px 0 0!important;
 opacity:.88!important;
}
#game #result{
 width:min(460px,calc(100vw - 130px))!important;
 max-height:calc(100dvh - 230px))!important;
 padding:16px 24px 18px!important;
 gap:8px!important;
 border-radius:0!important;
 background:rgba(24,42,58,0.88)!important;
 border-top:2px solid var(--rarity,var(--ui-accent))!important;
 box-shadow:var(--ui-shadow),inset 0 1px 0 rgba(220,238,248,0.18),0 0 24px color-mix(in srgb,var(--rarity,var(--ui-accent)) 16%,transparent)!important;
}
#game #result .result-icon{
 width:28px!important;
 height:28px!important;
 color:var(--rarity,var(--ui-accent-bright))!important;
 filter:drop-shadow(0 0 5px color-mix(in srgb,var(--rarity,var(--ui-accent)) 45%,transparent))!important;
}
#game #result #verdict{
 font-size:clamp(22px,2.8vw,32px)!important;
 color:var(--rarity,var(--ui-accent-bright))!important;
 text-shadow:0 1px 10px color-mix(in srgb,var(--rarity,var(--ui-accent)) 30%,transparent),0 1px 2px rgba(6,16,26,0.75)!important;
 letter-spacing:.08em!important;
}
#game #result #round-score{
 font-size:clamp(14px,1.9vw,19px)!important;
 color:var(--rarity,var(--ui-accent-bright))!important;
 margin-top:6px!important;
 text-shadow:0 1px 4px rgba(6,16,26,0.65)!important;
}
#game #result #given-answer{
 width:100%!important;
 padding-top:8px!important;
 border-top:1px solid rgba(186,214,232,0.2)!important;
 font-size:clamp(16px,2vw,21px)!important;
 color:var(--ui-ink-strong)!important;
}
#game #result #comment,#game #result #round-wait{
 font-size:12px!important;
 color:var(--ui-muted)!important;
}
#game #answer{
 background:rgba(16,30,43,0.84)!important;
 backdrop-filter:blur(10px)!important;
 -webkit-backdrop-filter:blur(10px)!important;
 border:1px solid var(--ui-border-strong)!important;
 color:var(--ui-ink-strong)!important;
 box-shadow:0 6px 20px rgba(6,16,26,0.34),inset 0 1px 0 rgba(220,238,248,0.12)!important;
}
#game #submit,#game #next{
 background:rgba(40,68,90,0.9)!important;
 backdrop-filter:blur(10px)!important;
 -webkit-backdrop-filter:blur(10px)!important;
 border:1px solid var(--ui-accent)!important;
 border-top:2px solid var(--ui-accent-bright)!important;
 color:#f4faff!important;
 box-shadow:0 6px 20px rgba(6,16,26,0.38),inset 0 1px 0 rgba(220,238,248,0.2)!important;
 text-shadow:0 1px 2px rgba(6,16,26,0.45)!important;
}
#game #submit:hover:not(:disabled),#game #next:hover:not(:disabled){
 background:rgba(58,94,122,0.96)!important;
 border-color:var(--ui-hover-border)!important;
 color:#fff!important;
}
#game .text-button{color:var(--ui-muted)!important}
#game .text-button:hover{color:var(--ui-ink-strong)!important}
#game #vote{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:2px}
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
#flight-profile{
 border-top:2px solid var(--ui-accent)!important;
 padding:16px 20px 14px!important;
 box-shadow:var(--ui-shadow),inset 0 1px 0 var(--ui-accent-soft)!important;
}
#flight-profile h3{
 margin:0 0 10px!important;
 font-size:13px!important;
 letter-spacing:.14em!important;
 color:var(--ui-ink-strong)!important;
}
#flight-profile .fp-legend{margin-top:8px!important;gap:10px!important;font-size:11px!important}
#exit-panel{width:248px!important;max-width:calc(100vw - 24px)!important;padding:12px 14px!important}
#exit-panel .exit-actions{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important}
#exit-panel .exit-actions button{width:100%!important;min-width:0!important;white-space:nowrap!important}
@media(max-height:550px){
 #game .question-card,#game #result{top:clamp(56px,11vh,72px)!important;padding:11px 16px 12px!important}
 #game .question-card .eyebrow{padding-bottom:5px!important;margin-bottom:8px!important}
 #game .question-card .muted{margin-top:7px!important;font-size:11px!important}
 #game #result{gap:5px!important}
 #game #result .result-icon{display:none!important}
}
@media(max-width:700px){
 #game .question-card{width:calc(100vw - 44px)!important;padding:13px 15px 14px!important}
 #game #result{width:calc(100vw - 44px)!important;padding:13px 15px 14px!important}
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
 #opt-a-shell #result.pop,#opt-a-shell #result.pop-strong{animation:none!important}
}

/* =====================================================================
   Unified Option A In-Game HUD (67% opacity, 1px blur, integrated result)
   ===================================================================== */
@keyframes optAResultPop{
 0%{opacity:.2;transform:scale(.96)}
 60%{opacity:1;transform:scale(1.02)}
 100%{opacity:1;transform:scale(1)}
}
#game #opt-a-shell{
 position:fixed!important;
 top:clamp(10px,2.5vh,24px)!important;
 left:50%!important;
 right:auto!important;
 transform:translateX(-50%)!important;
 width:min(640px,calc(100vw - 128px))!important;
 max-width:calc(100vw - 24px)!important;
 max-height:calc(100dvh - 150px)!important;
 overflow-y:auto!important;
 overflow-x:hidden!important;
 z-index:20!important;
 display:flex!important;
 flex-direction:column!important;
 border-radius:0!important;
 background:rgba(18,34,48,0.67)!important;
 backdrop-filter:blur(1px)!important;
 -webkit-backdrop-filter:blur(1px)!important;
 border:1px solid rgba(186,214,232,0.42)!important;
 border-top:2px solid #b8d6e6!important;
 box-shadow:0 12px 32px rgba(4,12,20,0.40),inset 0 1px 0 rgba(220,238,248,0.16)!important;
 color:#f4f9fd!important;
 text-shadow:1px 1px 0 rgba(5,12,20,0.88),0 0 6px rgba(5,12,20,0.42)!important;
 box-sizing:border-box!important;
 transition:border-top-color .18s ease,box-shadow .18s ease!important;
}
#game[data-mode=result] #opt-a-shell{
 border-top-color:var(--rarity,#b8d6e6)!important;
 box-shadow:0 12px 32px rgba(4,12,20,0.42),inset 0 1px 0 rgba(220,238,248,0.18),0 0 22px color-mix(in srgb,var(--rarity,#b8d6e6) 15%,transparent)!important;
}
#game #opt-a-top{
 display:grid!important;
 grid-template-columns:minmax(84px,1fr) auto minmax(84px,1fr)!important;
 align-items:center!important;
 gap:10px!important;
 padding:8px 14px!important;
 border-bottom:1px solid rgba(186,214,232,0.28)!important;
 flex:none!important;
}
#game .opt-a-alt,#game .opt-a-rar{
 min-width:0!important;
 display:flex!important;
 flex-direction:column!important;
 justify-content:center!important;
}
#game .opt-a-alt{align-items:flex-start!important;text-align:left!important}
#game .opt-a-rar{align-items:flex-end!important;text-align:right!important}
#game .opt-a-mid{
 display:flex!important;
 flex-direction:column!important;
 align-items:center!important;
 justify-content:center!important;
 gap:5px!important;
 padding:0 16px!important;
 border-left:1px solid rgba(186,214,232,0.24)!important;
 border-right:1px solid rgba(186,214,232,0.24)!important;
 min-width:0!important;
}
#game #opt-a-shell #depth-hud,
#game #opt-a-shell .hud-score{
 position:static!important;
 top:auto!important;
 left:auto!important;
 right:auto!important;
 transform:none!important;
 width:auto!important;
 min-width:0!important;
 max-width:100%!important;
 background:none!important;
 backdrop-filter:none!important;
 -webkit-backdrop-filter:none!important;
 border:0!important;
 box-shadow:none!important;
 padding:0!important;
 margin:0!important;
 display:flex!important;
 flex-direction:column!important;
 gap:3px!important;
}
#game #opt-a-shell #depth-hud{align-items:flex-start!important;text-align:left!important}
#game #opt-a-shell .hud-score{align-items:flex-end!important;text-align:right!important}
body[data-screen=game].multi01 #game #opt-a-shell #depth-hud,
body[data-screen=finish] #game #opt-a-shell #depth-hud{display:none!important}
#game #opt-a-shell #depth-hud:before,
#game #opt-a-shell .hud-score .eyebrow{
 font-size:9px!important;
 line-height:1!important;
 letter-spacing:.14em!important;
 color:#b7d0e0!important;
 margin:0!important;
}
#game #opt-a-shell #depth-value,
#game #opt-a-shell #total{
 font-size:clamp(12px,1.35vw,16px)!important;
 line-height:1.15!important;
 color:#f8fcff!important;
 white-space:nowrap!important;
 margin:0!important;
}
#game #opt-a-shell #depth-gain:empty,
#game #opt-a-shell #max-total:empty{display:none!important}
#game #opt-a-shell #depth-gain{
 font-size:10px!important;
 line-height:1!important;
 color:var(--rarity,#50f5b0)!important;
 margin:0!important;
}
#game #opt-a-shell #max-total{
 font-size:9px!important;
 line-height:1!important;
 color:#a9c7da!important;
 margin:0!important;
}
#game #opt-a-shell #active-name{
 position:static!important;
 left:auto!important;
 top:auto!important;
 transform:none!important;
 max-width:100%!important;
 font-size:10px!important;
 line-height:1.1!important;
 letter-spacing:.1em!important;
 color:#b8d6e6!important;
 margin:0!important;
 white-space:nowrap!important;
 overflow:hidden!important;
 text-overflow:ellipsis!important;
}
#game #opt-a-shell #active-name:empty{display:none!important}
#game #opt-a-shell #segments{
 position:static!important;
 top:auto!important;
 left:auto!important;
 transform:none!important;
 width:auto!important;
 max-width:100%!important;
 display:flex!important;
 flex-wrap:nowrap!important;
 justify-content:center!important;
 align-items:center!important;
 gap:3px!important;
 margin:0!important;
 padding:0!important;
}
#game #opt-a-shell #segments .segment{
 width:11px!important;
 height:11px!important;
 flex:0 0 auto!important;
 box-shadow:none!important;
}
#game #opt-a-shell #segments.many{gap:1px!important}
#game #opt-a-shell #segments.many .segment{
 width:clamp(3px,0.7vw,6px)!important;
 height:9px!important;
}
#game #opt-a-shell #round-label{
 position:static!important;
 top:auto!important;
 left:auto!important;
 transform:none!important;
 font-size:9.5px!important;
 line-height:1.1!important;
 letter-spacing:.1em!important;
 color:#dceef8!important;
 margin:0!important;
 padding:0!important;
 white-space:nowrap!important;
 text-align:center!important;
}
#game #opt-a-body{
 padding:12px 18px 14px!important;
 display:flex!important;
 flex-direction:column!important;
 align-items:center!important;
 text-align:center!important;
 gap:6px!important;
}
#game #opt-a-shell .question-card,
#game #opt-a-shell #result,
#game #opt-a-shell #checking,
#game #opt-a-shell #evaluation-error{
 position:static!important;
 top:auto!important;
 left:auto!important;
 right:auto!important;
 bottom:auto!important;
 transform:none!important;
 width:100%!important;
 max-width:100%!important;
 height:auto!important;
 max-height:none!important;
 background:none!important;
 backdrop-filter:none!important;
 -webkit-backdrop-filter:none!important;
 border:0!important;
 box-shadow:none!important;
 border-radius:0!important;
 padding:0!important;
 margin:0!important;
 overflow:visible!important;
 box-sizing:border-box!important;
}
#game #opt-a-shell #feedback{display:contents!important}
#game #opt-a-shell #feedback[hidden],
#game #opt-a-shell #result[hidden],
#game #opt-a-shell #checking[hidden],
#game #opt-a-shell #evaluation-error[hidden]{display:none!important}
#game #opt-a-shell .question-card .eyebrow{
 display:block!important;
 border:0!important;
 padding:0!important;
 margin:0 0 6px!important;
 font-size:10px!important;
 line-height:1.15!important;
 letter-spacing:.13em!important;
 color:#a9c7da!important;
 text-transform:uppercase!important;
}
#game #opt-a-shell .question-card .eyebrow:empty{display:none!important}
#game #opt-a-shell .question-card .category{
 font-size:clamp(17px,2vw,23px)!important;
 line-height:1.3!important;
 color:#f8fcff!important;
 margin:0!important;
 overflow-wrap:anywhere!important;
 text-shadow:1px 1px 0 rgba(5,12,20,0.88),0 0 8px rgba(5,12,20,0.45)!important;
}
#game #opt-a-shell .question-card .muted{display:none!important}
#game #opt-a-shell #checking{
 display:flex!important;
 align-items:center!important;
 justify-content:center!important;
 gap:9px!important;
 padding-top:8px!important;
 border-top:1px solid rgba(186,214,232,0.22)!important;
 font-size:12px!important;
 color:#dceef8!important;
}
#game #opt-a-shell #evaluation-error{
 padding-top:8px!important;
 border-top:1px solid rgba(240,132,146,0.38)!important;
 display:flex!important;
 flex-direction:column!important;
 align-items:center!important;
 gap:8px!important;
 font-size:12px!important;
}
#game #opt-a-shell #evaluation-error .actions{
 display:flex!important;
 flex-wrap:wrap!important;
 justify-content:center!important;
 gap:6px!important;
}
#game #opt-a-shell #result{
 display:flex!important;
 flex-direction:column!important;
 align-items:center!important;
 gap:6px!important;
 text-align:center!important;
}
#game #opt-a-shell #result.pop,
#game #opt-a-shell #result.pop-strong{
 animation:optAResultPop .26s ease-out both!important;
}
#game #opt-a-shell #result .result-top{
 display:flex!important;
 align-items:center!important;
 justify-content:center!important;
 gap:10px!important;
 text-align:center!important;
}
#game #opt-a-shell #result .result-icon{
 width:22px!important;
 height:22px!important;
 flex:none!important;
 color:var(--rarity,#b8d6e6)!important;
 filter:drop-shadow(0 0 6px color-mix(in srgb,var(--rarity,#b8d6e6) 45%,transparent))!important;
}
#game #opt-a-shell #result #verdict{
 font-size:clamp(18px,2.2vw,25px)!important;
 line-height:1.15!important;
 letter-spacing:.08em!important;
 color:var(--rarity,#f8fcff)!important;
 text-shadow:0 0 12px color-mix(in srgb,var(--rarity,#b8d6e6) 30%,transparent),1px 1px 0 rgba(5,12,20,0.85)!important;
 margin:0!important;
}
#game #opt-a-shell #result #round-score{
 font-size:clamp(13px,1.4vw,16px)!important;
 line-height:1.2!important;
 color:var(--rarity,#dceef8)!important;
 margin:3px 0 0!important;
 text-shadow:1px 1px 0 rgba(5,12,20,0.85)!important;
}
#game #opt-a-shell #result #given-answer{
 width:100%!important;
 padding-top:7px!important;
 margin:2px 0 0!important;
 border-top:1px solid rgba(186,214,232,0.22)!important;
 font-size:clamp(14px,1.6vw,18px)!important;
 line-height:1.25!important;
 color:#f8fcff!important;
 overflow-wrap:anywhere!important;
}
#game #opt-a-shell #result #comment,
#game #opt-a-shell #result #round-wait{
 font-size:11px!important;
 line-height:1.3!important;
 color:#bdd2e0!important;
 margin:0!important;
}
#game #opt-a-shell #result #comment:empty,
#game #opt-a-shell #result #round-wait:empty{display:none!important}
#game #opt-a-shell #vote{margin-top:4px!important}
/* Match STEIGEN / #next button to the unified Option A glass block (67% opacity, 1px blur, rarity accent) */
#game #next{
 background:rgba(18,34,48,0.67)!important;
 backdrop-filter:blur(1px)!important;
 -webkit-backdrop-filter:blur(1px)!important;
 border:1px solid rgba(186,214,232,0.42)!important;
 border-top:2px solid var(--rarity,#b8d6e6)!important;
 box-shadow:0 10px 26px rgba(4,12,20,0.36),inset 0 1px 0 rgba(220,238,248,0.14),0 0 16px color-mix(in srgb,var(--rarity,#b8d6e6) 14%,transparent)!important;
 color:#f8fcff!important;
 text-shadow:1px 1px 0 rgba(5,12,20,0.88)!important;
 letter-spacing:.12em!important;
 transition:background .15s ease,border-color .15s ease,box-shadow .15s ease!important;
}
#game #next:hover:not(:disabled){
 background:rgba(34,58,78,0.78)!important;
 border-color:rgba(220,238,248,0.68)!important;
 border-top-color:var(--rarity,#dceef8)!important;
 box-shadow:0 10px 28px rgba(4,12,20,0.44),inset 0 1px 0 rgba(220,238,248,0.22),0 0 22px color-mix(in srgb,var(--rarity,#b8d6e6) 24%,transparent)!important;
 color:#ffffff!important;
}
/* Keep legacy empty wrapper from adding layout/chrome */
#game .round-panel{
 background:none!important;
 backdrop-filter:none!important;
 -webkit-backdrop-filter:none!important;
 border:0!important;
 box-shadow:none!important;
 padding:0!important;
}
#game .hud{display:none!important}
/* Settings gear stays tucked cleanly in top-right corner on desktop/tablet */
@media(min-width:761px){
 body[data-screen=game] #v17-settings{top:12px!important;right:12px!important}
}
@media(max-width:760px){
 #game #opt-a-shell{
  top:10px!important;
  width:calc(100vw - 24px)!important;
  max-height:calc(100dvh - 140px)!important;
 }
 body[data-screen=game] #v17-settings{
  top:auto!important;
  bottom:84px!important;
  right:12px!important;
 }
 #game #opt-a-top{
  grid-template-columns:minmax(64px,1fr) auto minmax(64px,1fr)!important;
  padding:6px 10px!important;
  gap:6px!important;
 }
 #game .opt-a-mid{padding:0 10px!important;gap:4px!important}
 #game #opt-a-shell #segments .segment{width:8px!important;height:8px!important}
 #game #opt-a-body{padding:9px 12px 11px!important}
 #game #opt-a-shell .question-card .category{font-size:clamp(15px,3.8vw,20px)!important}
}
@media(max-width:440px){
 #game .opt-a-mid{border-left:0!important;border-right:0!important;padding:0 4px!important}
 #game #opt-a-shell #segments .segment{width:6px!important;height:6px!important}
 #game #opt-a-shell #round-label{font-size:8.5px!important;letter-spacing:.05em!important}
}
@media(max-height:550px){
 #game #opt-a-shell{top:8px!important;max-height:calc(100dvh - 110px)!important}
 #game #opt-a-top{padding:5px 12px!important}
 #game #opt-a-body{padding:7px 14px 9px!important}
 #game #opt-a-shell .question-card .eyebrow{margin-bottom:3px!important}
 #game #opt-a-shell #result .result-icon{display:none!important}
}

/* ——— Option B End Screen (#finish) · 67% Milchglas-Dunkel, 1px blur, 0px corners ——— */
body[data-screen=finish] #finish{
 background:rgba(18,34,48,0.67)!important;
 backdrop-filter:blur(1px)!important;
 -webkit-backdrop-filter:blur(1px)!important;
 border:1px solid rgba(186,214,232,0.44)!important;
 border-top:2px solid var(--finish-accent,#FFD45C)!important;
 box-shadow:0 18px 46px rgba(4,12,20,0.50),inset 0 1px 0 rgba(220,238,248,0.14)!important;
 padding:20px 22px 18px!important;
 text-align:left!important;
 color:#ecf6fc!important;
}
body[data-screen=finish] #finish .eyebrow{
 display:block!important;
 text-align:center!important;
 font-size:10px!important;
 letter-spacing:.22em!important;
 color:#b8d6e6!important;
 margin:0 0 6px!important;
}
body[data-screen=finish] #finish h1#finish-title{
 text-align:center!important;
 margin:0!important;
 font-size:clamp(24px,4.4vw,38px)!important;
 letter-spacing:.06em!important;
 line-height:1.15!important;
 color:#ffffff!important;
 text-shadow:0 2px 0 rgba(5,12,20,0.90),0 6px 18px rgba(4,12,20,0.55)!important;
}
body[data-screen=finish] #finish .final-score{
 display:flex!important;
 flex-direction:column!important;
 align-items:center!important;
 justify-content:center!important;
 gap:4px!important;
 margin:8px 0 0!important;
 padding:0!important;
 border:0!important;
}
body[data-screen=finish] #finish #final-total{
 font-size:clamp(34px,7.2vw,62px)!important;
 line-height:1!important;
 letter-spacing:.03em!important;
 color:var(--finish-accent,#FFD45C)!important;
 text-shadow:0 0 18px color-mix(in srgb,var(--finish-accent,#FFD45C) 26%,transparent),0 3px 0 rgba(5,12,20,0.88)!important;
}
body[data-screen=finish] #finish #final-max{
 font-size:11px!important;
 color:#cfe4f0!important;
 letter-spacing:.06em!important;
 min-height:14px!important;
 text-align:center!important;
}
body[data-screen=finish] #finish .fin-kpis{
 margin:12px 0 0!important;
 display:grid!important;
 grid-template-columns:repeat(3,minmax(0,1fr))!important;
 border-top:1px solid rgba(186,214,232,0.18)!important;
 border-bottom:1px solid rgba(186,214,232,0.18)!important;
 background:rgba(8,20,32,0.32)!important;
}
body[data-screen=finish] #finish .fin-kpi{
 padding:8px 10px!important;
 text-align:center!important;
 min-width:0!important;
}
body[data-screen=finish] #finish .fin-kpi+.fin-kpi{
 border-left:1px solid rgba(186,214,232,0.14)!important;
}
body[data-screen=finish] #finish .fin-kpi small{
 display:block!important;
 font-size:9px!important;
 letter-spacing:.12em!important;
 color:#9eb8c9!important;
 margin-bottom:3px!important;
}
body[data-screen=finish] #finish .fin-kpi strong{
 display:block!important;
 font-size:12px!important;
 color:#ffffff!important;
 overflow-wrap:anywhere!important;
}
body[data-screen=finish] #finish .mp-board-head{
 margin:14px 0 0!important;
 display:flex!important;
 justify-content:space-between!important;
 align-items:center!important;
 gap:8px!important;
 padding:7px 11px!important;
 background:rgba(8,20,32,0.52)!important;
 border:1px solid rgba(186,214,232,0.28)!important;
 border-bottom:1px solid rgba(186,214,232,0.18)!important;
 font-size:9px!important;
 letter-spacing:.14em!important;
 color:#9eb8c9!important;
}
body[data-screen=finish] #finish #leaderboard{
 margin:0!important;
 padding:0!important;
 list-style:none!important;
 border:1px solid rgba(186,214,232,0.28)!important;
 border-top:0!important;
 background:rgba(8,20,32,0.40)!important;
}
body[data-screen=finish] #finish #leaderboard[hidden],
body[data-screen=finish] #finish #finish-board-head[hidden],
body[data-screen=finish] #finish #finish-inspect-bar[hidden]{
 display:none!important;
}
body[data-screen=finish] #finish #leaderboard .mp-board-item{
 list-style:none!important;
 margin:0!important;
 padding:0!important;
 background:transparent!important;
 border:0!important;
}
body[data-screen=finish] #finish #leaderboard .mp-board-row{
 display:grid!important;
 grid-template-columns:30px minmax(0,1fr) auto auto!important;
 align-items:center!important;
 gap:10px!important;
 width:100%!important;
 padding:9px 11px!important;
 margin:0!important;
 background:transparent!important;
 border:0!important;
 border-bottom:1px solid rgba(186,214,232,0.12)!important;
 border-left:3px solid transparent!important;
 text-align:left!important;
 color:#ecf6fc!important;
 cursor:pointer!important;
 transition:background .12s ease,border-color .12s ease!important;
 box-shadow:none!important;
}
body[data-screen=finish] #finish #leaderboard .mp-board-item:last-child .mp-board-row{
 border-bottom:0!important;
}
body[data-screen=finish] #finish #leaderboard .mp-board-row:hover{
 background:rgba(34,58,78,0.42)!important;
}
body[data-screen=finish] #finish #leaderboard .mp-board-row.active{
 background:rgba(34,58,78,0.62)!important;
 border-left-color:var(--pcol,#b8d6e6)!important;
}
body[data-screen=finish] #finish .mp-rank{font-size:12px!important;color:#9eb8c9!important}
body[data-screen=finish] #finish .mp-board-row.lead .mp-rank{color:#FFD45C!important}
body[data-screen=finish] #finish .mp-name{
 display:flex!important;
 align-items:center!important;
 gap:8px!important;
 font-size:13px!important;
 color:#ffffff!important;
 overflow:hidden!important;
 white-space:nowrap!important;
 text-overflow:ellipsis!important;
}
body[data-screen=finish] #finish .mp-swatch{
 display:inline-block!important;
 width:8px!important;
 height:8px!important;
 flex:none!important;
 background:var(--pcol,#b8d6e6)!important;
}
body[data-screen=finish] #finish .mp-tag{
 font-size:9px!important;
 letter-spacing:.08em!important;
 color:#cfe4f0!important;
 border:1px solid rgba(186,214,232,0.28)!important;
 padding:1px 5px!important;
 flex:none!important;
}
body[data-screen=finish] #finish .mp-tag.gold{
 color:#FFD45C!important;
 border-color:rgba(255,212,92,0.52)!important;
}
body[data-screen=finish] #finish .mp-pts{font-size:11px!important;color:#9eb8c9!important;white-space:nowrap!important}
body[data-screen=finish] #finish .mp-alt{
 font-size:13px!important;
 color:var(--pcol,#50F5B0)!important;
 white-space:nowrap!important;
 min-width:74px!important;
 text-align:right!important;
}
/* Clearly scoped inspection banner for selected player in Multiplayer */
body[data-screen=finish] #finish .fin-inspect-bar{
 margin:14px 0 0!important;
 padding:7px 11px!important;
 display:flex!important;
 flex-wrap:wrap!important;
 justify-content:space-between!important;
 align-items:center!important;
 gap:8px!important;
 background:rgba(8,20,32,0.52)!important;
 border:1px solid rgba(186,214,232,0.26)!important;
 border-left:3px solid var(--pcol,#b8d6e6)!important;
 font-size:10px!important;
 letter-spacing:.10em!important;
}
body[data-screen=finish] #finish .fin-insp-left{
 display:inline-flex!important;
 align-items:center!important;
 gap:8px!important;
 color:#ffffff!important;
}
body[data-screen=finish] #finish .fin-insp-right{
 color:var(--pcol,#cfe4f0)!important;
 white-space:nowrap!important;
}
body[data-screen=finish] #finish #flight-profile{
 margin:8px 0 0!important;
 padding:10px 12px 8px!important;
 background:rgba(8,20,32,0.40)!important;
 border:1px solid rgba(186,214,232,0.26)!important;
}
body[data-screen=finish] #finish #flight-profile h3{
 margin:0 0 6px!important;
 font-size:10px!important;
 letter-spacing:.16em!important;
 color:#b8d6e6!important;
 font-weight:400!important;
}
body[data-screen=finish] #finish .fin-legacy-h2{display:none!important}
body[data-screen=finish] #finish .fin-log-head{
 margin:16px 0 0!important;
 padding:0 2px 8px!important;
 display:flex!important;
 align-items:center!important;
 justify-content:space-between!important;
 gap:10px!important;
 border-bottom:1px solid rgba(186,214,232,0.24)!important;
 position:relative!important;
}
body[data-screen=finish] #finish #finish-log-title{
 margin:0!important;
 font-size:11px!important;
 letter-spacing:.18em!important;
 color:#b8d6e6!important;
 font-weight:400!important;
}
body[data-screen=finish] #finish .fin-export-wrap{position:relative!important;flex:none!important}
body[data-screen=finish] #finish .fin-export-btn{
 display:inline-flex!important;
 align-items:center!important;
 justify-content:center!important;
 gap:6px!important;
 height:28px!important;
 padding:0 9px!important;
 margin:0!important;
 background:rgba(18,36,52,0.62)!important;
 border:1px solid rgba(186,214,232,0.34)!important;
 color:#dceef8!important;
 font-size:10px!important;
 letter-spacing:.10em!important;
 cursor:pointer!important;
 box-shadow:none!important;
}
body[data-screen=finish] #finish .fin-export-btn:hover,
body[data-screen=finish] #finish .fin-export-btn[aria-expanded=true]{
 background:rgba(42,68,92,0.88)!important;
 border-color:#b8d6e6!important;
 color:#ffffff!important;
}
body[data-screen=finish] #finish .fin-export-btn svg{width:12px!important;height:12px!important;flex:none!important}
body[data-screen=finish] #finish .fin-export-menu{
 position:absolute!important;
 top:calc(100% + 4px)!important;
 right:0!important;
 z-index:40!important;
 min-width:250px!important;
 max-width:min(86vw,320px)!important;
 background:rgba(10,22,34,0.96)!important;
 backdrop-filter:blur(4px)!important;
 -webkit-backdrop-filter:blur(4px)!important;
 border:1px solid rgba(186,214,232,0.44)!important;
 border-top:2px solid #b8d6e6!important;
 box-shadow:0 14px 32px rgba(3,9,16,0.68)!important;
 padding:4px!important;
}
body[data-screen=finish] #finish .fin-export-menu[hidden]{display:none!important}
body[data-screen=finish] #finish .fin-exp-item{
 width:100%!important;
 display:flex!important;
 align-items:center!important;
 justify-content:space-between!important;
 gap:10px!important;
 padding:8px 9px!important;
 margin:0!important;
 background:transparent!important;
 border:0!important;
 color:#ecf6fc!important;
 font-size:10px!important;
 text-align:left!important;
 cursor:pointer!important;
 box-shadow:none!important;
}
body[data-screen=finish] #finish .fin-exp-item:hover{
 background:rgba(42,68,92,0.78)!important;
 color:#ffffff!important;
}
body[data-screen=finish] #finish .fin-exp-item.fin-exp-primary{
 color:#FFD45C!important;
 border-bottom:1px solid rgba(186,214,232,0.18)!important;
 margin-bottom:3px!important;
 padding-bottom:9px!important;
}
body[data-screen=finish] #finish .fin-exp-label{
 overflow:hidden!important;
 text-overflow:ellipsis!important;
 white-space:nowrap!important;
}
body[data-screen=finish] #finish .fin-exp-sep{
 font-size:9px!important;
 letter-spacing:.12em!important;
 color:#9eb8c9!important;
 padding:5px 9px 3px!important;
}
/* Scrollable summary list with slim dark pixel scrollbar & left rarity stripe */
body[data-screen=finish] #finish #summary.fin-log-list{
 list-style:none!important;
 margin:0!important;
 padding:0!important;
 max-height:300px!important;
 overflow-y:auto!important;
 border:1px solid rgba(186,214,232,0.26)!important;
 border-top:0!important;
 background:rgba(8,20,32,0.36)!important;
 scrollbar-width:thin!important;
 scrollbar-color:rgba(184,214,230,0.42) rgba(8,20,32,0.48)!important;
}
body[data-screen=finish] #finish #summary.fin-log-list::-webkit-scrollbar{width:6px!important;height:6px!important}
body[data-screen=finish] #finish #summary.fin-log-list::-webkit-scrollbar-track{background:rgba(8,20,32,0.48)!important;border-left:1px solid rgba(184,214,230,0.12)!important}
body[data-screen=finish] #finish #summary.fin-log-list::-webkit-scrollbar-thumb{background:rgba(184,214,230,0.38)!important;border:1px solid rgba(10,24,36,0.7)!important}
body[data-screen=finish] #finish #summary.fin-log-list::-webkit-scrollbar-thumb:hover{background:rgba(220,238,248,0.65)!important}
body[data-screen=finish] #finish #summary .fin-log-row{
 display:grid!important;
 grid-template-columns:28px minmax(0,1fr) auto!important;
 align-items:center!important;
 gap:10px!important;
 padding:10px 12px!important;
 margin:0!important;
 background:transparent!important;
 border:0!important;
 border-left:3px solid var(--tone,#C5D2DE)!important;
 border-bottom:1px solid rgba(186,214,232,0.12)!important;
 text-align:left!important;
}
body[data-screen=finish] #finish #summary .fin-log-row:last-child{border-bottom:0!important}
body[data-screen=finish] #finish #summary .fin-log-row:hover{background:rgba(34,58,78,0.28)!important}
body[data-screen=finish] #finish .fin-row-num{font-size:10px!important;color:#9eb8c9!important}
body[data-screen=finish] #finish .fin-row-body{min-width:0!important}
body[data-screen=finish] #finish .fin-row-q{
 font-size:12px!important;
 line-height:1.4!important;
 color:#ffffff!important;
 overflow-wrap:anywhere!important;
}
body[data-screen=finish] #finish .fin-row-meta{
 font-size:11px!important;
 line-height:1.35!important;
 margin-top:3px!important;
 color:var(--tone,#C5D2DE)!important;
 overflow-wrap:anywhere!important;
}
body[data-screen=finish] #finish .fin-row-pts{
 font-size:12px!important;
 color:var(--tone,#C5D2DE)!important;
 white-space:nowrap!important;
 text-align:right!important;
}
body[data-screen=finish] #finish .fin-row-pts.zero{color:#9eb8c9!important}
/* Legacy unstyled full export button hidden (handled by header EXPORT dropdown) */
body[data-screen=finish] #finish #export-all-047{display:none!important}
/* Option A glass primary CTA, secondary lobby button & guest wait banner */
body[data-screen=finish] #finish .fin-actions{
 display:flex!important;
 flex-wrap:wrap!important;
 align-items:stretch!important;
 gap:10px!important;
 margin:16px 0 0!important;
}
body[data-screen=finish] #finish #replay{
 flex:1 1 240px!important;
 width:auto!important;
 margin:0!important;
 padding:13px 18px!important;
 background:rgba(18,34,48,0.67)!important;
 backdrop-filter:blur(1px)!important;
 -webkit-backdrop-filter:blur(1px)!important;
 border:1px solid rgba(186,214,232,0.42)!important;
 border-top:2px solid var(--finish-accent,#FFD45C)!important;
 box-shadow:0 8px 22px rgba(4,12,20,0.34),inset 0 1px 0 rgba(220,238,248,0.16),0 0 16px color-mix(in srgb,var(--finish-accent,#FFD45C) 14%,transparent)!important;
 color:#ffffff!important;
 letter-spacing:.10em!important;
 font-size:12px!important;
}
body[data-screen=finish] #finish #replay:hover:not(:disabled){
 background:rgba(34,58,78,0.82)!important;
 border-color:rgba(220,238,248,0.74)!important;
 color:#ffffff!important;
}
body[data-screen=finish] #finish #back-lobby{
 flex:0 1 auto!important;
 margin:0!important;
 padding:13px 16px!important;
 background:rgba(10,22,34,0.52)!important;
 backdrop-filter:blur(1px)!important;
 -webkit-backdrop-filter:blur(1px)!important;
 border:1px solid rgba(186,214,232,0.34)!important;
 border-top:2px solid rgba(186,214,232,0.55)!important;
 color:#dceef8!important;
 letter-spacing:.07em!important;
 font-size:11px!important;
 cursor:pointer!important;
 box-shadow:none!important;
}
body[data-screen=finish] #finish #back-lobby:hover:not(:disabled){
 background:rgba(34,58,78,0.76)!important;
 border-color:rgba(220,238,248,0.68)!important;
 color:#ffffff!important;
}
body[data-screen=finish] #finish #replay[hidden],
body[data-screen=finish] #finish #back-lobby[hidden]{display:none!important}
body[data-screen=finish] #finish #finish-wait{
 margin:16px 0 0!important;
 padding:12px 14px!important;
 text-align:center!important;
 border:1px dashed rgba(186,214,232,0.34)!important;
 background:rgba(8,20,32,0.36)!important;
 font-size:11px!important;
 letter-spacing:.06em!important;
 color:#9eb8c9!important;
}
@media(max-width:600px){
 body[data-screen=finish] #finish{padding:14px 12px 14px!important}
 body[data-screen=finish] #finish .fin-kpi strong{font-size:11px!important}
 body[data-screen=finish] #finish #leaderboard .mp-board-row{grid-template-columns:26px minmax(0,1fr) auto!important}
 body[data-screen=finish] #finish .mp-pts{display:none!important}
 body[data-screen=finish] #finish .fin-actions{flex-direction:column!important}
 body[data-screen=finish] #finish #replay,body[data-screen=finish] #finish #back-lobby{width:100%!important}
}

/* ——— In-Game Multiplayer Live Leaderboard (#live01) · Option A Milchglas-Dunkel ——— */
#live01{
 position:fixed!important;
 z-index:24!important;
 left:12px!important;
 top:12px!important;
 width:min(228px,52vw)!important;
 padding:0!important;
 background:rgba(18,34,48,0.67)!important;
 backdrop-filter:blur(1px)!important;
 -webkit-backdrop-filter:blur(1px)!important;
 border:1px solid rgba(186,214,232,0.40)!important;
 border-top:2px solid #b8d6e6!important;
 box-shadow:0 10px 26px rgba(4,12,20,0.36),inset 0 1px 0 rgba(220,238,248,0.14)!important;
 color:#ecf6fc!important;
 font-family:var(--pixel,KrillionPixel,monospace)!important;
}
#live01.self-lead{border-top-color:#FFD45C!important}
#live01 summary{
 list-style:none!important;
 display:flex!important;
 align-items:center!important;
 gap:7px!important;
 padding:7px 10px!important;
 cursor:pointer!important;
 user-select:none!important;
 font-size:9.5px!important;
 letter-spacing:.16em!important;
 color:#b8d6e6!important;
 line-height:1!important;
 background:rgba(8,20,32,0.34)!important;
 transition:background .12s ease,color .12s ease!important;
}
#live01 summary::-webkit-details-marker{display:none!important}
#live01 summary::marker{content:""!important}
#live01 summary::before{
 content:"▸"!important;
 display:inline-block!important;
 font-size:9px!important;
 color:#b8d6e6!important;
 transition:transform .12s ease!important;
 flex:none!important;
}
#live01[open] summary{border-bottom:1px solid rgba(186,214,232,0.20)!important}
#live01[open] summary::before{transform:rotate(90deg)!important}
#live01 summary:hover{background:rgba(34,58,78,0.48)!important;color:#ffffff!important}
#live01 .live01-title{flex:1!important;min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important}
#live01 .live01-count{
 font-size:9px!important;
 letter-spacing:0!important;
 color:#dceef8!important;
 border:1px solid rgba(186,214,232,0.30)!important;
 background:rgba(10,24,36,0.48)!important;
 padding:1px 5px!important;
 line-height:1.2!important;
 flex:none!important;
}
#live01-list{
 display:grid!important;
 gap:0!important;
 max-height:192px!important;
 overflow-y:auto!important;
 scrollbar-width:thin!important;
 scrollbar-color:rgba(184,214,230,0.42) rgba(8,20,32,0.44)!important;
}
#live01-list::-webkit-scrollbar{width:5px!important}
#live01-list::-webkit-scrollbar-track{background:rgba(8,20,32,0.44)!important}
#live01-list::-webkit-scrollbar-thumb{background:rgba(184,214,230,0.38)!important}
#live01-list .live01-row{
 display:grid!important;
 grid-template-columns:20px minmax(0,1fr) auto!important;
 gap:6px!important;
 align-items:center!important;
 min-height:27px!important;
 padding:5px 9px 5px 8px!important;
 border-left:3px solid transparent!important;
 border-bottom:1px solid rgba(186,214,232,0.10)!important;
 background:transparent!important;
 color:#dceef8!important;
 font-size:11px!important;
 line-height:1.2!important;
 white-space:nowrap!important;
 font-variant-numeric:tabular-nums!important;
}
#live01-list .live01-row:last-child{border-bottom:0!important}
#live01-list .live01-row.can-kick{grid-template-columns:20px minmax(0,1fr) auto 16px!important}
#live01-list .live01-row.self{
 background:rgba(146,204,238,0.18)!important;
 border-left-color:#92dcff!important;
 color:#ffffff!important;
}
#live01-list .live01-row.lead{border-left-color:#FFD45C!important}
#live01-list .live01-row.self.lead{
 background:rgba(255,212,92,0.13)!important;
 border-left-color:#FFD45C!important;
 color:#ffffff!important;
}
#live01-list .live01-rank{color:#9eb8c9!important;font-size:10px!important}
#live01-list .live01-row.lead .live01-rank{color:#FFD45C!important}
#live01-list .live01-name-wrap{
 display:flex!important;
 align-items:center!important;
 gap:6px!important;
 min-width:0!important;
 overflow:hidden!important;
}
#live01-list .live01-name{overflow:hidden!important;text-overflow:ellipsis!important;min-width:0!important}
#live01-list .live01-dot{
 width:6px!important;
 height:6px!important;
 flex:none!important;
 display:inline-block!important;
}
#live01-list .live01-dot.ready{background:#50F5B0!important;box-shadow:0 0 6px rgba(80,245,176,0.55)!important}
#live01-list .live01-dot.check{background:#57B9FF!important;box-shadow:0 0 6px rgba(87,185,255,0.55)!important}
#live01-list .live01-dot.think{background:rgba(210,228,240,0.45)!important}
#live01-list .live01-dot.err{background:#FF4055!important}
#live01-list .live01-alt{
 color:#b8d6e6!important;
 font-size:11px!important;
 text-align:right!important;
}
#live01-list .live01-row.lead .live01-alt{color:#FFD45C!important}
#live01-list .live01-row.self:not(.lead) .live01-alt{color:#92dcff!important}
#live01-list .live01-kick{
 font:inherit!important;
 padding:0!important;
 margin:0!important;
 border:0!important;
 background:transparent!important;
 color:#9eb8c9!important;
 cursor:pointer!important;
 width:16px!important;
 height:16px!important;
 line-height:14px!important;
 text-align:center!important;
}
#live01-list .live01-kick:hover{
 color:#FF4055!important;
 background:rgba(255,64,85,0.14)!important;
}
/* Unified round-end answers merged directly inside #live01 (retire redundant bottom-right #round-results box) */
body.multi01 #game #round-results{display:none!important}
#live01.has-results{width:min(276px,68vw)!important;transition:width .16s ease!important}
#live01-list .live01-row.with-res{row-gap:3px!important;padding-bottom:6px!important}
#live01-list .live01-res{
 grid-column:2 / -1!important;
 font-size:9.5px!important;
 line-height:1.25!important;
 letter-spacing:.02em!important;
 color:var(--tone,#9eb8c9)!important;
 overflow:hidden!important;
 text-overflow:ellipsis!important;
 white-space:nowrap!important;
 padding-left:12px!important;
}
@media(max-width:450px){
 #live01{left:8px!important;top:8px!important;width:min(176px,50vw)!important}
 #live01.has-results{width:min(238px,74vw)!important}
 #live01 summary{padding:6px 8px!important;font-size:8.5px!important}
 #live01-list{max-height:142px!important}
 #live01-list .live01-row{min-height:24px!important;padding:4px 7px 4px 6px!important;font-size:10px!important;grid-template-columns:16px minmax(0,1fr) auto!important}
 #live01-list .live01-res{font-size:8.5px!important;padding-left:0!important}
}
`;

function buildOptionAHud(){
 const game=document.getElementById('game');
 if(!game||document.getElementById('opt-a-shell'))return;
 const shell=document.createElement('div');
 shell.id='opt-a-shell';
 const top=document.createElement('div');
 top.id='opt-a-top';
 const altSlot=document.createElement('div');
 altSlot.className='opt-a-alt';
 const midSlot=document.createElement('div');
 midSlot.className='opt-a-mid';
 const rarSlot=document.createElement('div');
 rarSlot.className='opt-a-rar';
 top.append(altSlot,midSlot,rarSlot);
 const body=document.createElement('div');
 body.id='opt-a-body';
 shell.append(top,body);

 const depthHud=document.getElementById('depth-hud');
 const activeName=document.getElementById('active-name');
 const segments=document.getElementById('segments');
 const roundLabel=document.getElementById('round-label');
 const hudScore=game.querySelector('.hud-score');
 const qCard=game.querySelector('.question-card');
 const feedback=document.getElementById('feedback');
 const checking=document.getElementById('checking');
 const evalErr=document.getElementById('evaluation-error');
 const result=document.getElementById('result');

 if(depthHud)altSlot.appendChild(depthHud);
 if(activeName)altSlot.appendChild(activeName);
 if(segments)midSlot.appendChild(segments);
 if(roundLabel)midSlot.appendChild(roundLabel);
 if(hudScore)rarSlot.appendChild(hudScore);

 if(qCard)body.appendChild(qCard);
 if(feedback)body.appendChild(feedback);
 else{
  if(checking)body.appendChild(checking);
  if(evalErr)body.appendChild(evalErr);
  if(result)body.appendChild(result);
 }

 game.prepend(shell);
}

function injectStyle(){
 let st=document.getElementById('windillion-theme-css');
 if(!st){st=document.createElement('style');st.id='windillion-theme-css';st.textContent=CSS;}
 document.head.appendChild(st);
}
injectStyle();
function initTheme(){injectStyle();buildOptionAHud();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(initTheme,0));
else setTimeout(initTheme,0);
})();
