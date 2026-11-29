import { createShutMikeUp } from "./shutMikeUp.js";
import { createBryanCollapse } from "./bryanCollapse.js";
import { createJasonHospital } from "./jasonHospital.js";
import { createMattLaptop } from "./mattLaptop.js";
import { createKalHorseshoe } from "./kalHorseshoe.js";
import { createDannyDojo } from "./dannyDojo.js";
import { createMannyChat } from "./mannyChat.js";
import { createKevinPanda } from "./kevinPanda.js";
import { createSethPanic } from "./sethPanic.js";
import { createTonySlop } from "./tonySlop.js";
import { createNashtyBowl } from "./nashtyBowl.js";

export const GAMES = [
  { id:"nashty-bowl", title:"The Nashty Bowl", tag:"ROCK 'EM SOCK 'EM • MATT vs KAL", managerId:"matt", accent:"#ff2a85", desc:"Brother vs. Brother in the ring! Pick Matt or Kal, block the telegraphed haymakers, and knock your sibling's block clean off.", controls:"Hold A / Left (or Hold BLOCK) to defend • Space / Right (or Tap PUNCH) to sock 'em!", factory:createNashtyBowl },
  { id:"shut-mike-up", title:"Shut Mike Up", tag:"WHACK-A-MOUTH • STARRING MIKE", managerId:"mike", accent:"#facc15", desc:"Mike won't stop flexing his 2 rings. Slap him back into his podium before league chat sanity hits 0%—and don't slap quiet Manny!", controls:"Tap or Click Mike's caricature to silence him. Leave Manny alone!", factory:createShutMikeUp },
  { id:"bryan-collapse", title:"Bryan's Round-1 Collapse", tag:"ENDLESS RUNNER • STARRING BRYAN", managerId:"bryan", accent:"#f97316", desc:"Cruise through Weeks 1–14 stacking touchdowns, then pray you survive when the Week 15 Playoff Chaos banner drops.", controls:"Tap / Click / Space / Up Arrow to Jump (Double-Jump enabled!)", factory:createBryanCollapse },
  { id:"jason-hospital", title:"Jason's Hospital Ward", tag:"SIDELINE TRIAGE • STARRING JASON", managerId:"jason", accent:"#38bdf8", desc:"Every player on Bye Week is hurt again. Grab the right ice pack, tape, or crutches before 4 managers get carted off to IR.", controls:"Tap a tool below (or press 1 / 2 / 3), then tap the matching injured manager!", factory:createJasonHospital },
  { id:"matt-laptop", title:"Matt's Laptop Overload", tag:"REFLEX DEFENSE • STARRING MATT", managerId:"matt", accent:"#3b82f6", desc:"Breaking news is raining onto Matt's laptop. Tap the green Sleeper alerts and ignore the red Fake Schefter busts before the battery dies.", controls:"Tap or Click green ✅ Sleeper alerts. Don't click red 🚨 Busts!", factory:createMattLaptop },
  { id:"kal-horseshoe", title:"Kal's Horseshoe Toss", tag:"PHYSICS ARCADE • STARRING KAL", managerId:"kal", accent:"#eab308", desc:"Lob golden horseshoes for miraculous 0.1-point Monday Night wins—even when comically distracting yoga moms strut by.", controls:"Tap / Click / Space to lock power and toss the horseshoe!", factory:createKalHorseshoe },
  { id:"danny-dojo", title:"Danny's Dojo Disaster", tag:"RHYTHM FIGHTER • STARRING DANNY", managerId:"danny", accent:"#ef4444", desc:"Help Karate-Kimbo Danny finally break a board labeled 'Win a Matchup' without shattering his own hand first.", controls:"Tap / Click / Space when the white bar hits the green sweet spot!", factory:createDannyDojo },
  { id:"manny-chat", title:"Find Manny in the Chat", tag:"GROUP CHAT HUNT • STARRING MANNY", managerId:"manny", accent:"#38bdf8", desc:"The ABND group chat is blowing up with manager rants. Spot and tap Manny's rare 🤷‍♂️ message before he ghosts off the screen!", controls:"Tap or Click Manny's 🤷‍♂️ message inside the scrolling chat!", factory:createMannyChat },
  { id:"kevin-panda", title:"Raging Panda Rampage", tag:"ARENA STOMPER • STARRING KEVIN", managerId:"kevin", accent:"#22c55e", desc:"The rookie and his raging shoulder panda take on the whole league! Bounce onto the other managers' heads to send them flying.", controls:"Arrow Keys + Space (or Tap low to run, Tap high to jump & stomp!)", factory:createKevinPanda },
  { id:"seth-panic", title:"Seth's Panic Button", tag:"MICROGAME FRENZY • STARRING SETH", managerId:"seth", accent:"#a855f7", desc:"Stop Seth from ruining his season at 2 AM! Hit the right crisis button before the panic timer runs out.", controls:"Tap the matching button below (or use Arrow Keys) before time expires!", factory:createSethPanic },
  { id:"tony-slop", title:"Tony's #1 Seed Chase", tag:"STANDINGS RACE • STARRING TONY", managerId:"tony", accent:"#10b981", desc:"Stay ahead of the chasing pack in the ABND standings! Grab AI Boosts to pull away and dodge Stat Corrections before Mike & co. catch you.", controls:"Up / Down Arrows or Tap any of the 3 lanes to weave!", factory:createTonySlop }
];
