export const MANAGERS = [
  { id:"matt", name:"Matt Nash", team:"Tuten in Boston's Fields", color:"#3b82f6", bio:"Glued to his laptop pulling deep-cut sleeper stats before breakfast.", roasts:["My spreadsheet projected you'd blow that by 14.3%.","Hold on, refreshing Schefter's feed before I laugh at that score."] },
  { id:"mike", name:"Mike", team:"The Legacy", color:"#facc15", bio:"2x defending champ. Will remind you about both rings unprompted.", roasts:["Can't hear your excuses over these TWO championship rings!","Maybe try winning back-to-back before stepping to this cabinet."] },
  { id:"bryan", name:"Bryan", team:"Waffle Stomps", color:"#f97316", bio:"Regular-season juggernaut. Round 1 playoff upset specialist.", roasts:["Hey, at least I didn't choke until Round 1!","That run collapsed faster than my #1 seed in Week 15."] },
  { id:"kal", name:"Kal Nash", team:"Horseshoe", color:"#eab308", bio:"Miraculous 0.1-point wins and easily distracted by yoga moms.", roasts:["Wait, what happened? A yoga mom walked by and I still beat your score.","Pure horseshoe magic, baby. Try harder."] },
  { id:"danny", name:"Danny", team:"Kimbo Slice", color:"#ef4444", bio:"Karate-gi Kimbo energy with a historically brutal fantasy season.", roasts:["Even my 0-12 roster could put up more points than that!","I broke my own hand on a wooden board and STILL played better."] },
  { id:"manny", name:"Manny", team:"🤷‍♂️", color:"#38bdf8", bio:"Zero messages in the group chat. Speaks exclusively in shrugs.", roasts:["🤷‍♂️","... (Manny read your score and left it on Read.)"] },
  { id:"kevin", name:"Kevin", team:"Raging Pandas", color:"#22c55e", bio:"New guy on the block quietly stacking wins with a shoulder panda.", roasts:["First year in the league and already lapping you!","Careful—the panda bites people who score that low."] },
  { id:"seth", name:"Seth", team:"ISUCK@FF", color:"#a855f7", bio:"Chronic worrier hovering over the red DROP PLAYER button at 2 AM.", roasts:["I almost panicked and dropped my RB1, and I STILL beat that!","Bro you're making ME look calm."] },
  { id:"jason", name:"Jason", team:"Bye Week", color:"#fde047", bio:"Running a full-time NFL trauma center out of his starting lineup.", roasts:["My whole roster is on crutches and still outscored you!","Put your thumbs on the IR after that performance."] },
  { id:"tony", name:"Tony", team:"Italy America FC", color:"#10b981", bio:"Current #1 seed. Tracksuit boss cranking out unhinged AI league media.", roasts:["🤌 Madonn', what kind of score is that? I'm making an AI diss track right now.","Kiss the crown. League leader stays undefeated."] }
];
export const MANAGER_MAP = Object.fromEntries(MANAGERS.map(m => [m.id, m]));
export function randomRoast(excludeId) {
  const pool = MANAGERS.filter(m => m.id !== excludeId);
  const m = pool[Math.floor(Math.random() * pool.length)];
  return { manager: m, line: m.roasts[Math.floor(Math.random() * m.roasts.length)] };
}
