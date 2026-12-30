/* Rules engine: no drawing here. Tiles are numbered row * board size + column. Side 0 is the player at the bottom, side 1 the CPU at the top. */
(function(root){
const CHART={ // attacker: [weak to it, resists it, immune]
Normal:['','Rock Steel','Ghost'],Fire:['Grass Ice Bug Steel','Fire Water Rock Dragon',''],Water:['Fire Ground Rock','Water Grass Dragon',''],
Electric:['Water Flying','Electric Grass Dragon','Ground'],Grass:['Water Ground Rock','Fire Grass Poison Flying Bug Dragon Steel',''],
Ice:['Grass Ground Flying Dragon','Fire Water Ice Steel',''],Fighting:['Normal Ice Rock Dark Steel','Poison Flying Psychic Bug Fairy','Ghost'],
Poison:['Grass Fairy','Poison Ground Rock Ghost','Steel'],Ground:['Fire Electric Poison Rock Steel','Grass Bug','Flying'],
Flying:['Grass Fighting Bug','Electric Rock Steel',''],Psychic:['Fighting Poison','Psychic Steel','Dark'],
Bug:['Grass Psychic Dark','Fire Fighting Poison Flying Ghost Steel Fairy',''],Rock:['Fire Ice Flying Bug','Fighting Ground Steel',''],
Ghost:['Psychic Ghost','Dark','Normal'],Dragon:['Dragon','Steel','Fairy'],Dark:['Psychic Ghost','Fighting Dark Fairy',''],
Steel:['Ice Rock Fairy','Fire Water Electric Steel',''],Fairy:['Fighting Dragon Dark','Fire Poison Steel','']};
for(const k in CHART)CHART[k]=CHART[k].map(s=>s?s.split(' '):[]);

/* Attack: name, type, damage, shape, range, extras.
   Shapes: melee, within, exact, line (first piece), pass (any one in line), all (every opponent in line), area (around user), front3, block, diag, self, or a special one. */
const a=(n,t,d,s,r,x)=>Object.assign({n,t,d,s,r,dmg:d>0,area:undefined,boom:undefined,cost:undefined,d8:undefined,dt:undefined,ff:undefined,ffu:undefined,fixed:undefined,free:undefined,max:undefined,nt:undefined,pierce:undefined,slow:undefined,st:undefined,v:undefined,x:undefined},x);
const P={};
const mon=(k,types,hp,sp,ab,abText,a1,a2)=>P[k]={k,types:types.split('/'),hp,sp,ab,abText,atk:[a1,a2]};
mon('Charizard','Fire/Flying',10,2,'Blaze','+1 damage while at 5 HP or less.',
 a('Aerial Ace','Flying',4,'melee',1,{pierce:1,x:'Ignores protection and anything that weakens it.'}),a('Flamethrower','Fire',3,'line',3));
mon('Butterfree','Bug/Flying',9,3,'Compound Eyes','Its attacks ignore anything that blocks or reduces them.',
 a('Gust','Flying',3,'melee',1,{x:'Pushes the target straight back as far as it can go.'}),a('Sleep Powder','Grass',0,'within',2,{st:'slp',x:'Puts the target to sleep.'}));
mon('Blastoise','Water',11,2,'Torrent','Its attacks cost no energy while at 5 HP or less.',
 a('Hydro Pump','Water',3,'line',3),a('Skull Bash','Normal',5,'skull',1,{x:"Loads this turn and is protected on the opponent's next turn only. Release it on your next turn for free, or it is lost."}));
mon('Venusaur','Grass/Poison',11,2,'Overgrow','While at 5 HP or less, heals 1 HP when its attack does damage.',
 a('Razor Leaf','Grass',3,'all',2,{x:'Hits every opponent in the line.'}),a('Poisonpowder','Poison',0,'area',2,{st:'psn',area:1,x:'Poisons every opponent in range.'}));
mon('Persian','Normal',8,4,'Limber',"Can't be paralyzed, and can move through other pieces.",
 a('Fake Out','Normal',2,'pass',2,{x:'Hits past a piece in between.'}),a('Bite','Dark',4,'melee',1));
mon('Snorlax','Normal',14,1,'Thick Fat','Fire and Ice attacks do 2 less damage to it.',
 a('Body Slam','Normal',6,'melee',1),a('Hyper Beam','Normal',5,'all',3,{x:"Hits every opponent in the line. Snorlax can't move or attack next turn."}));
mon('Dodrio','Normal/Flying',6,3,'Run Away','All other friendly Pokémon get +1 speed.',
 a('Tri Attack','Normal',3,'line',2,{d8:1,x:'Can be aimed diagonally.'}),a('Drill Peck','Flying',4,'melee',1));
mon('Electrode','Electric',7,4,'Static','Paralyzes any opponent that attacks it while adjacent.',
 a('Thunder','Electric',4,'exact',2),a('Explosion','Normal',4,'area',3,{area:1,boom:1,x:'Hits every opponent in range and knocks out the user.'}));
mon('Dugtrio','Ground',7,4,'Arena Trap',"Adjacent opponents can't move, except Flying and Levitate.",
 a('Slash','Normal',4,'melee',1),a('Earthquake','Ground',3,'area',2,{area:1,ff:1,x:'Hits everything in range, including teammates and both crystals.'}));
mon('Magneton','Electric/Steel',8,2,'Magnet Pull',"Opposing Flying and Levitate Pokémon can't move through pieces.",
 a('Thunderbolt','Electric',3,'within',2),a('Lock On','',0,'within',3,{x:'The target takes +3 damage from attacks for the rest of the turn.'}));
mon('Tangela','Grass',11,2,'Leaf Guard',"Opposing Ground Pokémon can't move through pieces or use Dig. Tangela can't be pushed or pulled.",
 a('Stun Spore','Grass',0,'area',2,{st:'par',area:1,x:'Paralyzes every opponent in range.'}),a('Vine Whip','Grass',2,'line',3,{x:"Pulls the target in until it is adjacent to Tangela. The target can't move on its next turn. Hits crystals, but doesn't pull them."}));
mon('Weezing','Poison',13,2,'Stench','Poisoned opponents take 2 damage each turn instead of 1.',
 a('Smog','Poison',1,'within',2,{st:'psn',x:'Poisons the target.'}),a('Self-Destruct','Normal',4,'area',3,{area:1,boom:1,x:'Hits every opponent in range and knocks out the user.'}));
mon('Alakazam','Psychic',8,3,'Magic Guard','Only takes damage from attacks.',
 a('Psychic','Psychic',4,'within',2),a('Teleport','Psychic',0,'teleport',2,{x:'Moves a teammate within 2 to an empty tile within 2. It can still move and attack.'}));
mon('Clefable','Fairy',11,2,'Friend Guard','Adjacent teammates take 1 less damage from attacks.',
 a('Moonblast','Fairy',3,'line',3),a('Heal Bell','Normal',0,'self',2,{x:'Cures the statuses of Clefable and all teammates within 2.'}));
mon('Gengar','Ghost/Poison',6,3,'Cursed Body',"An attack that hits Gengar can't be used by that Pokémon next turn.",
 a('Shadow Ball','Ghost',3,'pass',3,{x:'Passes through pieces to hit any one target in the line.'}),a('Will-O-Wisp','Fire',0,'pass',3,{st:'brn',x:'Passes through pieces to burn any one target in the line.'}));
mon('Ampharos','Electric',11,2,'Plus','Its team gets +2 energy at the start of each turn.',
 a('Thunder Punch','Electric',2,'melee',1,{st:'par',x:'Paralyzes the target.'}),a('Signal Beam','Bug',2,'line',3));
mon('Heracross','Bug/Fighting',9,2,'Guts',"+2 damage while poisoned, burned or paralyzed, and Burn doesn't weaken it.",
 a('Megahorn','Bug',5,'melee',1),a('Reversal','Fighting',0,'melee',1,{dmg:true,v:1,dt:'Missing HP',x:'Damage equals the HP Heracross is missing.'}));
mon('Sneasel','Dark/Ice',8,4,'Pickpocket','Attacking a Pokémon leaves the opponent 2 less energy next turn, even at 0 damage, unless the target is protected.',
 a('Beat Up','Dark',2,'melee',1,{v:1,dt:'2+',x:'+1 damage for each teammate within 2.'}),a('Ice Shard','Ice',2,'pass',2,{x:'Hits past a piece in between.'}));
mon('Jynx','Ice/Psychic',7,3,'Forewarn','The first attack to hit it each turn does 2 less damage.',
 a('Lovely Kiss','Normal',2,'melee',1,{st:'slp',x:'Puts the target to sleep.'}),a('Blizzard','Ice',2,'area',2,{area:1,x:'Hits every opponent in range.'}));
mon('Tyranitar','Rock/Dark',13,2,'Sand Stream','At the end of its turn, every other Pokémon within 2 takes 1 damage, except Rock, Ground and Steel.',
 a('Rock Slide','Rock',5,'melee',1),a('Pursuit','Dark',2,'line',2,{x:'2 more damage if the target moves on its next turn.'}));
mon('Kingdra','Water/Dragon',9,2,'Sniper',"+1 damage if the target isn't adjacent.",
 a('Dragon Pulse','Dragon',2,'line',4),a('Whirlpool','Water',1,'within',2,{x:"The target can't move on its next turn."}));
mon('Magcargo','Fire/Rock',14,1,'Flame Body','Burns any opponent that attacks it while adjacent.',
 a('Lava Plume','Fire',4,'area',1,{area:1,ffu:1,x:'Hits every adjacent Pokémon, including teammates.'}),a('Yawn','Normal',0,'line',2,{st:'slp',x:'Puts the target to sleep.'}));
mon('Shuckle','Bug/Rock',12,2,'Sturdy','No single attack can do more than 3 damage to it.',
 a('Sweet Scent','Normal',0,'self',0,{x:'Gives your team 4 energy this turn.'}),a('Rock Throw','Rock',3,'line',2));
mon('Togetic','Fairy/Flying',10,2,'Serene Grace','Can use both attacks in the same turn.',
 a('Wish','Normal',0,'ally',2,{x:'A teammate heals 3 HP at the start of your next turn.'}),a('Fairy Wind','Fairy',2,'pass',2,{d8:1,x:'Can be aimed diagonally and hits past a piece in between.'}));
mon('Mr. Mime','Psychic/Fairy',8,2,'Filter',"Weaknesses don't add damage against it.",
 a('Reflect','Psychic',0,'self',2,{x:'Shields each teammate that is within 2 when you use it. They take 2 less damage from attacks until your next turn, wherever they move and even if Mr. Mime is knocked out. Doesn\'t cover Mr. Mime or the crystal.'}),a('Psybeam','Psychic',3,'line',3));
mon('Steelix','Steel/Ground',13,1,'Rock Head','Takes 1 less damage from attacks by adjacent opponents.',
 a('Iron Tail','Steel',4,'melee',1),a('Dig','Ground',3,'dig',2,{x:'Tunnels 1 or 2 spaces, then hits one opponent adjacent to where it surfaces, up to 3 spaces from where it started.'}));
mon('Machamp','Fighting',11,2,'No Guard','Attacks by and against it ignore anything that blocks or reduces damage.',
 a('Seismic Toss','Fighting',3,'toss',1,{x:'Then throws the target onto an empty tile within 2.'}),a('Cross Chop','Fighting',5,'melee',1));
mon('Dragonite','Dragon/Flying',10,2,'Multiscale','Takes 2 less damage from attacks while at full HP.',
 a('Dragon Claw','Dragon',4,'melee',1),a('Dragon Dance','Dragon',0,'self',0,{x:'On its next turn only, Dragonite has +2 speed and its attack does +2 damage.'}));
mon('Misdreavus','Ghost',9,3,'Levitate','Immune to Ground attacks and Arena Trap, and can move over other pieces.',
 a('Perish Song','Normal',0,'within',2,{x:"At the end of the target's third turn, both are knocked out, unless Misdreavus is KO'd first."}),a('Hex','Ghost',3,'within',2,{x:'+2 damage if the target has a status.'}));
mon('Forretress','Bug/Steel',11,1,'Overcoat','Immune to anything that hits an area.',
 a('Gyro Ball','Steel',0,'melee',1,{dmg:true,v:1,dt:'2 + speed',x:"Damage is 2 plus the target's current speed."}),a('Toxic Spikes','Poison',0,'spikes',2,{x:'Places 2 hidden spikes, up to 4 on the board. Each poisons an opponent that enters, then disappears.'}));
mon('Nidoking','Poison/Ground',11,2,'Poison Point','Poisons any opponent that attacks it while adjacent.',
 a('Poison Jab','Poison',3,'melee',1,{st:'psn',x:'Poisons the target.'}),a('Earth Power','Ground',3,'within',2));
mon('Starmie','Water/Psychic',8,3,'Natural Cure','Cured of any status after attacking an opponent, even at 0 damage, unless the target is protected.',
 a('Rapid Spin','Normal',2,'melee',1,{x:'Clears all spikes from the whole board, unless the target is immune or protected.'}),a('Surf','Water',3,'block',2,{area:1,ff:1,x:'Hits everything in a block 3 wide and 2 deep, including teammates.'}));
mon('Scizor','Bug/Steel',10,2,'Technician',"Its team's attacks with 2 or less base damage do +1 damage, including its own.",
 a('U-turn','Bug',3,'melee',1,{x:'Then Scizor can move up to 2 more spaces, unless the target was protected.'}),a('Bullet Punch','Steel',2,'melee',1,{cost:0,x:'Costs no energy.'}));
mon('Politoed','Water',11,2,'Damp','Nobody can use Explosion or Self-Destruct.',
 a('Helping Hand','Normal',0,'ally',2,{x:"A teammate's next attack this turn does +3 damage to every target."}),a('Bubble Beam','Water',2,'line',3,{slow:1,x:'The target has -1 speed on its next turn.'}));
mon('Cloyster','Water/Ice',10,2,'Shell Armor','Takes 2 less damage from attacks by adjacent opponents, and 1 more from opponents that aren\'t adjacent.',
 a('Spikes','Ground',0,'spikes',2,{x:'Places 2 hidden spikes, up to 4 on the board. Each does 2 damage to an opponent that enters, then disappears.'}),a('Icicle Spear','Ice',2,'spear',3,{x:'Fires in up to 2 directions, including diagonally.'}));
mon('Houndoom','Dark/Fire',8,3,'Flash Fire','Takes no damage from Fire attacks. Being hit by one gives its next attack +3 damage.',
 a('Heat Wave','Fire',2,'front3',1,{st:'brn',area:1,x:'Hits and burns every opponent in the 3 tiles in front.'}),a('Foul Play','Dark',0,'melee',1,{dmg:true,v:1,dt:"Target's best",x:"Damage equals the target's strongest attack, at least 2."}));
mon('Hitmontop','Fighting',10,2,'Intimidate','Opponents within 2 do 1 less damage with their attacks.',
 a('Triple Kick','Fighting',3,'area',1,{max:3,x:'Hits up to 3 adjacent opponents.'}),a('Sucker Punch','Dark',2,'melee',1,{dt:'2 or 5',x:'5 damage if the target attacked on its last turn.'}));
mon('Arcanine','Fire',10,3,'Justified','+1 damage against any opponent that damaged your Pokémon on its last turn.',
 a('Fire Fang','Fire',2,'melee',1,{st:'brn',x:'Burns the target.'}),a('Extreme Speed','Normal',3,'line',3,{x:'Dashes in a straight line until it is adjacent to the target, then hits it.'}));
mon('Sunflora','Grass',10,2,'Solar Power','Can pay 2 more energy for 2 more damage.',
 a('Solar Beam','Grass',3,'line',2),a('Giga Drain','Grass',2,'melee',1,{x:'If it does damage, Sunflora heals 2 HP.'}));
mon('Espeon','Psychic',8,3,'Magic Bounce','Once per turn, for 1 energy, moves a status from itself or a teammate within 2 to an enemy within 2.',
 a('Future Sight','Psychic',3,'future',3,{area:1,x:"Choose 3 hidden tiles. Opponents there at the end of their turn take the damage."}),a('Baton Pass','Normal',0,'swap',9,{x:'Switches places with any teammate.'}));
mon('Aerodactyl','Rock/Flying',7,4,'Pressure',"Opposing attacks that would hit it cost 1 more energy.",
 a('Stone Edge','Rock',4,'melee',1),a('Roar','Normal',0,'roar',2,{x:"Moves an opponent up to 2 spaces along a path you choose."}));
mon('Porygon2','Normal',11,2,'Analytic','+1 damage against opponents that are currently faster.',
 a('Trick Room','Psychic',0,'self',0,{x:"Slow Pokémon become fast and fast ones become slow, on both teams: 1 speed becomes 4, 2 becomes 3, 3 becomes 2 and 4 becomes 1. Lasts for the rest of this turn and all of your opponent's next turn. Other speed boosts and drops apply after the swap. Using it while it's active ends it."}),a('Ice Beam','Ice',3,'line',3));
mon('Marowak','Ground',9,2,'Lightning Rod','Electric attacks aimed at teammates within 2 hit Marowak instead.',
 a('Bonemerang','Ground',2,'all',3,{dt:'2, then 2',free:1,x:'Hits every opponent in the line, then again at the start of your next turn.'}),a('Retaliate','Normal',3,'melee',1,{dt:'3 or 6',x:"6 damage if one of your Pokémon was knocked out on the opponent's last turn."}));
mon('Umbreon','Dark',13,2,'Synchronize','An opponent that gives it a status gets the same one.',
 a('Taunt','Dark',0,'within',3,{x:'For 3 turns, the target can only use attacks that do damage.'}),a('Payback','Dark',3,'melee',1,{dt:'3 or 5',x:"5 damage if Umbreon took damage on the opponent's last turn."}));
mon('Lanturn','Water/Electric',12,2,'Volt Absorb','Electric attacks heal it for 2 instead of hurting it.',
 a('Discharge','Electric',2,'within',2,{x:'Jumps to every opponent adjacent to one it hit, and keeps going.'}),a('Waterfall','Water',4,'melee',1));
mon('Victreebel','Grass/Poison',10,2,'Gluttony','Heals 2 HP when it spits out an opponent.',
 a('Sludge Bomb','Poison',4,'exact',2),a('Swallow','Normal',4,'melee',1,{x:'Takes the target off the board until your next turn, then spits it out for the damage.'}));
mon('Azumarill','Water/Fairy',11,2,'Huge Power',"+2 damage if it hasn't used its standard movement this turn.",
 a('Play Rough','Fairy',4,'melee',1),a('Aqua Jet','Water',2,'pass',2,{x:'Hits past a piece in between.'}));
mon('Exeggutor','Grass/Psychic',13,1,'Harvest',"Heals 1 HP at the end of its turn if it didn't use its standard movement.",
 a('Egg Bomb','Normal',1,'bomb',4,{area:1,x:'Hits every opponent on the chosen tile and the 4 adjacent to it.'}),a('Wood Hammer','Grass',6,'melee',1,{x:'Exeggutor takes 2 damage.'}));
mon('Quagsire','Water/Ground',13,1,'Unaware',"Opponents' damage bonuses don't work against it.",
 a('Encore','Normal',0,'within',3,{x:'For 3 turns, the target can only repeat its last attack. It must have attacked already.'}),a('Mud Shot','Ground',3,'line',2,{slow:1,x:'The target has -1 speed on its next turn.'}));
mon('Venomoth','Bug/Poison',9,3,'Tinted Lens',"Resistances don't reduce its damage.",
 a('Disable','Normal',0,'within',3,{x:"For 3 turns, the target can't use its last attack. It must have attacked already."}),a('Silver Wind','Bug',3,'area',1,{area:1,d8:1,x:'Hits every surrounding opponent, including diagonally.'}));
mon('Skarmory','Steel/Flying',9,2,'Weak Armor',"After an opponent's attack damages it, +2 speed on its next turn.",
 a('Steel Wing','Steel',3,'melee',1,{x:'Skarmory takes 1 less damage from attacks until your next turn, unless the target was protected.'}),a('Air Cutter','Flying',2,'fly',3,{x:'Flies 2 or 3 spaces in a straight line to an empty tile and hits every opponent it passes over.'}));
mon('Piloswine','Ice/Ground',12,2,'Snow Cloak','Takes 1 less damage from attacks by opponents that are not adjacent.',
 a('Take Down','Normal',4,'line',3,{x:'Charges in a straight line until it is adjacent to the target, then hits it. Piloswine takes 2 damage.'}),a('Icy Wind','Ice',2,'front3',1,{area:1,slow:1,x:'Hits every opponent in the 3 tiles in front. They have -1 speed on their next turn.'}));
mon('Golem','Rock/Ground',13,1,'Sand Veil','Takes 1 less damage from attacks while adjacent to a boulder.',
 a('Rock Tomb','Rock',2,'tomb',2,{area:1,x:"Drops a boulder on an empty tile and hits every opponent adjacent to it. The boulder blocks the way like a Pokémon would, for 3 of the opponent's turns."}),a('Rollout','Rock',2,'melee',1,{dt:'2, 4 or 6',x:'Does 2 more each turn in a row that it hits, up to 6.'}));
mon('Lapras','Water/Ice',11,1,'Hydration',"While adjacent to a Water type on either side, it can't have a status and any it has is cured.",
 a('Dive','Water',0,'ferry',2,{x:'Dives up to 2 spaces in a straight line, under anything in the way. It can bring one surrounding teammate, who surfaces on any empty tile surrounding Lapras.'}),a('Freeze-Dry','Ice',3,'line',2,{d8:1,x:'Can aim diagonally. Strong against Water types.'}));
mon('Raticate','Normal',8,3,'Hustle','Can move again for free after knocking out an opponent.',
 a('Super Fang','Normal',0,'melee',1,{dmg:true,v:1,nt:1,dt:'Half of HP',x:"Takes half of the target's current HP, rounded up. No effect on protected Pokémon."}),a('Crunch','Dark',3,'melee',1,{x:'The target takes +1 damage from other attacks this turn.'}));
mon('Noctowl','Normal/Flying',11,2,'Keen Eye','Reveals hidden enemy tiles within 3.',
 a('Night Shade','Ghost',3,'within',2,{fixed:1,x:'Always exactly 3 damage, whatever the matchup, bonuses or reductions. No effect on Normal types or protected Pokémon.'}),a('Feather Dance','Flying',0,'within',3,{x:"The target's attacks do 3 less damage on its next turn."}));
mon('Pinsir','Bug',10,2,'Mold Breaker',"Its attacks ignore the target's ability.",
 a('Guillotine','Normal',0,'melee',1,{dmg:true,v:1,nt:1,dt:'Knockout',x:'Knocks out a target at 5 HP or less. Does nothing above that, or to protected Pokémon.'}),a('X-Scissor','Bug',3,'diag',1,{area:1,x:'Hits every opponent on the 4 diagonal tiles.'}));
mon('Hypno','Psychic',11,2,'Insomnia',"Opponents take 1 damage when they wake up.",
 a('Hypnosis','Psychic',0,'within',2,{st:'slp',x:'Puts the target to sleep.'}),a('Dream Eater','Psychic',3,'melee',1,{dt:'3 or 6',x:'6 damage to a sleeping target, and Hypno heals 3 HP.'}));
mon('Jolteon','Electric',7,4,'Quick Feet','+1 damage if its standard movement ended at least 2 spaces from where it started.',
 a('Volt Switch','Electric',2,'voltsw',1,{x:'Then Jolteon can switch places with a teammate, unless the target is immune or protected.'}),a('Pin Missile','Bug',1,'pin',2,{x:'Hits up to 2 different opponents.'}));
mon('Ninetales','Fire',9,3,'Drought','Burned opponents take 1 damage at the end of their turn.',
 a('Inferno','Fire',1,'line',2,{st:'brn',x:'Burns the target.'}),a('Extrasensory','Psychic',3,'within',2));
mon('Rhydon','Ground/Rock',13,2,'Reckless','Opponents your team pushes into a piece or the edge take 2 more damage.',
 a('Dragon Tail','Dragon',2,'melee',1,{x:'Pushes the target up to 2 spaces straight back.'}),a('Rock Blast','Rock',3,'line',2));

mon('Primeape','Fighting',8,3,'Anger Point',"After an opponent's attack damages it, Outrage costs 2 less on its next turn.",
 a('Outrage','Dragon',6,'melee',1,{cost:4,x:'Costs 4 energy.'}),a('Rage Fist','Ghost',2,'melee',1,{v:1,dt:'2+',x:'+1 damage for each teammate that has been knocked out.'}));
mon('Gyarados','Water/Flying',10,2,'Moxie','After it knocks out an opponent, its attacks do +2 damage on its next turn.',
 a('Aqua Tail','Water',4,'melee',1),a('Twister','Dragon',2,'front3',1,{area:1,x:'Hits every opponent in the 3 tiles in front, then pushes each 1 space straight back.'}));
mon('Magmar','Fire',9,3,'Vital Spirit',"Magmar and adjacent teammates can't be put to sleep.",
 a('Overheat','Fire',5,'line',2,{x:"Magmar's attacks do 3 less damage on its next turn."}),a('Low Kick','Fighting',2,'melee',1,{v:1,dt:'7 - speed',x:"Damage is 7 minus the target's base speed. Does 2 to a crystal."}));
let N=8;const X=t=>t%N,Y=t=>(t/N)|0,at=(x,y)=>x>=0&&y>=0&&x<N&&y<N?y*N+x:-1;
const dist=(p,q)=>Math.abs(X(p)-X(q))+Math.abs(Y(p)-Y(q));
const D4=[[0,-1],[1,0],[0,1],[-1,0]],D8=[...D4,[1,-1],[1,1],[-1,1],[-1,-1]];
const step=(t,d,n=1)=>at(X(t)+d[0]*n,Y(t)+d[1]*n);
let ALL=[...Array(64).keys()];
const near=(t,r)=>ALL.filter(q=>q!==t&&dist(t,q)<=r);
const dirOf=(p,q)=>[Math.sign(X(q)-X(p)),Math.sign(Y(q)-Y(p))];
const on=u=>!u.out&&!u.sw;
const NM={slp:'asleep',par:'paralyzed',psn:'poisoned',brn:'burned'};
const has=(u,ty)=>{if(u.totem)return false;const y=P[u.k].types;return y[0]===ty||y[1]===ty};
const nm=u=>u.totem?(u.side?"CPU's crystal":'Your crystal'):(u.side?"CPU's ":'Your ')+u.k;

/* ---------- state ---------- */
/* Every piece has the same fields in the same order, which keeps copying fast. */
function Unit(o){this.id=o.id;this.dbT=o.dbT;this.dbI=o.dbI;this.waT=o.waT;this.ddT=o.ddT;this.wgT=o.wgT;this.roT=o.roT;this.roN=o.roN;this.k=o.k;this.side=o.side;this.t=o.t;this.hp=o.hp;this.max=o.max;this.totem=o.totem;this.st=o.st;this.used=o.used;this.moved=o.moved;this.mv=o.mv;this.atkT=o.atkT;this.bonus=o.bonus;this.crT=o.crT;this.dealtT=o.dealtT;this.dis=o.dis;this.encT=o.encT;this.featT=o.featT;this.flashT=o.flashT;this.fwT=o.fwT;this.guardT=o.guardT;this.helpT=o.helpT;this.hurtT=o.hurtT;this.last=o.last;this.loadT=o.loadT;this.lockT=o.lockT;this.lockWhy=o.lockWhy;this.mbT=o.mbT;this.noSlp=o.noSlp;this.out=o.out;this.perBy=o.perBy;this.perT=o.perT;this.purT=o.purT;this.refT=o.refT;this.rootT=o.rootT;this.slowN=o.slowN;this.slowT=o.slowT;this.spit=o.spit;this.sw=o.sw;this.swBy=o.swBy;this.tauT=o.tauT;this.wakeT=o.wakeT;this.seen=o.seen;this.angT=o.angT;this.loT=o.loT;this.moxT=o.moxT;this.item=o.item;this.itT=o.itT;}
const TOT=[59,3]; // whoever goes first has theirs left of centre, the other right of centre, so they share a column
/* Board size: 8, or 9 with nobody allowed to start on a corner. Totems stand in the middle of each back row. */
function setBoard(n,first=0){N=n;ALL=[...Array(n*n).keys()];const x=first?n>>1:(n-1)>>1;TOT[0]=n*(n-1)+x;TOT[1]=x}
const size=()=>N;
function newGame(teams,orders,first=0,items){setBoard(N,first); // orders: tile for each unit
  const S={N,T:0,first,turn:first,energy:[0,0],units:[],spikes:[],fs:[],boom:[],wish:[],ko:[-9,-9],drain:[0,0],trick:-1,win:null,log:[],ev:[],sid:0,rocks:[]};
  teams.forEach((tm,s)=>tm.forEach((k,i)=>S.units.push(new Unit({id:S.units.length,k,side:s,t:orders[s][i],hp:P[k].hp,max:P[k].hp,st:null,used:[],moved:0,mv:0,item:items&&items[s]&&items[s][i]||undefined}))));
  for(const s of[0,1])S.units.push(new Unit({id:12+s,k:'Totem',totem:1,side:s,t:TOT[s],hp:16,max:16,st:null,used:[]}));
  begin(S);return S;
}
function clone(S,sim){const C=Object.assign({},S,{energy:S.energy.slice(),drain:S.drain.slice(),ko:S.ko.slice(),units:S.units.map(u=>{const c=new Unit(u);c.used=u.used.slice();return c}),
  spikes:S.spikes.map(o=>Object.assign({},o)),fs:S.fs.map(o=>Object.assign({},o,{seen:o.seen.slice()})),boom:S.boom.slice(),wish:S.wish.slice(),ev:sim?null:[],log:sim?null:S.log.slice()});return C}
/* What one side can know (fsOn: a Future Sight is on its way, but not where): the other side's unseen spikes and Future Sight tiles are removed. */
function view(S,side){const C=clone(S,true);C.fsOn=S.fs.map(f=>({by:f.by,side:f.side,T:f.T}));C.spikes=C.spikes.filter(p=>p.side===side||p.seen);C.fs=C.fs.filter(f=>f.side===side||f.seen.length).map(f=>f.side===side?f:Object.assign({},f,{tiles:f.seen}));return C}
const log=(S,m)=>{if(S.log)S.log.push(m)};
const ev=(S,e)=>{if(S.ev)S.ev.push(e)};
const get=(S,id)=>{const u=S.units[id];return u&&u.id===id?u:S.units.find(u=>u.id===id)};
const pieceAt=(S,t)=>{for(const u of S.units)if(u.t===t&&on(u))return u;return null};
const reserved=(S,t)=>S.units.some(u=>u.t===t&&u.sw&&!u.out);
const rockAt=(S,t)=>!!S.rocks&&S.rocks.some(r=>r.t===t);
const empty=(S,t)=>t>=0&&!pieceAt(S,t)&&!reserved(S,t)&&!rockAt(S,t);
const team=(S,s)=>S.units.filter(u=>u.side===s&&!u.totem&&on(u));
const foes=(S,s)=>S.units.filter(u=>u.side!==s&&on(u));
const alive=(S,s,k)=>S.units.some(u=>u.side===s&&u.k===k&&on(u));

/* ---------- held items ----------
   Only in tournaments that allow them. Everyone can see them. A gem's code carries its type, like gemFire. */
const ITEMS={claw:['Quick Claw','+1 speed for one turn. Used up when the holder moves past its normal speed.'],
band:['Choice Band','+1 damage, but the holder is locked into the first attack it uses.'],
scarf:['Choice Scarf','+1 speed, but the holder is locked into the first attack it uses.'],
life:['Life Orb','Once per turn, an attack does +1 damage and the holder takes 1 damage.'],
belt:['Expert Belt','Attacks that hit a weakness do +1 damage.'],
gem:['Type Gem',"The holder's first attack of that type does +1 damage. Then used up."],
scope:['Scope Lens','+1 range on a line attack. Used up when it reaches the extra tile.'],
sash:['Focus Sash',"At full HP, takes at most 2 damage from an attack. Used up when it helps."],
vest:['Assault Vest',"Takes 1 less damage from attacks that aren't adjacent, but can only use damaging attacks."],
sitrus:['Sitrus Berry','Heals 2 HP the first time the holder drops below half of its HP.'],
bell:['Shell Bell',"Once per turn, heals 1 HP when the holder's attack does damage."],
sludge:['Black Sludge','At the end of your turn, a Poison type heals 1 HP. Any other holder loses 1 HP.'],
coin:['Amulet Coin','Once per turn, gives you 1 energy after the holder attacks.'],
lum:['Lum Berry',"Cures the holder's first status right away."],
herb:['Mental Herb','Blocks the first Taunt, Encore, Disable or Cursed Body. Then used up.'],
shed:['Shed Shell',"Speed can't be lowered. Arena Trap, Whirlpool and Vine Whip can't stop it from moving."],
balloon:['Air Balloon',"Ground attacks and spikes can't hurt the holder. Pops the first time another attack hits it."],
boots:['Heavy-Duty Boots',"Spikes don't affect the holder, and it can move through boulders."],
eject:['Eject Button','When hit by an attack, the holder moves next to your crystal. Then used up.']};
const itemOf=c=>!c?null:c.startsWith('gem')?[c.slice(3)+' Gem',`Its first ${c.slice(3)} attack does +1 damage. Then used up.`]:ITEMS[c];
/* every item code this Pokémon can hold */
const itemsFor=k=>Object.keys(ITEMS).flatMap(c=>c==='gem'?[...new Set(P[k].atk.filter(q=>q.dmg&&!q.fixed&&q.t&&!['Super Fang','Guillotine'].includes(q.n)).map(q=>'gem'+q.t))]:[c]);
/* a team's items: one each, never two the same. Gems of different types are different items. */
const itemsOk=(tm,L)=>Array.isArray(L)&&L.length===tm.length&&L.every((c,i)=>!c||typeof c==='string'&&itemsFor(tm[i]).includes(c))&&new Set(L.filter(Boolean)).size===L.filter(Boolean).length;
function spend(S,u,why){log(S,nm(u)+"'s "+itemOf(u.item)[0]+' '+why+'.');ev(S,{k:'t',t:u.t,m:itemOf(u.item)[0]});u.item=undefined}
const herb=(S,u)=>u.item==='herb'&&(spend(S,u,'blocked it'),true);
const boots=(S,u,t)=>u.item==='boots'&&rockAt(S,t)&&!pieceAt(S,t)&&!reserved(S,t);

/* ---------- speed and movement ---------- */
function speedInfo(S,u){
  if(u.totem)return{sp:0,cost:0};
  let sp=P[u.k].sp;if(S.T<=S.trick)sp=5-sp;if(u.item==='scarf')sp++;
  if(u.k!=='Dodrio'&&alive(S,u.side,'Dodrio'))sp++;
  if(u.waT===S.T)sp+=2;if(u.ddT===S.T)sp+=2;
  let cost=1;if(u.st==='par'){if(u.item==='shed')cost=2;else if(sp>1){sp--;cost=2}else cost=3}
  if(u.slowT===S.T&&u.item!=='shed')sp=Math.max(0,sp-(u.slowN||1));
  return{sp,cost};
}
const floats=u=>has(u,'Flying')||u.k==='Misdreavus';
function canPass(S,u){
  if(u.k==='Persian')return true;
  if(floats(u)&&!alive(S,1-u.side,'Magneton'))return true;
  return has(u,'Ground')&&!alive(S,1-u.side,'Tangela');
}
const trapped=(S,u)=>!floats(u)&&foes(S,u.side).some(f=>f.k==='Dugtrio'&&dist(f.t,u.t)===1);
/* A player walks one tile at a time. S.step is the walk still under way: it ends when it attacks or anyone else acts. */
const going=(S,u)=>!!S.step&&S.step.id===u.id&&S.step.left>0&&u.side===S.turn;
const span=(S,u)=>going(S,u)?S.step.left:u.bonus||speedInfo(S,u).sp+(u.item==='claw'?1:0);
/* The tiles one tap can reach: the ones next to it, and the first free one past pieces it can pass when there is no way around as short. */
function steps(S,u){
  const R={};if(whyNoMove(S,u))return R;const max=span(S,u),pass=canPass(S,u),free={};
  let F=[u.t];for(let n=1;n<=max;n++){const N=[];for(const t of F)for(const d of D4){const q=step(t,d);if(q<0||free[q]||q===u.t||!empty(S,q))continue;free[q]=n;N.push(q)}F=N}
  for(const t in free)if(free[t]===1)R[t]=[+t];
  if(pass||u.item==='boots'&&S.rocks&&S.rocks.length){let G=[[]];const seen=new Set([u.t]);for(let n=1;n<=max;n++){const N=[];for(const p of G)for(const d of D4){const q=step(p.length?p[p.length-1]:u.t,d);if(q<0||seen.has(q))continue;const np=p.concat(q);if(empty(S,q)){if(n>1&&!R[q]&&!(free[q]<=n))R[q]=np}else if(pass||boots(S,u,q)){seen.add(q);N.push(np)}}G=N}}
  return R}
function whyNoMove(S,u){
  if(!on(u)||u.side!==S.turn)return'Not available';
  if(u.st==='slp')return'Asleep';if(u.lockT===S.T)return u.lockWhy||"Can't act this turn";
  if(going(S,u))return'';if(u.item==='shed'){}else if(u.rootT===S.T)return'Held in place';else if(trapped(S,u))return'Trapped by Dugtrio';
  if(u.bonus)return'';
  if(u.moved)return'Already moved';if(u.used.length)return'Already attacked';
  const i=speedInfo(S,u);if(!i.sp&&u.item!=='claw')return'Speed is 0';if(S.energy[u.side]<i.cost)return'Not enough energy';return'';
}
/* Tiles this Pokémon can reach: {tile: path}. Paths avoid spikes the side knows about when it can. */
function moves(S,u){
  if(whyNoMove(S,u))return{};
  const max=span(S,u),pass=canPass(S,u),R={};
  const bad=new Set(floats(u)?[]:S.spikes.filter(p=>p.side!==u.side&&p.seen).map(p=>p.t));
  for(const avoid of[true,false]){
    let F=[[u.t]],seen=new Set([u.t]);
    for(let n=0;n<max;n++){const N=[];
      for(const path of F)for(const d of D4){const q=step(path[path.length-1],d);
        if(q<0||seen.has(q)||(avoid&&bad.has(q)))continue;const e=empty(S,q);if(!e&&!pass&&!boots(S,u,q))continue;
        seen.add(q);const np=path.concat(q);N.push(np);if(e&&!R[q])R[q]=np.slice(1)}
      F=N}
    if(!bad.size)break}
  return R;
}
function legalPath(S,u,path){
  if(whyNoMove(S,u)||!path.length||path.length>span(S,u))return false;
  const pass=canPass(S,u);let c=u.t;
  for(let i=0;i<path.length;i++){if(path[i]<0||dist(c,path[i])!==1)return false;c=path[i];if(!empty(S,c)&&!((pass||boots(S,u,c))&&c!==u.t&&i<path.length-1))return false}
  return true;
}
function enter(S,u,t){ // walks, is pushed, or lands on t; spikes only hurt the other side
  u.t=t;if(!on(u)||floats(u)||u.item==='boots'||u.item==='balloon')return;
  for(const p of S.spikes.filter(p=>p.t===t&&p.side!==u.side)){
    if(p.kind==='tox'){
      if(has(u,'Steel'))continue;
      S.spikes=S.spikes.filter(q=>q!==p);S.hid=1;
      if(has(u,'Poison')){log(S,nm(u)+' soaked up a toxic spike.');continue}
      log(S,nm(u)+' stepped on a toxic spike.');ev(S,{k:'t',t,m:'Toxic spike'});status(S,u,'psn',null);
    }else{S.spikes=S.spikes.filter(q=>q!==p);S.hid=1;log(S,nm(u)+' stepped on a spike.');if(u.k!=='Alakazam')hurt(S,u,2,null)}
    if(!on(u))return}
}
function doMove(S,id,path,o={}){
  const u=get(S,id);if(!legalPath(S,u,path))return false;
  const go=going(S,u),from=go?S.step.from:u.t,left=span(S,u)-path.length,nm0=(go?S.step.nm:u.bonus?99:speedInfo(S,u).sp)-path.length;S.hid=0;
  if(go);else if(u.bonus){u.bonus=0}else{S.energy[u.side]-=speedInfo(S,u).cost;u.moved=1}
  if(nm0<0&&u.item==='claw')spend(S,u,'gave it an extra step');
  for(const t of path){enter(S,u,t);if(!on(u))break;if(u.k==='Noctowl')reveal(S)}
  if(!u.used.length)u.mv=dist(from,u.t);
  S.step=o.step&&left>0&&on(u)?{id,left,from,nm:nm0}:null;
  if(on(u)&&u.purT===S.T){u.purT=-1;log(S,'Pursuit catches '+nm(u)+'.');hurt(S,u,2,null)}
  reveal(S);check(S);return true;
}

/* ---------- damage ---------- */
const TM={};for(const ty in CHART){TM[ty]={};for(const k in P){let m=0;const c=CHART[ty];for(const d of P[k].types){if(c[2].includes(d)){m=-3;break}if(c[0].includes(d))m++;if(c[1].includes(d))m--}TM[ty][k]=m}}
function typeMod(S,ty,u,g){
  if(g.totem||!ty)return 0;
  const mold=u.k==='Pinsir';let m=0;
  if(ty==='Ground'&&(g.k==='Misdreavus'&&!mold||g.item==='balloon'))return-3;
  m=TM[ty][g.k];if(m===-3)return m;
  if(m>0&&g.k==='Mr. Mime'&&!mold)m=0;if(m<0&&u.k==='Venomoth')m=0;

  return m;
}
function best(k){let m=0;for(const q of P[k].atk)if(q.dmg&&!q.v)m=Math.max(m,q.d);return m}
function base(S,u,g,q){
  switch(q.n){
    case'Reversal':return u.max-u.hp;
    case'Beat Up':return 2+team(S,u.side).filter(f=>f!==u&&dist(f.t,u.t)<=2).length;
    case'Gyro Ball':return 2+speedInfo(S,g).sp;
    case'Foul Play':return Math.max(2,g.totem?0:best(g.k));
    case'Low Kick':return g.totem?2:7-P[g.k].sp;
    case'Rage Fist':return 2+S.units.filter(f=>f.side===u.side&&!f.totem&&f.out).length;
    case'Rollout':return 2+2*(u.roT===S.T-2?Math.min(2,u.roN):0);
    case'Hex':return q.d+(g.st?2:0);
    case'Sucker Punch':return g.atkT===S.T-1?5:2;
    case'Payback':return u.hurtT===S.T-1?5:3;
    case'Retaliate':return S.ko[u.side]===S.T-1?6:3;
    case'Dream Eater':return g.st==='slp'?6:3;
  }
  return q.d;
}
/* why, when given, collects every step of the sum as [amount, reason] for the battle log. */
function calc(S,u,g,q,o={},why){const d=calc0(S,u,g,q,o,why);
  if(d>2&&sashed(u,g,q)){if(why)why.push([2-d,'Focus Sash']);return 2}return d}
/* Attacks that ignore anything that reduces them ignore the sash too. */
const sashed=(u,g,q)=>g.item==='sash'&&g.hp===g.max&&!q.fixed&&!q.pierce&&u.k!=='Butterfree'&&u.k!=='Machamp'&&g.k!=='Machamp';
function calc0(S,u,g,q,o={},why){
  const mold=u.k==='Pinsir',ng=u.k==='Machamp'||g.k==='Machamp',ign=q.pierce||u.k==='Butterfree'||ng;
  const cap=d=>g.k==='Shuckle'&&!ign&&!mold&&d>3?(why&&why.push([3-d,P.Shuckle.ab]),3):d;
  if(q.fixed)return has(g,'Normal')?0:3;
  if(q.n==='Super Fang')return g.totem||has(g,'Ghost')?0:cap(Math.ceil(g.hp/2));
  if(q.n==='Guillotine')return g.totem||has(g,'Ghost')||g.hp>5?0:g.hp;
  const adj=!o.remote&&dist(u.t,g.t)===1;
  let d=base(S,u,g,q);const low=d<=2;if(why)why.push([d,'base']);
  const add=(n,w)=>{d+=n;if(why)why.push([n,w])},mine=k=>P[k].ab;
  if(!(g.k==='Quagsire'&&!mold)&&!o.remote){
    if(u.k==='Charizard'&&u.hp<=5)add(1,mine(u.k));
    if(u.k==='Heracross'&&u.st&&u.st!=='slp')add(2,mine(u.k));
    if(u.k==='Azumarill'&&!u.moved)add(2,mine(u.k));
    if(u.k==='Kingdra'&&!adj)add(1,mine(u.k));
    if(low&&alive(S,u.side,'Scizor'))add(1,mine('Scizor'));
    if(u.k==='Jolteon'&&u.mv>=2)add(1,mine(u.k));if(u.moxT===S.T)add(2,mine('Gyarados'));if(u.ddT===S.T)add(2,'Dragon Dance');
    if(u.k==='Arcanine'&&g.dealtT===S.T-1&&!g.totem)add(1,mine(u.k));
    if(u.k==='Porygon2'&&!g.totem&&speedInfo(S,g).sp>speedInfo(S,u).sp)add(1,mine(u.k));
    if(o.help)add(3,'Helping Hand');if(o.flash)add(3,mine('Houndoom'));if(o.solar)add(2,'extra energy');
    if(g.loT===S.T)add(3,'Lock On');if(u.item==='band')add(1,'Choice Band');if(u.item==='gem'+q.t)add(1,q.t+' Gem');if(u.item==='life'&&u.itT!==S.T&&!o.remote)add(1,'Life Orb');if(u.item==='belt'&&typeMod(S,q.t,u,g)>0)add(1,'Expert Belt');if(g.crT===S.T)add(1,'Crunch');
  }
  const tm=typeMod(S,q.t,u,g);d+=tm;if(why)typeWhy(q.t,g,tm,u,why);if(q.n==='Freeze-Dry'&&!g.totem&&has(g,'Water'))add(2,'Freeze-Dry against Water');
  if(!o.remote){
    if(u.st==='brn'&&u.k!=='Heracross'&&!g.totem)add(-2,'burned');
    if(!ign){if(u.featT===S.T)add(-3,u.k==='Magmar'?'weakened':'Feather Dance');if(foes(S,u.side).some(f=>f.k==='Hitmontop'&&dist(f.t,u.t)<=2)&&g.side!==u.side)add(-1,mine('Hitmontop'))}
  }
  if(!g.totem){
    if(!ign){
      if(g.refT>=S.T)add(-2,'Reflect');if(g.item==='vest'&&!adj&&g.side!==u.side)add(-1,'Assault Vest');if(g.wgT===S.T&&g.side!==u.side)add(-1,'Steel Wing');if(g.k==='Golem'&&!mold&&g.side!==u.side&&(S.rocks||[]).some(r=>dist(r.t,g.t)===1))add(-1,mine(g.k));
      if(g.k!=='Clefable'&&team(S,g.side).some(f=>f.k==='Clefable'&&dist(f.t,g.t)===1))add(-1,mine('Clefable'));
      if(!mold){
        if(g.k==='Snorlax'&&(q.t==='Fire'||q.t==='Ice'))add(-2,mine(g.k));
        if(g.k==='Steelix'&&adj&&g.side!==u.side)add(-1,mine(g.k));
        if(g.k==='Piloswine'&&!adj&&g.side!==u.side)add(-1,mine(g.k));
        if(g.k==='Cloyster'&&adj&&g.side!==u.side)add(-2,mine(g.k));
        if(g.k==='Dragonite'&&g.hp===g.max)add(-2,mine(g.k));
        if(g.k==='Jynx'&&g.fwT!==S.T)add(-2,mine(g.k));
      }}
    if(g.k==='Cloyster'&&!adj&&!mold)add(1,mine(g.k));
  }
  return cap(Math.max(0,d));
}
/* The type matchup, one line for each of the target's types that matters */
function typeWhy(ty,g,m,u,why){
  if(g.totem||!ty)return;const c=CHART[ty];if(m===-3){const t=P[g.k].types.find(t=>c[2].includes(t));why.push([-3,t?t+' immunity':g.item==='balloon'&&ty==='Ground'?'Air Balloon':P[g.k].ab]);return}
  let n=0;for(const t of P[g.k].types){if(c[0].includes(t)){n++;why.push([1,t+' weakness'])}if(c[1].includes(t)){n--;why.push([-1,t+' resistance'])}}
  if(n!==m)why.push([m-n,P[m<n?g.k:u.k].ab]);
}
const because=(d,why,sum=0)=>{if(!why||why.length<2)return'';return' ('+why.map(([n,w])=>w==='base'?n+' base':(n>0?'+':'\u2212')+Math.abs(n)+' '+w).join(', ')+')'};
function heal(S,u,n){if(!on(u)||u.totem)return;const h=Math.min(n,u.max-u.hp);if(h>0){u.hp+=h;ev(S,{k:'h',t:u.t,n:h});log(S,nm(u)+' healed '+h+' HP.')}}
function hurt(S,g,d,by,note=''){
  if(!on(g)&&!g.sw||d<=0)return 0;
  g.hp-=d;g.hurtT=S.T;ev(S,{k:'d',t:g.t,n:d});log(S,nm(g)+' took '+d+' damage'+note+'.');
  if(by&&by.side!==g.side&&!g.totem)by.dealtT=S.T;
  if(g.hp<=0){g.hp=0;ko(S,g);if(by&&by.k==='Gyarados'&&by.side!==g.side&&!g.totem)by.moxT=S.T+2;if(by&&by.k==='Raticate'&&by.side!==g.side&&!g.totem&&on(by)&&S.turn===by.side)by.bonus=Math.max(1,speedInfo(S,by).sp)}
  if(g.item==='sitrus'&&g.hp>0&&g.hp*2<g.max&&on(g)){spend(S,g,'kicked in');heal(S,g,2)}
  return d;
}
function ko(S,u){
  if(u.out)return;u.out=1;u.hp=0;u.sw=0;S.ko[u.side]=S.T;ev(S,{k:'x',t:u.t});log(S,u.totem?nm(u)+' was shattered!':nm(u)+' was knocked out!');
  for(const g of S.units){if(g.perBy===u.id)g.perT=g.perBy=undefined;if(g.sw&&g.swBy===u.id){g.sw=0;log(S,nm(g)+' was freed.')}}
  S.boom=S.boom.filter(b=>b.by!==u.id);
}
const wet=(S,g)=>g.k==='Lapras'&&S.units.some(f=>f!==g&&on(f)&&!f.totem&&has(f,'Water')&&dist(f.t,g.t)===1);
function canStatus(S,g,st,src){
  if(g.totem||!on(g)||g.st||wet(S,g))return false;
  if(st==='brn'&&has(g,'Fire')||st==='par'&&(has(g,'Electric')||g.k==='Persian')||st==='psn'&&(has(g,'Poison')||has(g,'Steel')))return false;
  if(st==='slp'&&g.noSlp>=S.T)return false;
  if(st==='slp'&&!(src&&src.k==='Butterfree')&&team(S,g.side).some(f=>f.k==='Magmar'&&(f===g||dist(f.t,g.t)===1)))return false;
  return true;
}
/* Why this Pokémon can't be put to sleep right now, or '' if it can. */
function sleepWhy(S,g,src){
  if(g.totem||canStatus(S,g,'slp',src))return'';const n=nm(g);
  if(g.st==='slp')return n+' is already asleep';if(g.st)return n+' is already '+NM[g.st]+', and can only have one status';
  if(wet(S,g))return n+" can't get a status while adjacent to a Water type (Hydration)";
  if(g.noSlp>=S.T)return n+" just woke up, and can't be put to sleep twice in a row";
  return g.k==='Magmar'?n+" can't be put to sleep (Vital Spirit)":n+" can't be put to sleep while adjacent to Magmar (Vital Spirit)"}
/* Opponents a sleep attack reaches that would stay awake: [{t,why}] */
function sleepBlocked(S,u,i){const q=P[u.k].atk[i];if(q.st!=='slp')return[];const ok=okTarget(u,q);
  return(q.s==='line'?lineTargets(S,u,q,ok):near(u.t,q.r).filter(t=>{const g=pieceAt(S,t);return g&&ok(g)})).map(t=>({t,why:sleepWhy(S,pieceAt(S,t),u)})).filter(x=>x.why)}
function status(S,g,st,src,noSync){
  if(!canStatus(S,g,st,src))return false;
  g.st=st;if(st==='slp')g.wakeT=g.side===S.turn?S.T+2:S.T+1;
  ev(S,{k:'s',t:g.t,m:NM[st]});log(S,nm(g)+' is '+NM[st]+'.');
  if(g.k==='Umbreon'&&src&&src.side!==g.side&&!noSync)status(S,src,st,null,true);
  if(g.item==='lum'){spend(S,g,'cured it');g.st=null}
  return true;
}
/* HIT counts the targets an attack really reached: not protected, and not immune to its type or by ability. Side effects need that, not damage. */
let HIT=0,EJECT=null;
/* One attack landing on one target. Returns damage done. */
function strike(S,u,g,q,o){
  if(!on(g)||S.win!==null)return 0;
  const foe=g.side!==u.side,mold=u.k==='Pinsir',ign=q.pierce||u.k==='Butterfree'||u.k==='Machamp'||g.k==='Machamp';
  const adj=!o.remote&&dist(u.t,g.t)===1;
  if(!g.totem){
    if(g.guardT===S.T&&foe&&!ign){log(S,nm(g)+' is protected.');ev(S,{k:'t',t:g.t,m:'Protected'});return 0}
    if(q.t==='Fire'&&g.k==='Houndoom'&&!mold){g.flashT=foe?S.T+1:S.T;log(S,nm(g)+"'s next attack does +3 damage.");ev(S,{k:'t',t:g.t,m:'+3 next'});return 0}
    if(q.t==='Electric'&&g.k==='Lanturn'&&!mold){heal(S,g,2);return 0}
    if(q.area&&g.k==='Forretress'&&!ign&&!mold){ev(S,{k:'t',t:g.t,m:'No effect'});return 0}
  }
  let d=0;
  if(q.dmg){const why=S.log?[]:null;const sash=sashed(u,g,q)&&calc0(S,u,g,q,o)>2;d=calc(S,u,g,q,o,why);const note=because(d,why);if(g.k==='Jynx')g.fwT=S.T;
    if(sash)spend(S,g,'softened the hit');if(d)hurt(S,g,d,u,note);else{ev(S,{k:'t',t:g.t,m:'0'});log(S,nm(g)+' took no damage'+note+'.')}}
  if(d>0&&foe&&g.k==='Primeape')g.angT=S.T+1;if(d>0&&foe&&g.k==='Skarmory')g.waT=S.T+1;
  const im=!!q.dmg&&typeMod(S,q.t,u,g)===-3;if(!im){HIT++;if(foe&&q.dmg&&g.item==='balloon')spend(S,g,'popped');if(foe&&q.dmg&&!o.remote&&g.item==='eject'&&!EJECT)EJECT=g}if(q.st&&!im)status(S,g,q.st,u);
  if(foe&&!g.totem&&!o.remote){
    if(adj&&!mold&&on(u)){if(g.k==='Electrode')status(S,u,'par',g);if(g.k==='Magcargo')status(S,u,'brn',g);if(g.k==='Nidoking')status(S,u,'psn',g)}
    if(g.k==='Gengar'&&!mold&&!herb(S,u))u.dis={i:o.i,T:S.T+2};
    if(u.k==='Sneasel')S.drain[g.side]=2;
  }
  return d;
}
const warded=(S,g,u)=>g.guardT===S.T&&g.side!==u.side&&u.k!=='Butterfree'&&u.k!=='Machamp';
function shove(S,u,g,max,dd){
  if(!on(g)||g.totem||g.k==='Tangela'||warded(S,g,u))return;const d=dd||dirOf(u.t,g.t);let n=0,hit=false;
  while(n<max){const q=step(g.t,d);if(q<0||!empty(S,q)){hit=true;break}enter(S,g,q);n++;if(!on(g))return}
  if(hit&&alive(S,u.side,'Rhydon')&&g.k!=='Alakazam'){log(S,nm(g)+' was slammed!');hurt(S,g,2,u)}
}

/* ---------- targeting ----------
   next(S,u,i,picks) returns {tiles,prompt,optional} for the next choice, or null when the attack is fully aimed. */
function lineTargets(S,u,q,test){
  const R=[];for(const d of q.d8||q.s==='spear'?D8:D4)for(let n=1;n<=q.r+(u.item==='scope'?1:0);n++){const t=step(u.t,d,n);if(t<0)break;const g=pieceAt(S,t);
    if(g){if(test(g))R.push(t);if(q.s!=='pass')break}else if(q.s!=='pass'&&rockAt(S,t))break}
  return R}
const helpsAlly=(g,q)=>g.k==='Houndoom'&&q.t==='Fire'||g.k==='Lanturn'&&q.t==='Electric';
const okTarget=(u,q)=>g=>g.id!==u.id&&(q.n!=='Encore'&&q.n!=='Disable'||g.last!==undefined)&&(g.side!==u.side?(q.dmg&&!q.nt||!g.totem):helpsAlly(g,q));
function areaTiles(S,u,q,dir){
  if(q.s==='area')return q.d8?D8.map(d=>step(u.t,d)).filter(t=>t>=0):near(u.t,q.r);
  if(q.s==='diag')return D8.slice(4).map(d=>step(u.t,d)).filter(t=>t>=0);
  const R=[],side=[dir[1],dir[0]];
  if(q.s==='all'){for(let n=1;n<=q.r+(u.item==='scope'?1:0);n++){const t=step(u.t,dir,n);if(t<0)break;R.push(t)}return R}
  for(let n=1;n<=(q.s==='block'?2:1);n++)for(const k of[-1,0,1]){const t=at(X(u.t)+dir[0]*n+side[0]*k,Y(u.t)+dir[1]*n+side[1]*k);if(t>=0)R.push(t)}
  return R}
function areaHits(S,u,q,tiles){
  const R=tiles.map(t=>pieceAt(S,t)).filter(g=>g&&g.id!==u.id&&(g.side!==u.side?(q.dmg||!g.totem):q.ff||q.ffu&&!g.totem));
  R.sort((p,r)=>(p.totem||0)-(r.totem||0));return q.max?R.slice(0,q.max):R}
const LOADED=(S,u)=>u.k==='Blastoise'&&u.loadT===S.T-2;
function next(S,u,i,pk){
  const q=P[u.k].atk[i],n=pk.length,ok0=okTarget(u,q),ok=q.st==='slp'&&!q.dmg?g=>ok0(g)&&!sleepWhy(S,g,u):ok0;
  const A=(tiles,prompt,optional)=>({tiles,prompt,optional:!!optional});
  const within=(r,f)=>near(u.t,r).filter(t=>{const g=pieceAt(S,t);return g&&f(g)});
  switch(q.s){
    case'fly':return n?null:A(D4.flatMap(d=>{const R=[];let hit=false;for(let m=1;m<=q.r;m++){const t=step(u.t,d,m);if(t<0)break;const g=pieceAt(S,t);if(hit&&m>1&&empty(S,t))R.push(t);if(g&&ok(g))hit=true}return R}),'Choose where to land');
    case'tomb':return n?null:A(near(u.t,q.r).filter(t=>empty(S,t)),'Choose where the boulder lands');
    case'ferry':{const ring=t=>D8.map(d=>step(t,d)).filter(t=>t>=0);
      if(!n)return A(D4.flatMap(d=>{const R=[];for(let m=1;m<=q.r;m++){const t=step(u.t,d,m);if(t>=0&&empty(S,t))R.push(t)}return R}),'Choose where Lapras surfaces');
      const spot=f=>ring(pk[0]).filter(t=>empty(S,t)||t===u.t||t===f.t);
      if(n===1)return A(ring(u.t).filter(t=>{const f=pieceAt(S,t);return f&&f.side===u.side&&!f.totem&&spot(f).length}),'Tap a teammate to bring it along, or finish',true);
      return n===2?A(spot(pieceAt(S,pk[1])),'Choose where your teammate surfaces'):null}
    case'melee':case'within':return n?null:A(within(q.r,ok),'Choose a target');
    case'exact':return n?null:A(within(q.r,ok).filter(t=>dist(t,u.t)===q.r),'Choose a target exactly '+q.r+' away');
    case'line':case'pass':return n?null:A(lineTargets(S,u,q,ok),'Choose a target');
    case'skull':return LOADED(S,u)?(n?null:A(within(1,ok),'Release Skull Bash on a target')):(n?null:A([u.t],'Tap Blastoise to load Skull Bash'));
    case'ally':return n?null:A(within(q.r,g=>g.side===u.side&&!g.totem&&(q.n!=='Wish'||g.hp<g.max)&&(q.n!=='Helping Hand'||canAttackLater(S,g))),'Choose a teammate');
    case'self':return n?null:A([u.t],'Tap '+u.k+' to use '+q.n);
    case'area':case'diag':return n?null:A(areaHits(S,u,q,areaTiles(S,u,q)).some(g=>g.side!==u.side||helpsAlly(g,q))?[u.t]:[],'Tap '+u.k+' to use '+q.n);
    case'all':case'front3':case'block':return n?null:A(D4.map((d,j)=>[step(u.t,d),d]).filter(([t,d])=>t>=0&&(q.free||areaHits(S,u,q,areaTiles(S,u,q,d)).some(g=>g.side!==u.side||helpsAlly(g,q)))).map(z=>z[0]),'Choose a direction');
    case'bomb':return n?null:A(ALL.filter(t=>{const k=dist(t,u.t);return k>=2&&k<=4&&areaHits(S,u,q,[t,...near(t,1)]).length}),'Choose where the egg lands');
    case'spear':if(n>=2)return null;return A(lineTargets(S,u,q,ok).filter(t=>t!==pk[0]),n?'Choose a second direction, or fire now':'Choose a target',n>0);
    case'pin':if(n>=2)return null;return A(within(q.r,ok).filter(t=>t!==pk[0]),n?'Choose a second target, or fire now':'Choose a target',n>0);
    case'voltsw':if(n>=2)return null;return n?A(team(S,u.side).filter(f=>f!==u).map(f=>f.t),'Swap with a teammate, or stay',true):A(within(1,ok),'Choose a target');
    case'swap':return n?null:A(team(S,u.side).filter(f=>f!==u).map(f=>f.t),'Choose a teammate to switch with');
    case'teleport':if(n>=2)return null;return n?A(near(u.t,2).filter(t=>empty(S,t)),'Choose where to send it'):A(within(2,g=>g.side===u.side&&!g.totem),'Choose a teammate to teleport');
    case'toss':if(n>=2||n&&pieceAt(S,pk[0]).totem)return null;return n?A([pk[0],...near(u.t,2).filter(t=>empty(S,t))].filter(t=>pieceAt(S,pk[0]).k!=='Tangela'||t===pk[0]),'Choose where to throw it'):A(within(1,ok),'Choose a target');
    case'dig':{if(alive(S,1-u.side,'Tangela'))return A([],'Leaf Guard stops Dig');
      const adjF=t=>D4.map(d=>step(t,d)).filter(z=>{const g=z>=0&&pieceAt(S,z);return g&&g.side!==u.side});
      if(n>=2)return null;return n?A(adjF(pk[0]),'Choose a target'):A(near(u.t,2).filter(t=>empty(S,t)&&adjF(t).length),'Choose where to surface')}
    case'roar':{if(!n)return A(within(2,g=>g.side!==u.side&&!g.totem&&g.k!=='Tangela'),'Choose an opponent');if(n>=3)return null;
      return A(D4.map(d=>step(pk[n-1],d)).filter(t=>t>=0&&(empty(S,t))),n===1?'Choose its first step':'Choose a second step, or stop here',n===2)}
    case'spikes':if(n>=2)return null;return A(near(u.t,2).filter(t=>empty(S,t)&&!pk.includes(t)&&!S.spikes.some(p=>p.t===t&&p.side===u.side)),'Place spike '+(n+1)+' of 2',n>0);
    case'future':if(n>=3)return null;return A(near(u.t,3).filter(t=>!pk.includes(t)),'Mark tile '+(n+1)+' of 3',n>0);
  }
}
const canAttackLater=(S,g)=>!whyNoAttack(S,g);
function whyNoAttack(S,u,i){
  if(!on(u)||u.side!==S.turn)return'Not available';
  if(u.st==='slp')return'Asleep';if(u.lockT===S.T)return u.lockWhy||"Can't act this turn";
  if(u.used.length&&(u.k!=='Togetic'||u.used.length>1))return'Already attacked';
  if(i===undefined)return'';
  const q=P[u.k].atk[i];
  if(u.used.includes(i))return'Already used';
  if((u.item==='band'||u.item==='scarf')&&u.last!==undefined&&u.last!==i)return'Locked in by '+ITEMS[u.item][0];if(u.item==='vest'&&!q.dmg)return'Assault Vest: only attacks that do damage';
  if(u.dis&&u.dis.T===S.T&&u.dis.i===i)return'Cursed by Gengar';
  if(u.encT>=S.T&&u.last!==undefined&&u.last!==i)return'Encore: must repeat its last attack';
  if(u.dbT>=S.T&&u.dbI===i)return'Disabled';
  if(u.tauT>=S.T&&!q.dmg)return'Taunted';
  if(LOADED(S,u)&&i===0)return'Skull Bash is loaded';
  if(q.boom&&(alive(S,0,'Politoed')||alive(S,1,'Politoed')))return'Damp stops '+q.n;
  if(S.energy[u.side]<cost(S,u,i,[]))return'Not enough energy';
  const c=next(S,u,i,[]);if(c&&!c.tiles.length){const z=sleepBlocked(S,u,i);return z.length?z[0].why:'No target in range'}
  return'';
}
/* Every piece an attack would touch, used for Pressure and previews. */
function victims(S,u,i,pk){
  const q=P[u.k].atk[i];
  switch(q.s){
    case'area':case'diag':return areaHits(S,u,q,areaTiles(S,u,q));
    case'all':case'front3':case'block':return pk.length?areaHits(S,u,q,areaTiles(S,u,q,dirOf(u.t,pk[0]))):[];
    case'bomb':return pk.length?areaHits(S,u,q,[pk[0],...near(pk[0],1)]):[];
    case'spear':case'pin':return pk.map(t=>pieceAt(S,t)).filter(Boolean);
    case'dig':return pk.length>1?[pieceAt(S,pk[1])]:[];
    case'fly':{if(!pk.length)return[];const d=dirOf(u.t,pk[0]),R=[];for(let m=1;m<dist(u.t,pk[0]);m++){const g=pieceAt(S,step(u.t,d,m));if(g&&g.side!==u.side)R.push(g)}return R}
    case'tomb':return pk.length?foes(S,u.side).filter(g=>dist(g.t,pk[0])===1):[];
    case'skull':return LOADED(S,u)&&pk.length?[pieceAt(S,pk[0])]:[];
    case'melee':case'within':case'exact':case'line':case'pass':case'voltsw':case'toss':case'roar':{
      if(!pk.length)return[];let g=rod(S,u,q,pieceAt(S,pk[0]));if(q.n!=='Discharge')return g?[g]:[];
      const R=[g],Q=[g];while(Q.length){const c=Q.pop();for(const f of foes(S,u.side))if(!R.includes(f)&&dist(f.t,c.t)===1){R.push(f);Q.push(f)}}return R}
  }
  return[];
}
function rod(S,u,q,g){if(!g||g.side===u.side||q.t!=='Electric'||g.totem||g.k==='Marowak')return g;return team(S,g.side).find(f=>f.k==='Marowak'&&dist(f.t,g.t)<=2)||g}
function cost(S,u,i,pk,solar){
  const q=P[u.k].atk[i];let c=q.cost===undefined?2:q.cost;if(LOADED(S,u)&&i===1||u.k==='Blastoise'&&u.hp<=5)c=0;if(q.n==='Outrage'&&u.angT===S.T)c-=2;if(solar&&u.k==='Sunflora')c+=2;
  if(victims(S,u,i,pk).some(g=>g&&g.k==='Aerodactyl'&&g.side!==u.side))c++;return c}

/* ---------- attacks ---------- */
function doAttack(S,id,i,pk,o={}){
  const u=get(S,id),q=P[u.k].atk[i];if(S.win!==null||whyNoAttack(S,u,i))return false;
  for(let n=0;n<=pk.length;n++){const c=next(S,u,i,pk.slice(0,n));if(n===pk.length){if(c&&!c.optional)return false}else if(!c||!c.tiles.includes(pk[n]))return false}
  const c=cost(S,u,i,pk,o.solar);if(S.energy[u.side]<c)return false;
  S.hid=0;S.step=null;const V=victims(S,u,i,pk),me=u.side,wasLoaded=LOADED(S,u);
  S.energy[me]-=c;u.used.push(i);u.last=i;u.atkT=S.T;
  log(S,nm(u)+' used '+q.n+(q.s==='spikes'||q.s==='future'?' somewhere nearby.':'.'));ev(S,{k:'a',t:u.t,m:q.n,to:V.map(g=>g.t),ty:q.t});
  const O={i,help:u.helpT===S.T,flash:u.flashT>=S.T,solar:!!o.solar&&u.k==='Sunflora'};
  let tot=0;const each=()=>{for(const g of V)if(g&&on(u)|| g&&q.boom)tot+=strike(S,u,g,q,O)};
  const g=V[0],gem=q.dmg&&u.item==='gem'+q.t&&!(q.n==='Skull Bash'&&!wasLoaded),far=u.item==='scope'&&['line','pass','all','spear'].includes(q.s)&&V.some(f=>f&&Math.max(Math.abs(X(f.t)-X(u.t)),Math.abs(Y(f.t)-Y(u.t)))>q.r)||u.item==='scope'&&q.n==='Bonemerang'&&areaTiles(S,u,q,dirOf(u.t,pk[0])).length>q.r;HIT=0;EJECT=null;
  switch(q.n){
    case'Skull Bash':if(!wasLoaded){u.loadT=S.T;u.guardT=S.T+1;log(S,nm(u)+' is loading Skull Bash.')}else{each();u.loadT=-9}break;
    case'Hyper Beam':each();u.lockT=S.T+2;u.lockWhy='Recharging';break;
    case'Explosion':case'Self-Destruct':each();ko(S,u);break;
    case'Gust':{const tg=g;tot+=strike(S,u,tg,q,O);shove(S,u,tg,9);break}
    case'Twister':{const dd=dirOf(u.t,pk[0]);for(const f of V){const im=typeMod(S,q.t,u,f)===-3;tot+=strike(S,u,f,q,O);if(!im&&f.side!==me&&f.k!=='Forretress')shove(S,u,f,1,dd)}break}
    case'Steel Wing':each();if(HIT)u.wgT=S.T+1;break;
    case'Air Cutter':each();if(on(u))enter(S,u,pk[0]);break;
    case'Take Down':{const d=dirOf(u.t,g.t);while(on(u)&&dist(u.t,g.t)>1)enter(S,u,step(u.t,d));if(on(u)){each();if(on(u))hurt(S,u,2,null,' (recoil)')}break}
    case'Rock Tomb':each();S.rocks=(S.rocks||[]).concat({t:pk[0],side:me,T:S.T+5});break;
    case'Rollout':{const n=u.roT===S.T-2?u.roN:0;each();if(HIT){u.roN=n+1;u.roT=S.T}break}
    case'Dive':{const f=pk.length>1?pieceAt(S,pk[1]):null;enter(S,u,pk[0]);if(f&&on(u)){log(S,nm(f)+' rode along.');if(pk[2]!==f.t)enter(S,f,pk[2])}break}
    case'Overheat':each();u.featT=S.T+2;ev(S,{k:'t',t:u.t,m:'Cooling down'});break;
    case'Dragon Tail':{const im=typeMod(S,q.t,u,g)===-3;tot+=strike(S,u,g,q,O);if(!im)shove(S,u,g,2);break}
    case'Vine Whip':{tot+=strike(S,u,g,q,O);if(on(g)&&!g.totem&&g.side!==me&&!warded(S,g,u))g.rootT=S.T+1;if(on(g)&&!g.totem&&g.side!==me&&g.k!=='Tangela'&&!warded(S,g,u)){const d=dirOf(g.t,u.t);while(on(g)&&dist(g.t,u.t)>1&&empty(S,step(g.t,d)))enter(S,g,step(g.t,d))}break}
    case'Lock On':if(!g.totem&&shielded(S,g,u))break;g.loT=S.T;ev(S,{k:'t',t:g.t,m:'Locked on'});break;
    case'Teleport':{const f=pieceAt(S,pk[0]);log(S,nm(f)+' was teleported.');enter(S,f,pk[1]);break}
    case'Baton Pass':swap(S,u,pieceAt(S,pk[0]));break;
    case'Heal Bell':for(const f of team(S,me))if(dist(f.t,u.t)<=2&&f.st){f.st=null;ev(S,{k:'t',t:f.t,m:'Cured'});log(S,nm(f)+' was cured.')}break;
    case'Whirlpool':tot+=strike(S,u,g,q,O);if(on(g)&&!g.totem&&g.side!==me&&g.guardT!==S.T)g.rootT=S.T+1;break;
    case'Pursuit':tot+=strike(S,u,g,q,O);if(on(g)&&!g.totem&&g.guardT!==S.T)g.purT=S.T+1;break;
    case'Dragon Dance':u.ddT=S.T+2;ev(S,{k:'t',t:u.t,m:'Dragon Dance'});break;
    case'Sweet Scent':S.energy[me]+=4;break;
    case'Wish':S.wish.push({id:pieceAt(S,pk[0]).id,T:S.T+2});break;
    case'Reflect':for(const f of team(S,me))if(f!==u&&dist(f.t,u.t)<=2){f.refT=S.T+1;ev(S,{k:'t',t:f.t,m:'Reflect'})}break;
    case'Dig':log(S,nm(u)+' tunneled.');enter(S,u,pk[0]);each();break;
    case'Seismic Toss':tot+=strike(S,u,g,q,O);if(on(g)&&!g.totem&&pk[1]!==undefined&&pk[1]!==g.t){log(S,nm(g)+' was thrown.');enter(S,g,pk[1])}break;
    case'Perish Song':if(shielded(S,g,u))break;g.perT=S.T+5;g.perBy=u.id;ev(S,{k:'t',t:g.t,m:'Perish: 3 turns'});break;
    case'Toxic Spikes':case'Spikes':{const kind=q.n==='Spikes'?'spk':'tox';for(const t of pk)S.spikes.push({t,side:me,kind,seen:false,n:S.sid++});
      const mine=S.spikes.filter(p=>p.side===me&&p.kind===kind);if(mine.length>4){const cut=mine.slice(0,mine.length-4);S.spikes=S.spikes.filter(p=>!cut.includes(p))}break}
    case'Future Sight':S.fs.push({side:me,by:u.id,tiles:pk.slice(),T:S.T+1,seen:[]});break;
    case'Rapid Spin':each();if(HIT&&S.spikes.length){S.spikes=[];S.hid=1;log(S,'Rapid Spin cleared every spike on the board.')}break;
    case'U-turn':each();if(HIT&&on(u))u.bonus=2;break;
    case'Helping Hand':{const f=pieceAt(S,pk[0]);f.helpT=S.T;ev(S,{k:'t',t:f.t,m:'+3 next'});break}
    case'Extreme Speed':{const d=dirOf(u.t,g.t);while(on(u)&&dist(u.t,g.t)>1)enter(S,u,step(u.t,d));if(on(u))each();break}
    case'Trick Room':S.trick=S.T<=S.trick?-1:S.T+1;log(S,S.trick<0?'Trick Room ended.':'Trick Room: speeds are flipped.');break;
    case'Bonemerang':each();S.boom.push({by:u.id,side:me,T:S.T+2,tiles:areaTiles(S,u,q,dirOf(u.t,pk[0]))});break;
    case'Taunt':if(shielded(S,g,u))break;if(herb(S,g))break;g.tauT=S.T+5;ev(S,{k:'t',t:g.t,m:'Taunted'});break;
    case'Disable':if(g.last===undefined||shielded(S,g,u))break;if(herb(S,g))break;g.dbT=S.T+5;g.dbI=g.last;ev(S,{k:'t',t:g.t,m:'Disabled'});log(S,nm(g)+" can't use "+P[g.k].atk[g.last].n+'.');break;
    case'Encore':if(g.last===undefined||shielded(S,g,u))break;if(herb(S,g))break;g.encT=S.T+5;ev(S,{k:'t',t:g.t,m:'Encore'});break;
    case'Feather Dance':if(shielded(S,g,u))break;g.featT=S.T+1;ev(S,{k:'t',t:g.t,m:'Weakened'});break;
    case'Swallow':if(g.totem||shielded(S,g,u))break;g.sw=1;g.swBy=u.id;u.spit={id:g.id,T:S.T+2};log(S,nm(g)+' was swallowed.');break;
    case'Giga Drain':each();if(tot>0)heal(S,u,2);break;
    case'Dream Eater':{const z=g.st==='slp';each();if(z&&tot>0)heal(S,u,3);break}
    case'Wood Hammer':each();hurt(S,u,2,null,' (recoil)');break;
    case'Crunch':each();if(on(g)&&!g.totem&&!warded(S,g,u))g.crT=S.T;break;
    case'Volt Switch':each();if(HIT&&on(u)&&pk[1]!==undefined)swap(S,u,pieceAt(S,pk[1]));break;
    case'Roar':if(shielded(S,g,u))break;log(S,nm(g)+' was driven away.');for(const t of pk.slice(1)){if(!on(g))break;enter(S,g,t)}break;
    default:each();
  }
  if(q.slow)for(const f of V)if(on(f)&&!f.totem&&f.side!==me&&f.guardT!==S.T){f.slowN=f.slowT===S.T+1?f.slowN+1:1;f.slowT=S.T+1}
  if(!q.dmg&&V.length)for(const f of V)if(f&&f.side!==me&&f.k==='Gengar'&&!herb(S,u))u.dis={i,T:S.T+2};
  if(gem&&u.item)spend(S,u,'was used up');
  if(far)spend(S,u,'reached further');
  if(u.itT!==S.T){if(u.item==='coin'){u.itT=S.T;S.energy[me]++;log(S,nm(u)+"'s Amulet Coin gave 1 energy.")}
    else if(tot>0&&on(u)&&u.item==='bell'){u.itT=S.T;heal(S,u,1)}
    else if(tot>0&&u.item==='life'){u.itT=S.T;if(on(u)&&u.k!=='Alakazam')hurt(S,u,1,null,' (Life Orb)')}}
  if(EJECT&&on(EJECT)){const c=get(S,12+EJECT.side),t=dist(EJECT.t,c.t)===1?-1:beside(S,EJECT,EJECT.side);if(t>=0){const e=EJECT;spend(S,e,'sent it back to its crystal');enter(S,e,t)}}EJECT=null;
  if(q.dmg){if(O.help)u.helpT=-1;if(O.flash)u.flashT=-1}
  if(u.k==='Venusaur'&&tot>0&&u.hp<=5)heal(S,u,1);
  if(u.k==='Starmie'&&u.st&&V.some(g=>g&&g.side!==me&&g.guardT!==S.T)){u.st=null;log(S,nm(u)+' cured itself.')}
  reveal(S);check(S);return true;
}
/* The empty tile adjacent to a side's crystal that is closest to where u stands, or -1. */
function beside(S,u,s){const c=get(S,12+s);let b=-1,n=99;for(const d of D4){const t=step(c.t,d);if(t>=0&&t!==u.t&&empty(S,t)&&dist(t,u.t)<n){n=dist(t,u.t);b=t}}return b}
function shielded(S,g,u){if(g.guardT===S.T&&u.k!=='Butterfree'&&u.k!=='Machamp'){ev(S,{k:'t',t:g.t,m:'Protected'});return true}return false}
function swap(S,u,f){if(!f)return;const t=u.t,z=f.t;u.t=-1;enter(S,f,t);u.t=z;enter(S,u,z);log(S,nm(u)+' and '+f.k+' switched places.')}
/* Magic Bounce: from tile a (Espeon or a teammate) to enemy tile b */
function bounceChoices(S,u,pk){
  if(u.k!=='Espeon'||u.side!==S.turn||!on(u)||u.mbT===S.T||S.energy[u.side]<1||u.lockT===S.T)return null;
  const from=team(S,u.side).filter(f=>f.st&&dist(f.t,u.t)<=2),to=st=>foes(S,u.side).filter(g=>!g.totem&&dist(g.t,u.t)<=2&&canStatus(S,g,st,u));
  if(!pk.length)return from.filter(f=>to(f.st).length).map(f=>f.t);
  const f=pieceAt(S,pk[0]);return f&&f.st?to(f.st).map(g=>g.t):[]}
function doBounce(S,id,pk){const u=get(S,id),c=bounceChoices(S,u,[]);if(!c||!c.includes(pk[0])||!bounceChoices(S,u,[pk[0]]).includes(pk[1]))return false;
  S.hid=0;S.step=null;const f=pieceAt(S,pk[0]),g=pieceAt(S,pk[1]),st=f.st;S.energy[u.side]--;u.mbT=S.T;f.st=null;log(S,nm(u)+' used Magic Bounce.');status(S,g,st,u);check(S);return true}

function reveal(S){for(const n of S.units)if(n.k==='Lapras'&&n.st&&on(n)&&wet(S,n)){n.st=null;ev(S,{k:'t',t:n.t,m:'Cured'});log(S,nm(n)+' was cured by Hydration.')}
  for(const n of S.units)if(n.k==='Noctowl'&&on(n)){
  for(const p of S.spikes)if(p.side!==n.side&&!p.seen&&dist(p.t,n.t)<=3){p.seen=true;S.hid=1;log(S,'Keen Eye spotted a hidden spike.')}
  for(const f of S.fs)if(f.side!==n.side)for(const t of f.tiles)if(!f.seen.includes(t)&&dist(t,n.t)<=3){f.seen=f.seen.concat(t);S.hid=1;log(S,'Keen Eye spotted a Future Sight tile.')}}}

/* ---------- turns ---------- */
function check(S){ // the side whose turn it is wins a tie
  if(S.win!==null)return;
  const lost=s=>get(S,12+s).out||!S.units.some(u=>u.side===s&&!u.totem&&!u.out);
  for(const s of[1-S.turn,S.turn])if(lost(s)){S.win=1-s;log(S,S.win?'The CPU wins.':'You win!');return}}
function begin(S){
  if(S.rocks&&S.rocks.length)S.rocks=S.rocks.filter(r=>r.T>=S.T);
  const s=S.turn;for(const u of S.units){if(u.side===s){u.used=[];u.moved=0;u.mv=0;u.bonus=0}}
  S.energy[s]=Math.max(0,(S.T===0?5:10)+(alive(S,s,'Ampharos')?2:0)-S.drain[s]);S.drain[s]=0;
  for(const w of S.wish.filter(w=>w.T===S.T))heal(S,get(S,w.id),3);S.wish=S.wish.filter(w=>w.T>S.T);
  for(const b of S.boom.filter(b=>b.T===S.T)){const u=get(S,b.by);if(!on(u))continue;log(S,'Bonemerang comes back.');
    for(const t of b.tiles){const g=pieceAt(S,t);if(g&&g.side!==s)strike(S,u,g,P.Marowak.atk[0],{remote:1})}}
  S.boom=S.boom.filter(b=>b.T>S.T);
  for(const u of S.units)if(u.spit&&u.spit.T===S.T){const g=get(S,u.spit.id);u.spit=null;if(!on(u)||!g.sw)continue;
    g.sw=0;u.lockT=S.T;u.lockWhy='Just spat someone out';log(S,nm(u)+' spat out '+g.k+'.');strike(S,u,g,P.Victreebel.atk[1],{remote:1});heal(S,u,2)}
  reveal(S);check(S);
}
function endTurn(S){
  if(S.win!==null)return;const s=S.turn,T=S.T;S.hid=0;S.step=null;
  for(const y of team(S,s))if(y.k==='Tyranitar')for(const g of S.units)
    if(on(g)&&!g.totem&&g!==y&&dist(g.t,y.t)<=2&&!has(g,'Rock')&&!has(g,'Ground')&&!has(g,'Steel')&&g.k!=='Forretress'&&g.k!=='Alakazam'){log(S,'Sand hits '+nm(g)+'.');hurt(S,g,1,null)}
  for(const u of team(S,s)){
    if(u.k!=='Alakazam'){if(u.st==='psn'){log(S,'Poison hurts '+nm(u)+'.');hurt(S,u,alive(S,1-s,'Weezing')?2:1,null)}
      else if(u.st==='brn'&&alive(S,1-s,'Ninetales')){log(S,'Burn hurts '+nm(u)+'.');hurt(S,u,1,null)}}
    if(on(u)&&u.k==='Exeggutor'&&!u.moved)heal(S,u,1);
    if(on(u)&&u.item==='sludge'){if(has(u,'Poison'))heal(S,u,1);else if(u.k!=='Alakazam')hurt(S,u,1,null,' (Black Sludge)')}}
  for(const u of S.units)if(u.perT===T&&u.side===s&&!u.out){const m=get(S,u.perBy);log(S,'Perish Song ends.');ko(S,u);if(m)ko(S,m)}
  for(const f of S.fs.filter(f=>f.T===T)){S.hid=1;log(S,'Future Sight lands.');const u=get(S,f.by);
    for(const t of f.tiles){ev(S,{k:'f',t});const g=pieceAt(S,t);if(g&&g.side!==f.side)strike(S,u,g,P.Espeon.atk[0],{remote:1})}}
  S.fs=S.fs.filter(f=>f.T>T);
  for(const u of S.units)if(u.st==='slp'&&u.wakeT<=T&&!u.out){u.st=null;u.noSlp=T+2;log(S,nm(u)+' woke up.');if(on(u)&&alive(S,1-u.side,'Hypno')&&u.k!=='Alakazam')hurt(S,u,1,null)}
  if(S.T>=S.trick&&S.trick>=0)S.trick=-1;
  for(const u of S.units){if(u.side===s&&u.loadT===T-2)u.loadT=-9;u.bonus=0}
  { // a perish or poison knockout can end the game; the other side wins a tie at the end of a turn
    const lost=q=>get(S,12+q).out||!S.units.some(u=>u.side===q&&!u.totem&&!u.out);
    for(const q of[s,1-s])if(S.win===null&&lost(q)){S.win=1-q;log(S,S.win?'The CPU wins.':'You win!')}}
  if(S.win!==null)return;
  S.T++;S.turn=1-s;begin(S);
}

/* ---------- CPU: looks at every move and attack for one turn, using only what its side can see ---------- */
const reach=q=>q.s==='melee'||q.s==='toss'||q.s==='voltsw'||q.s==='front3'||q.s==='skull'?1:q.s==='dig'||q.s==='tomb'?3:q.s==='diag'||q.s==='fly'?2:q.r;
const RD={};for(const k in P)RD[k]=Math.max(...P[k].atk.filter(q=>q.dmg).map(reach));
const PW={};for(const k in P)PW[k]=Math.max(best(k),k==='Heracross'?5:k==='Golem'?4:0,2);
let W={thr:1,tot:1,adv:1,nz:0,sd:1};const nz=()=>{W.sd=(W.sd*48271)%2147483647;return W.sd/2147483647-.5};
const MT={};for(const k in P)MT[k]=P[k].atk.find(q=>q.dmg).t;
function evaluate(S,me){
  if(S.win!==null)return S.win===me?1e5:-1e5;
  let v=0;const mine=team(S,me),opp=team(S,1-me),bold=1+Math.min(3,S.T/12);
  const worth=(u,s)=>{let w=u.hp+6;const f=1-s;if(u.item)w+=itemWorth(u);
    if(u.st==='psn'&&u.k!=='Alakazam')w-=Math.min(u.hp,alive(S,f,'Weezing')?5:3);
    if(u.st==='brn')w-=u.k==='Heracross'?-1:3+(alive(S,f,'Ninetales')?1.5:0);
    if(u.st==='par')w-=2.6;if(u.st==='slp')w-=s===me?0:3.2;
    if(s!==me){if(u.slowT===S.T+1)w-=(()=>{const c=new Unit(u);c.slowT=-1;return speedInfo(S,c).sp})()<2?1.2:.5;if(u.rootT===S.T+1)w-=1.1;if(u.tauT>S.T)w-=['Clefable','Mr. Mime','Togetic','Politoed','Butterfree','Venusaur','Tangela','Porygon2','Espeon','Hypno'].includes(u.k)?2.6:.2;
      if(u.featT===S.T+1)w-=PW[u.k]>3?1.8:1;if(u.dbT>S.T){const A=P[u.k].atk,p=z=>z.dmg?Math.max(z.d,2):1.2;w-=Math.min(3.2,(.5+.45*Math.max(0,p(A[u.dbI])-p(A[1-u.dbI])))*(.55+.15*Math.min(3,Math.ceil((u.dbT-S.T)/2))))}if(u.encT>S.T&&u.last!==undefined){const A=P[u.k].atk,p=z=>z.dmg?z.d:0,l=A[u.last];w-=Math.min(3.2,(.5+.45*Math.max(0,p(A[1-u.last])-p(l)))*(.55+.15*Math.min(3,Math.ceil((u.encT-S.T)/2))))}if(u.perT)w-=(u.hp+6)*.55;if(u.purT===S.T+1)w-=.7}
    return w};
  const threat=(u,list)=>{const ds=[];for(const f of list){if(f.st==='slp'||f.lockT===S.T+1)continue;const i=speedInfo(S,f);const mvs=f.rootT===S.T+1?0:i.sp+(f.ddT===S.T+1?2:0);if(dist(f.t,u.t)<=mvs+RD[f.k])ds.push(Math.max(1,PW[f.k]+(u.totem?0:typeMod(S,MT[f.k],f,u))-(f.st==='brn'&&!u.totem?2:0)-(u.refT>S.T?2:0)-(u.wgT>S.T?1:0)-(f.featT===S.T+1?3:0)+(f.ddT===S.T+1?2:0)))}
    ds.sort((p,q)=>q-p);return ds.slice(0,3).reduce((p,q)=>p+q,0)};
  for(const g of S.units)if(g.perBy!==undefined&&g.side!==me&&!g.out)v-=(get(S,g.perBy).hp+6)*.5;
  for(const u of mine)if(u.ddT>=S.T&&u.st!=='slp'){let n=dist(u.t,get(S,13-me).t);for(const f of opp)n=Math.min(n,dist(f.t,u.t));v+=n<=speedInfo(S,u).sp+(u.ddT>S.T?2:0)+1?2.8:.4}
  for(const u of mine){if(u.perT)v-=(u.hp+6)*.45;v+=worth(u,me);const t=u.guardT===S.T+1?0:threat(u,opp);v-=(t>=u.hp?(u.hp+6)*.2:t*.12)/bold*W.thr;
    let n=99;for(const f of opp)n=Math.min(n,dist(f.t,u.t));n=Math.min(n,dist(u.t,get(S,13-me).t)+1);v-=Math.max(0,n-RD[u.k])*.3*bold*W.adv}
  for(const u of opp)v-=worth(u,1-me);
  for(const u of S.units)if(u.sw&&!u.out)v+=(u.side===me?1:-1)*(u.hp+6)-(u.side===me?4:-4.5);
  const a=get(S,12+me),b=get(S,13-me);
  v+=a.hp*1.05-(a.max-a.hp)**2*.03-threat(a,opp)*(a.hp<=10?.5:.14);v-=(b.hp*1.05-(b.max-b.hp)**2*.03)*W.tot;
  for(const p of S.spikes)v+=(p.side===me?1:-1)*(p.kind==='tox'?1.1:.8)*(opp.some(f=>dist(f.t,p.t)<=3)?1:.4);
  for(const f of S.fs)if(f.side===me)for(const t of f.tiles){const g=pieceAt(S,t);v+=g&&g.side!==me?(g.totem?3:g.st==='slp'||g.rootT===S.T+1?2.6:1.3):.15}
  for(const w of S.wish){const u=get(S,w.id);if(u.side===me)v+=Math.min(3,u.max-u.hp)*.8}
  for(const x of S.boom)if(x.side===me)for(const t of x.tiles){const g=pieceAt(S,t);if(g&&g.side!==me)v+=g.totem?2:.8}
  for(const u of mine){if(u.loadT===S.T)v+=opp.some(f=>dist(f.t,u.t)<=3)||dist(u.t,b.t)<=3?2.6:.3}
  if(S.trick>S.T)v+=.5*(mine.reduce((p,u)=>p+(2.5-P[u.k].sp),0)*.3+opp.reduce((p,u)=>p+(P[u.k].sp-2.5),0));
  return v;
}
function setups(S,u,i,pk){ // value of moves that only pay off through a teammate
  const q=P[u.k].atk[i],me=u.side,E=S.energy[me];
  const can=(f,g)=>!f.used.length&&f!==u&&f.st!=='slp'&&f.lockT!==S.T&&dist(f.t,g.t)<=(f.moved?0:speedInfo(S,f).sp)+RD[f.k];
  if(q.n==='Lock On'){const g=pieceAt(S,pk[0]);const n=Math.min(team(S,me).filter(f=>can(f,g)).length,Math.floor((E-2)/2.5));return n>1?Math.min(n*2.7,g.hp):0}
  if(q.n==='Helping Hand'){const f=pieceAt(S,pk[0]);return E>=4&&foes(S,me).some(g=>can(f,g))?2.5:0}
  if(q.n==='Sweet Scent')return team(S,me).filter(f=>f!==u&&!f.used.length&&f.st!=='slp').length*3>E?2.2:0;
  if(q.n==='Crunch')return 0;
  if(q.n==='Dive'){const f=pk.length>1&&pieceAt(S,pk[1]);return f&&!f.used.length?.6:0}
  if(q.n==='Teleport'||q.n==='Baton Pass'){const f=pieceAt(S,pk[0]);return f.used.length?0:.6}
  return 0}
function aiPicks(S,u,i){ // every way to aim an attack; a few good guesses for the hidden-tile attacks
  const q=P[u.k].atk[i];
  if(q.s==='future'||q.s==='spikes'){const c=next(S,u,i,[]).tiles,F=foes(S,u.side);if(!c.length)return[];
    const sc=t=>{let v=0;for(const g of F){const d=dist(g.t,t);if(q.s==='future')v+=d===0?(g.totem?3:g.st==='slp'||speedInfo(S,g).sp<2?2.5:1.2):0;else if(!g.totem)v+=d&&d<3&&!floats(g)?1/d:0}return v+(X(t)*7+Y(t)*3)%5*.01};
    const L=c.slice().sort((p,r)=>sc(r)-sc(p)).slice(0,q.s==='future'?3:2);return sc(L[0])>.3?[L]:[]}
  const R=[];(function go(pk){const c=next(S,u,i,pk);if(!c){R.push(pk);return}if(c.optional&&pk.length)R.push(pk);if(R.length<400)for(const t of c.tiles)go(pk.concat(t))})([]);return R}
function aiStep(S){ // one action for the side to move, or null to end the turn
  const me=S.turn,V=view(S,me),E0=V.energy[me],b0=evaluate(V,me);let bestA=null,bestV=.2;
  const consider=(val,c,act)=>{const v=(val-b0)/(c+1.2)+W.nz*nz();if(v>bestV/2.2){bestV=v*2.2;bestA=act}};
  for(const u of team(V,me)){
    const mv=moves(V,u),spots=[[null,V]];
    for(const t in mv){const C=clone(V,true);if(doMove(C,u.id,mv[t]))spots.push([mv[t],C])}
    const canHit=!whyNoAttack(V,u);
    for(const[path,C]of spots){const w=get(C,u.id);if(!on(w))continue;const cm=E0-C.energy[me];
      if(path)consider(evaluate(C,me)-.1,cm,{id:u.id,path});
      if(!canHit)continue;
      for(const i of[0,1]){if(whyNoAttack(C,w,i))continue;
        for(const pk of aiPicks(C,w,i))for(const solar of w.k==='Sunflora'?[false,true]:[false]){
          const D=clone(C,true),sv=setups(C,w,i,pk);if(!doAttack(D,u.id,i,pk,{solar}))continue;
          consider(evaluate(D,me)+sv,Math.max(0,E0-D.energy[me]),{id:u.id,path,i,pk,solar})}}}
    const b=bounceChoices(V,u,[]);if(b)for(const t of b)for(const z of bounceChoices(V,u,[t])){const D=clone(V,true);if(doBounce(D,u.id,[t,z]))consider(evaluate(D,me),1,{id:u.id,bounce:[t,z]})}
  }
  return bestA;
}
function act(S,a){ // carries out one planned action; false if it is no longer legal
  if(a.bounce)return doBounce(S,a.id,a.bounce);
  if(a.path&&!doMove(S,a.id,a.path))return false;
  if(a.pk){const u=get(S,a.id);if(!on(u)||S.win!==null)return true;return doAttack(S,a.id,a.i,a.pk,{solar:a.solar})}
  return true}
function greedy(S,max=30){const L=[];let a;while(S.win===null&&L.length<max&&(a=aiStep(S))){L.push(a);if(!act(S,a))break}return L}
const STYLES=[{},{thr:2.2,adv:.7},{thr:.3,adv:1.4},{tot:2.4,adv:1.3},{nz:.5},{thr:1.6,nz:.6},{thr:.5,tot:1.5,nz:.6},{nz:1}];
/* Plans the whole turn several ways, plays the other side's best reply to each, and keeps the plan that ends up best. */
function planTurn(S,n=STYLES.length,seed=1){
  const me=S.turn;let bestV=-1e9,bestL=[];const V=view(S,me);
  for(let k=0;k<n;k++){
    W=Object.assign({thr:1,tot:1,adv:1,nz:0},STYLES[k],{sd:(S.T*97+k*7919+seed*31+11)%2147483646+1});
    const C=clone(V,true),L=greedy(C);W={thr:1,tot:1,adv:1,nz:0,sd:1};
    if(C.win===null){endTurn(C);if(C.win===null){greedy(C);if(C.win===null)endTurn(C)}}
    const v=evaluate(C,me);if(v>bestV){bestV=v;bestL=L}if(bestV>9e4)break}
  return bestL}
/* Back-row order for a CPU team: sturdy in the middle around the totem. */
/* ---- which items the CPU gives out ----
   itemFit scores one item on one Pokémon against the opposing team, or returns -1 if it would do nothing useful there.
   aiItems then finds the best full set with no repeats (mix adds a little chance, so teams differ), trying every combination through a table of who already has one. */
const HARD=['Super Fang','Guillotine'],hits=k=>P[k].atk.filter(q=>q.dmg&&!q.fixed&&!HARD.includes(q.n)),
  pow=q=>Math.max(q.d,2),wide=q=>['area','all','front3','block','bomb','spear','diag'].includes(q.s)?.5:0,
  fly=k=>P[k].types.includes('Flying')||k==='Misdreavus',
  vs=(t,k)=>{const c=CHART[t];if(!c)return 0;const T=P[k].types;if(T.some(x=>c[2].includes(x))||t==='Ground'&&k==='Misdreavus')return-3;return T.filter(x=>c[0].includes(x)).length-T.filter(x=>c[1].includes(x)).length};
const GIVES={psn:['Venusaur','Weezing','Nidoking','Forretress'],brn:['Gengar','Houndoom','Arcanine','Ninetales','Magcargo'],par:['Tangela','Ampharos','Electrode'],slp:['Butterfree','Jynx','Magcargo','Hypno']};
const NOST={psn:['Poison','Steel'],brn:['Fire'],par:['Electric'],slp:[]};
function itemFit(k,c,foes){
  const p=P[k],A=hits(k),two=p.atk.every(q=>q.dmg),both=two&&A.length===2,top=A.length?Math.max(...A.map(pow)):0,W=A.length?Math.max(...A.map(wide)):0,num=f=>foes.filter(f).length;
  if(c.startsWith('gem')){const q=A.filter(q=>q.t===c.slice(3)).sort((a,b)=>pow(b)-pow(a))[0];return q?1.5+pow(q)*.18+wide(q)-(pow(q)<top?.4:0):-1}
  switch(c){
    case'claw':return p.sp>3?.6:2.3+(p.sp===1?1:p.sp===2?.4:0)+top*.12;
    case'band':return both&&top>=3?2+W+Math.abs(pow(A[0])-pow(A[1]))*.25:-1;
    case'scarf':return both&&p.sp<4?1.6+(p.sp<3?.6:0)+top*.08:-1;
    case'life':return k==='Alakazam'?3.6:A.length&&p.hp>=9?.7+W+p.hp*.04:-1;
    case'belt':{const n=num(f=>A.some(q=>vs(q.t,f)>0));return n>=2?.5+n*.42:-1}
    case'scope':{const L=p.atk.filter(q=>['line','pass','all','spear'].includes(q.s));return L.length?1+Math.max(...L.map(q=>q.dmg?pow(q):2))*.2+(k==='Marowak'?1:0):-1}
    case'sash':return k==='Dragonite'||k==='Shuckle'?-1:4.3-p.hp*.24;
    case'vest':{const n=num(f=>P[f].atk.some(q=>q.dmg&&q.s!=='melee'&&q.s!=='toss'&&q.s!=='diag'&&!q.fixed));return two&&n>=2?.7+n*.25+p.hp*.05:-1}
    case'sitrus':return 1.7+p.hp*.06;
    case'bell':return A.length&&p.hp>=9?.9+(two?.3:0)+(W?.2:0):-1;
    case'sludge':return p.types.includes('Poison')?3.4:-1;
    case'coin':return k==='Scizor'||k==='Togetic'?2.4:1.4;
    case'lum':{if(['Alakazam','Heracross','Starmie'].includes(k))return-1;const n=num(f=>Object.keys(GIVES).some(s=>GIVES[s].includes(f)&&!p.types.some(t=>NOST[s].includes(t))));return n?.9+n*.6+top*.06:-1}
    case'herb':{const n=num(f=>['Umbreon','Quagsire','Venomoth','Gengar'].includes(f));return n?.7+n*.6+(both?0:.5):-1}
    case'shed':{const n=num(f=>f==='Dugtrio'&&!fly(k)||['Kingdra','Tangela','Politoed','Quagsire','Piloswine','Ampharos'].includes(f));return n?.6+n*.55+(p.sp===1?.3:0):-1}
    case'balloon':{const w=vs('Ground',k),n=num(f=>P[f].atk.some(q=>q.dmg&&q.t==='Ground'));return w<0||fly(k)||!n?-1:.6+n*(.6+.6*w)}
    case'boots':{const n=num(f=>f==='Cloyster'||f==='Forretress')*.8+num(f=>f==='Golem')*.5;return n&&!fly(k)?.7+n:-1}
    case'eject':return p.hp<=11&&p.atk.some(q=>q.s!=='melee')?1.1:-1}
  return-1}
function aiItems(tm,foes,mix=0){const F={},fit=(k,c)=>{const z=k+c;if(F[z]===undefined){const f=itemFit(k,c,foes);F[z]=f<0?-1:f+Math.random()*mix}return F[z]};let D=new Map([[0,{v:0,L:tm.map(()=>null)}]]);
  for(const c of new Set(tm.flatMap(itemsFor))){const N=new Map(D);for(const[m,o]of D)tm.forEach((k,i)=>{if(m>>i&1||!itemsFor(k).includes(c))return;const f=fit(k,c);if(f<0)return;const b=m|1<<i,v=o.v+f+100,e=N.get(b);if(!e||v>e.v){const L=o.L.slice();L[i]=c;N.set(b,{v,L})}});D=N}
  let b=null;for(const o of D.values())if(!b||o.v>b.v)b=o;return b.L}
/* What an unused item is worth to its holder, so the CPU doesn't waste one or lock itself into its weaker attack. */
const KEEP={sash:1.6,sitrus:1.3,lum:.8,herb:.6,balloon:.6,claw:.6,eject:.5,scope:.4};
function itemWorth(u){const c=u.item;if(c==='sash')return u.hp===u.max?KEEP.sash:.3;if(c.startsWith('gem'))return.5;
  if((c==='band'||c==='scarf')&&u.last!==undefined){const[p,q]=[P[u.k].atk[u.last],P[u.k].atk[1-u.last]].map(pow);return q>p?-.5*(q-p):.2}
  return KEEP[c]||.2}
function aiOrder(tm,side){const row=side?0:N*(N-1),slots=(N===9?[3,4,5,2,6,1,7]:N===7?[2,3,4,1,5,0,6]:[2,3,4,5,1,6,0,7]).map(x=>row+x).filter(t=>t!==TOT[side]).slice(0,6);
  const idx=tm.map((k,i)=>i).sort((p,q)=>P[tm[q]].hp-P[tm[p]].hp),R=[];idx.forEach((i,j)=>R[i]=slots[j]);return R}

/* A gentler opponent: it takes the first good move it sees, never looks at your reply, and stops early. */
function planEasy(S,seed){const L=planTurn(S,1,seed);return L.slice(0,Math.max(1,Math.ceil(L.length*.6)))}
/* Danger: for each tile, which opponents could hit this Pokémon there on their next turn. {tile:[{id,now}]}, where now means without moving first. */
function reaches(S,g,i,t){const q=P[g.k].atk[i],c=next(S,g,i,[]);if(!c||!c.tiles.length)return false;const L=c.tiles;
  switch(q.s){
    case'melee':case'within':case'exact':case'line':case'pass':case'spear':case'pin':case'voltsw':case'toss':case'roar':return q.t==='Electric'?L.some(z=>victims(S,g,i,[z]).some(f=>f&&f.t===t)):L.includes(t);
    case'skull':return LOADED(S,g)&&L.includes(t);
    case'area':case'diag':return areaTiles(S,g,q).includes(t);
    case'all':case'front3':case'block':return D4.some(d=>step(g.t,d)>=0&&areaTiles(S,g,q,d).includes(t));
    case'bomb':case'tomb':return L.some(z=>q.s==='bomb'?dist(z,t)<=1:dist(z,t)===1);
    case'dig':return L.some(z=>dist(z,t)===1);
    case'fly':return L.some(z=>victims(S,g,i,[z]).some(f=>f.t===t))}
  return false}
function danger(v,id,tiles){const R={};
  for(const t of tiles){const S=clone(v,true),u=get(S,id);u.t=t;endTurn(S);R[t]=[];if(!on(u)||u.t!==t||S.win!==null)continue;
    for(const g of foes(S,u.side)){if(g.totem||whyNoAttack(S,g))continue;
      const hit=()=>P[g.k].atk.some((q,i)=>!whyNoAttack(S,g,i)&&(!q.dmg||q.nt||calc(S,g,u,q)>0||q.st&&typeMod(S,q.t,g,u)!==-3)&&reaches(S,g,i,t));
      if(hit()){R[t].push({id:g.id,now:1});continue}
      const M=moves(S,g),from=g.t,e=S.energy[g.side],c=speedInfo(S,g).cost;S.energy[g.side]-=g.bonus?0:c;g.moved=1;const mv=g.mv;
      for(const z in M){g.t=+z;g.mv=dist(from,g.t);if(hit()){R[t].push({id:g.id,now:0});break}}
      g.t=from;g.moved=0;g.mv=mv;S.energy[g.side]=e}}
  return R}
root.E={aiItems,itemFit,steps,span,going,sleepBlocked,danger,planEasy,P,CHART,NM,TOT,D4,X,Y,at,dist,near,step,dirOf,on,has,nm,newGame,clone,view,get,pieceAt,team,foes,empty,speedInfo,moves,legalPath,whyNoMove,doMove,next,whyNoAttack,victims,cost,doAttack,bounceChoices,doBounce,endTurn,setBoard,size,aiStep,act,greedy,planTurn,aiOrder,areaTiles,typeMod,calc,ITEMS,itemOf,itemsFor,itemsOk,status,evaluate,floats,LOADED};
if(typeof module!=='undefined')module.exports=root.E;
})(typeof window!=='undefined'?window:globalThis);
