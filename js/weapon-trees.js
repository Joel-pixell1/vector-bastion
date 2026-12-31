/* VECTOR BASTION - de skill trees van de tien wapens: alleen gegevens en vorm. Laden na combat.js, vóór weapon-cards.js.
   Elke tree is één verhaal: een knoop bouwt voort op de knopen waar hij aan vastzit (die moeten allemaal minstens niveau 1 zijn).
   Elke tree heeft een eigen vorm. shape = vorm van de knoop, edge = vorm van de lijn, size = [breedte, hoogte], core = plek van de kern.
   knoop = [x, y, volgt uit (nummers, 0 = de kern), sleutel, naam, uitleg, wat het getal is, getal op niveau L]
   Een aanvalsknoop heeft in plaats van de laatste twee één tegel: [naam, uitleg, waarde per niveau, hoogste niveau, notatie, prijsklasse].
   Die tegel komt bij Weapon te staan zolang het wapen in de toren zit.
   In het gevecht is v[sleutel] het niveau (0 tot 5, niet gekocht = undefined). De werking staat in weapon-cards.js. */
(function(root){
'use strict';
const LK=root.LK,WT=LK.WT={},lin=(b,s)=>L=>b+s*L,pc=x=>Math.round(x*100)+'%',x1=n=>n.toFixed(1)+'x',s1=n=>n.toFixed(1)+' s',m1=n=>(Math.round(n*10)/10)+' m';

/* wortels: een druppel wordt een stroom, een moeras, een hart */
WT.venom={shape:'hex',edge:'root',size:[390,1480],core:[195,40],n:[
 [195,150,[0],'splash','Splash','Drops splash wide. Drops and bursts leave a pool of venom on the ground.','Puddle',L=>m1(5.4+.6*L)],
 [58,262,[1],'spread','Long Spores','Spores fly much farther and reach the enemies behind.','Reach',L=>m1(34+8*L)],
 [332,262,[1],'contagion','Contagion','An infected enemy infects the enemies around it, those behind it first.','Reach',L=>m1(8+1.5*L)],
 [195,286,[1],'a1','Venom Rounds','The tower dips its own shots in venom.',['Venom Rounds','Chance for a normal shot to infect its target.',lin(.02,.004),45,'p','B']],
 [48,382,[2],'conf','Confluence','Puddles that touch flow together into one pool. A larger pool poisons harder.','Poison at full size',L=>'+'+20*L+'%'],
 [195,410,[2,3],'carrier','Carriers','Infected enemies leak. They leave new puddles wherever they walk.','A puddle every',L=>s1(2.9-.3*L)],
 [342,382,[3],'potency','Deep Infection','An enemy holds more layers before it bursts, so the burst hits harder.','Layers',L=>''+(5+L)],
 [62,502,[5],'geyser','Boiling Pool','Large pools erupt: a jet burns those standing in them and throws new drops.','Spits every',L=>s1(3.6-.3*L)],
 [195,534,[5,6],'roots','Roots','A living vein grows to every pool. The tower drinks through it, and whoever crosses it is poisoned.','Repair for each pool',L=>(.05*L).toFixed(2)+'% / s'],
 [328,502,[7],'burst','Rupture','Bursts grow wider and throw more spores. An infected enemy that dies bursts too.','Burst',L=>m1(8+L)],
 [48,622,[8],'delta','Split Spores','A spore that lands can splash and fly on to another enemy.','Chance',L=>pc(.2*L)],
 [342,622,[10],'a2','Corrosive Rounds','Ruptures taught the tower where the armor is thin.',['Damage to Infected','Normal shots deal more damage to infected enemies.',lin(1.02,.02),60,'x','D']],
 [195,668,[11,9,10],'outbreak','Outbreak','Quick bursts form a chain that grows stronger. Every sixth link erupts in a huge wave of venom.','For each link',L=>'+'+(4+2*L)+'%'],
 [66,780,[13],'moat','Toxic Moat','The roots overflow. A ring of venom flows around the tower, slowing and infecting what comes close.','Width',L=>m1(4+.8*L)],
 [324,780,[13],'shell','Living Shell','The tower drinks the dead. Every 25 infected kills form a slime shell that blocks a hit and bursts when it breaks.','Tower health',L=>'+'+7*L+'%'],
 [54,898,[14],'bloom','Toxic Bloom','Every burst opens a bloom that bursts a second time and infects everything around it.','Bloom',L=>x1(.8+.3*L)+' damage'],
 [336,898,[15],'mutate','Meltdown','An enemy that survives a burst starts to melt. It leaks venom and takes more damage for a while.','Extra damage',L=>'+'+5*L+'%'],
 [195,956,[16,17],'swamp','Living Swamp','Blooms and mutations share one heart. With each beat all pools rupture and all venom swells.','A beat every',L=>s1(13-L)],
 [58,1072,[18],'under','Undertow','Every burst pulls the enemies nearby in, ready for the next burst.','Pull',L=>m1(1.5+1.2*L)],
 [332,1072,[18],'host','Host','The strongest infected enemy becomes the host. It spreads its layers and part of its poison every second.','Spread damage',L=>pc(.3+.1*L)],
 [195,1096,[18],'a3','Heartbeat Volley','The guns beat along with the swamp.',['Heartbeat Volley','Normal shots fired at infected enemies with every beat.',lin(2,.25),40,'i','B']],
 [72,1212,[19],'flood','Flood','The swamp runs over. A wave of venom rolls over the field, all the way to the back.','A flood every',L=>s1(24-2*L)],
 [318,1212,[20],'symb','Symbiosis','The tower lives on its hosts: stronger for each one, up to 25, and it lashes at enemies that come close.','For each enemy',L=>'+'+(.4*L).toFixed(1)+'% damage'],
 [195,1330,[22,23,21],'pandemic','Pandemic','The venom is everywhere. New enemies enter the field already infected.','Layers on arrival',L=>''+L]]};

/* een bliksem: de stam springt van links naar rechts, de takken slaan uit */
WT.tesla={shape:'dia',edge:'bolt',size:[390,1500],core:[195,40],n:[
 [140,146,[0],'fork','Forked Lightning','The bolt splits up and charges more enemies for the net.','Extra jumps',L=>'+'+Math.ceil(L*.8)],
 [262,216,[1],'static','Static Charge','Charged enemies stay linked longer, move slower and take more damage. Reactions with lightning hit harder.','Extra damage',L=>'+'+5*L+'%'],
 [56,262,[1],'volt','Live Ground','The bolt runs into the ground. The spot shocks and charges whoever crosses it.','Shock',L=>pc(.1+.06*L)+' damage / s'],
 [338,316,[2],'a1','Arc Rounds','The charge jumps over to the guns.',['Arc Rounds','Chance for a normal shot to arc to 2 enemies nearby.',lin(.02,.004),45,'p','B']],
 [204,340,[2],'storm','Chain Reaction','When a charged enemy dies, its charge now strikes the enemy it jumps to.','New bolt',L=>pc(.25+.1*L)+' damage'],
 [54,384,[3],'over','Overcharge','Every 4th bolt carries the stored charge and bursts into a globe of plasma.','4th bolt',L=>x1(1.4+.35*L)+' damage'],
 [150,466,[3,5],'pylon','Pylons','Charged ground grows into pylons. They are fixed corners of the net.','Pylons',L=>''+(1+(L>=3)+(L>=5))],
 [52,560,[6],'focus','Closed Circuit','A closed shape discharges a second time. Jumps without a target race back to the first enemy.','Each jump back',L=>pc(.15*L)+' damage'],
 [276,526,[7],'net','Tesla Grid','Every enemy holds three lines, shapes can have five corners and the lines bite harder.','Line damage',L=>'+'+12*L+'%'],
 [124,652,[8],'grid','Shield Coil','Arcs shield the tower from up to 3 hits. Each blocked hit discharges all around it.','A shield every',L=>s1(20-2*L)],
 [252,646,[8,9],'ball','Ball Lightning','The core throws out ball lightning. It drifts, zaps and drags the net with it.','A ball every',L=>s1(9-.8*L)],
 [342,736,[9],'a2','Conductive Rounds','Charged enemies draw the bullets in.',['Critical Hits on Charged','Extra critical chance of normal shots on charged enemies.',lin(.02,.005),40,'p','B']],
 [186,770,[10,11],'thunder','Thunderstorm','The sky charges everything in range. Then the whole net pulses four seconds long.','A strike every',L=>s1(18-1.4*L)],
 [58,854,[13],'aura','Storm Wall','The storm closes a ring around the tower. It slows and shocks what comes close.','Ring',L=>pc(.2+.08*L)+' damage / s'],
 [278,872,[13],'magnet','Magnetic Field','Ball lightning becomes magnetic and drags enemies into the net.','Pull',L=>m1(1+.8*L)+' / s'],
 [156,966,[15],'rail','Rail Strike','The field becomes a barrel. A straight bolt shoots through everything on its line.','A strike every',L=>s1(11-L)],
 [48,974,[14],'emp','Pulse','The storm knocks out every engine. Its strikes and shapes leave enemies stunned.','Stun',L=>s1(.2+.15*L)],
 [58,1094,[17],'a3','Storm Drive','While the enemy stands still, the guns turn faster.',['Storm Drive','Extra attack speed for 4 seconds after a thunderstorm.',lin(.1,.02),45,'p','B']],
 [304,1010,[16],'rod','Lightning Rod','Every bolt and every shape strikes its strongest enemy once more.','Extra strike',L=>pc(.3+.14*L)+' damage'],
 [204,1100,[16,19],'loop','Feedback Loop','Bolts gain power with every jump. Shapes hit harder for each corner, up to six.','For each jump',L=>'+'+4*L+'%'],
 [92,1204,[20,18],'god','Storm Core','More bolts leave the core. A charged boss becomes the center of the net.','Extra bolts',L=>(L*.4).toFixed(1)],
 [262,1222,[21],'eye','Eye of the Storm','A storm cloud breaks loose. It crosses the field and strikes what is under it.','Cloud',L=>pc(.4+.12*L)+' damage'],
 [58,1322,[21],'superc','Supercharge','Every charged enemy feeds the coil, up to 10. It recharges faster.','For each enemy',L=>'+'+L+'% speed'],
 [196,1372,[22,23],'perp','Perpetual Storm','A storm that feeds itself. Each charged enemy that dies brings the next one closer.','Closer by',L=>(.12*L).toFixed(2)+' s']]};

/* een vlam: begint onderaan bij de kern, wordt breed en loopt boven in een punt uit */
WT.inferno={shape:'pent',edge:'flame',size:[390,1450],core:[195,1392],n:[
 [195,1276,[0],'scorch','Burning Ground','The flame sets the ground on fire.','Fire',L=>pc(.1+.05*L)+' damage / s'],
 [104,1172,[1],'blue','Blue Core','The flame burns hotter, and a blue-white core shoots through it and far past it.','Burn damage',L=>'+'+8*L+'%'],
 [286,1172,[1],'wild','Wildfire','A burning enemy that dies sets everything around it on fire.','Reach',L=>m1(7+1.4*L)],
 [195,1120,[1],'a1','Incendiary Rounds','The guns fire through the flame.',['Incendiary Rounds','Chance for a normal shot to set its target on fire.',lin(.02,.004),45,'p','B']],
 [56,1052,[2],'heat','White Heat','Enemies that keep burning turn white-hot and burn harder.','At most',L=>(1.3+.2*L).toFixed(1)+'x damage'],
 [195,1000,[2,3],'hell','Fire Leap','Fire leaps from burning enemies to those beside them.','Leaps at once',L=>''+(2+L)],
 [334,1052,[3],'back','Backdraft','The fire inside enemies draws together, then all of them explode.','Explosions every',L=>s1(11-.8*L)],
 [48,930,[5],'twin','Second Burner','With one bar of heat in the furnace, another flame opens on the other side.','Second flame',L=>pc(.35+.12*L)+' damage'],
 [195,884,[6],'smoke','Fire Trails','Burning enemies leave a trail of fire where they walk.','Trail lasts',L=>s1(1.2+.3*L)],
 [342,930,[6,7],'whirl','Fire Whirl','The explosions pull the fire up into a whirl that walks from enemy to enemy.','A whirl every',L=>s1(12-L)],
 [48,808,[8],'a2','Heat Rush','The hotter the barrels, the faster they turn.',['Heat Rush','Attack speed for every burning enemy, up to 20.',lin(.005,.0008),40,'p2','B']],
 [276,808,[9,10],'erupt','Eruption','The ground gives way. Pillars of fire burst out under your enemies.','Pillars',L=>''+(2+L)],
 [136,742,[8,12],'ring','Firestorm','At three bars of heat the flames never stop. They turn around the tower and reach farther.','Reach',L=>'+'+3*L+'%'],
 [342,696,[12],'ember','Ember Shield','Ash of burned enemies glows around the tower and catches damage.','For each enemy',L=>(.15*L).toFixed(2)+'% of health'],
 [56,640,[13],'vein','Lava Rivers','Every eruption leaves a river of lava from the core to the enemy.','River',L=>pc(.25+.1*L)+' damage / s'],
 [300,580,[14],'soft','Molten Armor','White-hot armor runs off. Enemies that burn for 3 seconds take more damage from tower and weapon.','Extra damage',L=>'+'+5*L+'%'],
 [334,464,[16],'a3','Slag Rounds','Shots that hit molten armor make it splash.',['Slag Rounds','Normal shots on enemies that burn for 3 seconds splash for part of their damage.',lin(.1,.015),40,'p','D']],
 [70,518,[15],'fwall','Wall of Fire','The cracks close into a circle. A wall of fire burns everything that walks through it.','A wall every',L=>s1(20-1.6*L)],
 [190,512,[15,16],'oxy','Roaring Breath','Now and then the core roars. For a moment the flame is far longer and wider.','A roar every',L=>s1(9-.8*L)],
 [130,404,[18,19],'flare','Living Fire','All fire becomes one. All burning ground bursts at once, more often the hotter the furnace.','A breath every',L=>s1(14-L)],
 [266,376,[20],'temp','Heat Wave','From two bars of heat, waves of fire roll over the field. The guns share the heat.','At full heat',L=>'+'+7*L+'% damage'],
 [106,290,[20],'gust','Feeding Whirl','A whirl grows with every enemy that dies near it and lives longer.','For each enemy',L=>'+'+(3+L)+'% size'],
 [250,260,[21],'volcano','Volcano','The pressure finds a way out. The core throws molten rock over the field, more of it the hotter it is.','Rocks',L=>''+(4+2*L)],
 [180,140,[22,23],'sunfire','Sunfire','With the furnace nearly full a sun rises, sails into the thickest group and bursts over everything.','Blast',L=>x1(1.5+.5*L)+' damage']]};

/* een prisma: licht valt binnen, breekt in drie stralen die recht naar beneden lopen en komt weer samen in de lens */
WT.prism={shape:'tri',edge:'beam',size:[390,1430],core:[195,40],n:[
 [195,150,[0],'split','Spectrum','The light breaks into more colours. Each colour is a ray of its own.','Colours',L=>''+(3+L)],
 [62,262,[1],'melt','Meltdown','A target that dies in the beam bursts from the heat.','Burst',L=>x1(.8+.3*L)+' damage'],
 [328,262,[1],'crystal','White Light','An enemy that catches three colours at once flashes white for a heavy hit.','Flash',L=>'2 s of the beam'],
 [195,262,[1],'a1','Refracting Rounds','Shots break on their target, just like the light.',['Refracting Rounds','Chance for a normal shot to break into 2 more shots.',lin(.02,.004),45,'p','B']],
 [62,376,[2],'memo','Heat Memory','When a target dies, its light flies on to the next one and bursts there.','Heat kept',L=>pc(.18*L)],
 [195,376,[2,3],'pierce','Broad Light','Every coloured ray gets wider and burns harder.','Ray damage',L=>pc(.8+.05*L)+' of the beam'],
 [328,376,[3],'burst','Flare','A white flash now also burns everything around it.','Around it',L=>pc(.15+.12*L)+' of the flash'],
 [62,490,[5],'lens','Merging Lens','All that heat needs one focus. Beams without a target join the strongest one.','Each joined beam',L=>'+'+pc(.5+.14*L)+' damage'],
 [195,490,[6],'mirror','Mirror Shell','A turning shell of light guards the tower. Whatever hits it gets a beam straight back.','Sent back',L=>(.6*L).toFixed(1)+'% of its health'],
 [328,490,[7],'garden','Light Spill','A white flash paints the enemies nearby, so they flash too.','Spill',L=>pc(.1+.07*L)+' of the flash'],
 [62,604,[8],'a2','Focal Rounds','The guns aim where the light is.',['Damage in the Beam','Normal shots deal more damage to the target of the beam.',lin(1.03,.03),60,'x','D']],
 [195,604,[8,9],'sweep','Full Sweep','The lens turns. One beam sweeps all the way around.','A sweep every',L=>s1(17-1.2*L)],
 [328,604,[10],'glass','Light Pools','Where the beam rests, a pool of light stays behind and keeps burning.','Pool',L=>pc(.15+.08*L)+' damage / s'],
 [195,718,[12],'disco','Kaleidoscope','The sweep splits. It turns with 3 fans of light.','Sweep',L=>x1(2.5+.4*L)+' damage'],
 [62,718,[11],'hue','Living Colors','Every colour gets its own power. Warm light burns harder, blue light slows.','Warm light',L=>'+'+8*L+'% damage'],
 [328,718,[13],'reson','Resonance','At full heat every coloured enemy flashes white at the same moment.','Every',L=>s1(4-.4*L)],
 [195,832,[15,14,16],'sun','Solar Lance','Three rays become one. At full heat the beam is a lance that hits everything on its line.','Lance',L=>(1+.08*L).toFixed(2)+'x damage'],
 [328,900,[17],'after','Afterimage','The lance burns itself into the air. Every sweep comes back after a second.','Second sweep',L=>pc(.2+.12*L)+' damage'],
 [195,948,[17],'a3','Light Drive','Every shot adds light to the beam.',['Beam Heat per Shot','Seconds of heat that a normal shot adds to the beam on the same target.',lin(.02,.006),40,'s2','B']],
 [62,900,[17],'store','Stored Light','A beam without a target gathers orbs of light and throws them all at the next one.','Stored',L=>'up to '+x1(1+.8*L)+' damage'],
 [62,1040,[20],'spect','Second Refraction','An enemy hit by a colour breaks the light again.','Second split',L=>pc(.07+.06*L)+' damage'],
 [328,1040,[18],'halo','Halo','The light closes into a ring at the edge of your range. It cuts every enemy that crosses it.','Ring',L=>x1(.8+.35*L)+' damage'],
 [195,1130,[21,22],'blind','Blinding Light','The sweep is too bright to look at. Enemies stand still.','Blind for',L=>s1(.4+.2*L)],
 [195,1270,[23,19],'nova','Supernova','An enemy that dies in the lance becomes a star for one moment.','Explosion',L=>x1(3+L)+' damage']]};

/* een ijskristal: cellen die aan elkaar vastgroeien, zonder lijnen */
WT.cryo={shape:'cell',edge:'none',size:[390,1290],core:[195,72],n:[
 [195,200,[0],'icy','Long Trail','The frozen trail gets wider and stays much longer.','Trail lasts',L=>s1(2.5+.6*L)],
 [84,264,[1],'deep','Brittle','The cold goes deeper. Frozen enemies take more damage, and Reactions with cold hit harder.','Extra damage',L=>'+'+14*L+'%'],
 [306,264,[1],'snap','Cold Snap','Enemies on the trail freeze solid sooner.','Freezes after',L=>s1(1.8-.2*L)],
 [195,328,[1],'a1','Frost Rounds','The barrels ice over.',['Frost Rounds','Chance for a normal shot to freeze its target for 0.8 seconds.',lin(.015,.003),45,'p','B']],
 [84,392,[2],'chain','Shatter Chain','Brittle enemies break apart. The splinters freeze the next ones.','Splinters',L=>pc(.5+.1*L)+' damage'],
 [195,456,[2,3],'spikes','Frost Echo','A second wave of frost follows every ice surge. It hits and chills once more.','Echo',L=>pc(.3+.12*L)+' damage'],
 [306,392,[3],'glacier','Glacier','The trail no longer just melts. It spreads out like a glacier.','Trail growth',L=>'+'+4*L+'% / s'],
 [84,520,[5],'ice','Icicle Volley','Splinters gather around the core and shoot at frozen enemies.','An icicle every',L=>(1.9-.2*L).toFixed(1)+' s'],
 [306,520,[7],'slide','Black Ice','The trail is smooth as glass. Enemies that step on it slide back.','Slide',L=>m1(1.5+.7*L)],
 [195,584,[6],'armor','Cold Armor','A wall of frost circles the tower. Each frozen enemy makes it thicker, up to 10.','For each enemy',L=>'-'+(.6*L).toFixed(1)+'% damage taken'],
 [84,648,[8],'a2','Shatter Rounds','Frozen enemies crack under fire.',['Critical Hits on Frozen','Extra critical chance of normal shots on frozen enemies.',lin(.02,.006),40,'p','B']],
 [306,648,[9],'field','Blizzard','Cold air rises from the glacier. A storm rages above every ice surge.','Storm',L=>pc(.08+.05*L)+' damage / s'],
 [195,712,[10,12],'hail','Hail','The storm drops its ice. Icicles rain down on your enemies.','Icicles',L=>''+(3+2*L)],
 [84,776,[11,13],'numb','Frostbite','The cold stays in the bones. Every time an enemy freezes, it gets slower for good, down to half.','Each time',L=>'-'+(2+2*L)+'% speed'],
 [306,776,[12],'aval','Avalanche','Too much snow. A front of ice rolls away from the tower and takes enemies along.','A front every',L=>s1(19-1.4*L)],
 [195,840,[13,14,15],'comet','Ice Age','A comet falls, and with it everything in range freezes.','A comet every',L=>s1(24-1.8*L)],
 [84,904,[16],'statue','Ice Statues','Enemies that die frozen stay standing. They block the others and then burst.','Statue lasts',L=>s1(1.5+.5*L)],
 [306,904,[16],'ball','Snowball','A ball of ice rolls off the front and grows with every enemy it hits.','Snowball',L=>x1(1+.4*L)+' damage'],
 [195,968,[16],'a3','Frozen Barrage','When everything stands still, the guns open up.',['Frozen Barrage','Normal shots fired at once when the comet lands.',lin(3,.3),40,'i','B']],
 [84,1032,[17],'zero','Absolute Zero','Cold without a limit. Bosses stay frozen longer and break more easily.','Boss damage',L=>'+'+12*L+'% while frozen'],
 [306,1032,[18],'hop','Twin Beam','The cannon splits. A second beam hunts another group and leaves its own trail.','Second beam',L=>pc(.25+.1*L)+' damage'],
 [195,1096,[19,20,21],'melt2','Meltwater','Enemies that shatter leave water. It freezes in the cracks of the tower and repairs it.','For each enemy',L=>(.08*L).toFixed(2)+'% of health'],
 [306,1160,[21,22],'heart','Winter Heart','Every frozen enemy cools the cannon, up to 12. It reloads faster.','For each enemy',L=>'+'+(1.2*L).toFixed(1)+'% speed'],
 [195,1224,[22,23],'eternal','Eternal Winter','A blizzard fills your range and slowly freezes the whole field shut.','Field freezes in',L=>s1(1.8/(.2+.12*L))]]};

/* een aanvalsplan: een ruitjesveld met rechte lijnen */
WT.mortar={shape:'sq',edge:'grid',size:[390,1330],core:[195,40],big:[6,7,9,13,15,20,21,24],n:[
 [195,152,[0],'skip','Skipping Shells','Shells bounce on across the field and blast again at every bounce.','Bounces',L=>''+Math.ceil(L/2)],
 [65,152,[1],'burrow','Burrower','A shell drills under the ground and erupts behind the group.','Every',L=>s1(9-.8*L)],
 [325,152,[1],'mafter','Second Blast','Every shell goes off twice: a hotter blast bursts inside the first.','Second blast',L=>pc(.2+.11*L)+' damage'],
 [195,266,[1],'a1','Grenade Rounds','The small guns lob grenades too.',['Grenade Rounds','Chance for a normal shot to drop a skipping grenade on its target.',lin(.02,.004),45,'p','B']],
 [65,266,[2],'lift','Uplift','Blasts throw enemies into the air. They crash down on the rest.','Chance',L=>6+5*L+'%'],
 [65,380,[5],'echo','Chain Reaction','Blasts set off shells that still lie there, and every link hits harder.','Each link',L=>'+'+8*L+'% damage'],
 [325,266,[3],'oil','Ring Pattern','Every other salvo lands as a ring that closes in on the group.','Ring',()=>'closes in'],
 [325,380,[7],'mdbl','Double Ring','After a ring has landed, a second ring of blasts closes in on the middle.','Second ring',L=>pc(.2+.1*L)+' damage'],
 [195,380,[6,8],'mines','Minefield','Some shells lie ahead of the enemies and blow a moment later.','Extra charges',L=>Math.ceil(L/2)+' per salvo'],
 [65,494,[6],'wave','Ground Wave','Each salvo sends a shock ring over the ground that throws enemies back.','Wave',L=>pc(.1+.08*L)+' damage'],
 [195,494,[9],'anchor','Sky Anchor','A giant shell hangs high above the strongest enemy, then falls.','Every',L=>s1(15-1.4*L)],
 [325,494,[8],'a2','Seed Rounds','The guns plant charges.',['Seed Rounds','Chance for a normal shot to leave a charge under its target.',lin(.02,.003),60,'p','B']],
 [65,608,[10],'mwalk','Walking Salvo','A third pattern: blasts run one after another from near the tower out through the crowd.','Walk',()=>'joins the salvos'],
 [195,608,[11],'mshard','Shrapnel Fan','Blasts on bosses and heavy enemies throw a fan of splinters behind them.','Splinters',L=>pc(.15+.08*L)+' damage'],
 [65,722,[13],'carpet','Rolling Barrage','Rows of shells walk across the field toward the tower.','Barrage every',L=>s1(20-1.6*L)],
 [195,722,[14],'fault','Fault Line','The ground splits open from the tower, and the crack erupts piece by piece.','Every',L=>s1(13-L)],
 [325,722,[12,14],'a3','Fire Mission','The gunners call in the big gun.',['Fire Mission','Chance for a critical normal shot to call a shell on its target.',lin(.03,.005),40,'p','B']],
 [65,836,[15],'mhop','Leaping Mines','A charge that wakes up leaps onto an enemy before it goes off.','Leap damage',L=>'+'+12*L+'%'],
 [195,836,[16],'canister','Cluster Canister','A canister bursts high up and rains two rings of bomblets.','Every',L=>s1(12-L)],
 [325,836,[17],'sink','Sinkhole','The end of a long chain collapses and drags enemies to its center.','Pull',L=>m1(4+2*L)+' / s'],
 [195,950,[18,19,20],'nuke','Splitting Shell','A giant shell that breaks into four, and each of those into three.','Every',L=>Math.max(3,9-L)+' salvos, '+x1(2+.5*L)+' damage'],
 [65,1064,[21],'zone','Aftermath','The giant shell leaves a circle of charges around where it lands.','Charges',L=>x1(.5+.2*L)+' damage'],
 [325,1064,[21],'clap','Thunderclap','Every giant shell sends a ring across the whole field that hurls all back.','Ring',L=>pc(.3+.15*L)+' damage'],
 [195,1178,[22,23],'war','Grand Finale','All guns at once. A spiral of shells sweeps the field from edge to tower.','Every',L=>s1(38-3*L)]]};

/* een boom: begint onderaan bij de stam en groeit omhoog */
WT.ironwood={shape:'bud',edge:'bough',size:[390,1460],core:[195,1392],n:[
 [195,1280,[0],'barb','Barbs','Splinters cut deeper into enemies that already have splinters in them.','For each stuck splinter',L=>'+'+(3+2*L)+'% damage'],
 [66,1192,[1],'thorny','Thorns','The roots grow thorns. Whatever touches a root gets hurt.','Thorns',L=>x1(2.5*(.06+.03*L))+' damage / s'],
 [324,1192,[1],'pierc','Sharp Points','A splinter can go straight through its first target.','Chance',L=>15*L+'%'],
 [195,1166,[1],'a1','Splinter Shots','The tower loads splinters as well.',['Splinter Shots','Chance for a normal shot to leave a splinter in its target.',lin(.04,.006),45,'p','B']],
 [58,1070,[2],'crush','Crushing Grip','The roots squeeze harder.','Squeeze',L=>'+'+20*L+'% damage'],
 [332,1070,[3],'lodge','Chain Burst','Splinters that burst out of an enemy can get stuck in the enemies around it.','Chance',L=>10*L+'%'],
 [195,1044,[2,3],'annual','Growth Rings','Every 20 enemies the tree destroys add a ring, up to 10. The crown grows with it.','For each ring',L=>'+'+(1+1.2*L).toFixed(1)+'% damage'],
 [58,948,[5],'swing','Swing','Prey that survives the grip is swung through the rows and slammed down.','Slam',L=>x1(.5+.22*L)+' damage'],
 [332,948,[6],'a2','Weak Spots','The tower aims at the splinters.',['Damage to Splintered','Normal shots deal more damage to enemies with a splinter in them.',lin(1.02,.02),60,'x','D']],
 [195,922,[7],'sapling','Saplings','The crown drops seeds. They grow into small trees that shoot splinters for 24 seconds.','Small trees',L=>'up to '+L],
 [58,826,[8],'snare','Snare','Roots hold on to everything they touch. Enemies hit by a root are slowed.','Slowed for',L=>s1(1+.3*L)],
 [332,826,[9],'cone','Pine Cones','Every 5 seconds a cone falls on the largest group and leaves two splinters in everyone.','Cone',L=>x1(.6+.25*L)+' damage'],
 [195,800,[10],'bark','Bark','The tower gets a thick bark. Bursting splinters add a layer that blocks one hit, up to 3.','One block every',L=>(24-2*L)+' bursts, tower health +'+6*L+'%'],
 [195,680,[11,12,13],'taproot','Taproot','The thickest root breaks out of the ground, right under the largest group.','Impact',L=>x1(1.6+.55*L)+' damage, every '+s1(14-L)],
 [58,582,[14],'leaffall','Falling Leaves','The crown shakes. A wave of sharp leaves sweeps over the largest group.','Leaves',L=>x1(.5+.2*L)+' damage, every 7 s'],
 [332,582,[14],'spring','Spring','The sap starts to flow. Roots and splinters are faster.','Speed',L=>'+'+4*L+'%'],
 [58,460,[15],'a3','Root Call','The tower knocks, a root answers.',['Root Call','Chance for a normal shot to call up a root under its target.',lin(.03,.005),45,'p','B']],
 [332,460,[16],'sapheal','Healing Sap','Every squeeze of a root heals the tower.','Healing',L=>(.05*L).toFixed(2)+'% of its health'],
 [195,434,[15,16],'briar','Brambles','Where splinters burst, brambles grow for 4 seconds. They slow and scratch.','Brambles',L=>x1(2*(.05+.025*L))+' damage / s'],
 [195,314,[19,17,18],'strangle','Stranglehold','Several roots can grab the same boss. Every extra root makes them all stronger.','Each extra root',L=>'+'+10*L+'% damage'],
 [58,216,[20],'wildw','Wildwood','Saplings grow a root of their own and hold on to enemies nearby.','Small root',L=>x1(2*(.2+.08*L))+' damage / s'],
 [332,216,[20],'hedge','Hedge','Every 20 seconds a hedge of thorns rises around the tower. Enemies get stuck in it.','Hedge stands',L=>s1(2+.6*L)],
 [195,190,[20],'spear','Heartwood','Every 6th volley the tree throws a spear of heartwood through the whole row.','Spear',L=>x1(2+.6*L)+' damage'],
 [195,70,[21,22,23],'world','World Tree','For 6 seconds the tree is at full size. It has two more roots and fires twice as fast.','World Tree every',L=>s1(30-2*L)]]};

/* een sterrenkaart: links wat klein klikt, rechts wat groot wordt; in het midden komt alles samen */
WT.constel={shape:'astra',edge:'chart',size:[390,1460],core:[195,40],n:[
 [195,152,[0],'kspk','Spark','Stars that click together throw sparks. Every joint hurts the enemies around it.','Each joint',L=>pc(.12+.06*L)+' damage'],
 [66,240,[1],'kecho','Afterimage','The outline of a small figure stays in the air. A moment later it snaps shut once more.','Afterimage',L=>pc(.2+.08*L)+' damage'],
 [324,240,[1],'ktail','Comet Tail','Stars leave a trail on the way to their figure. It cuts everything it crosses.','Trail',L=>pc(.2+.09*L)+' damage'],
 [195,266,[1],'a1','Falling Star','The tower points at a target and a star falls on it.',['Falling Star','Chance for a normal shot to bring down a star on its target.',lin(.03,.005),45,'p','B']],
 [58,362,[2],'ksnr','Tight Knot','A figure that closes ties its enemies together. They are slowed, and a square holds them still.','Slowed for',L=>s1(.8+.4*L)],
 [332,362,[3],'kspir','Double Spiral','A new large figure. Two long arms turn over the whole field.','Double Spiral',L=>x1(1.7+.3*L)+' damage'],
 [195,388,[2,3],'kglow','Bright Sky','Every star that glows makes the small figures stronger.','For each glowing star',L=>'+'+(1+L)+'% damage'],
 [58,484,[5],'kpent','Fifth Star','Five stars form a saw. It spins over a large group and cuts six times per second.','Each cut',L=>pc(.35+.1*L)+' damage'],
 [332,484,[6],'karr','Arrow','A new large figure. It aims at the strongest enemy and flies straight through the rows. Bosses come first.','Arrow',L=>x1(2.6+.5*L)+' damage'],
 [195,510,[7],'a2','Marked by Light','The cuts keep glowing. The tower aims at them.',['Damage to Marked','Normal shots deal more damage to enemies that a figure cut in the last 3 seconds.',lin(1.02,.02),60,'x','D']],
 [58,606,[8],'kwave','Light Wave','A bridge breaks open. Two waves of light roll away from it.','Each wave',L=>pc(.35+.15*L)+' damage'],
 [332,606,[9],'ktwin','Mirror Figure','Every large figure gets a reflection that cuts along.','Reflection',L=>pc(.25+.1*L)+' damage'],
 [195,632,[10],'kward','Guardian Stars','After a large figure the stars protect the tower. They block one hit, up to 3.','One block after',L=>{const n=Math.max(1,4-Math.floor(L/2));return n+(n>1?' large figures':' large figure')+', tower health +'+6*L+'%';}],
 [195,752,[11,12,13],'kburst','Final Burst','At the end of a large figure every star bursts. Each step makes the bursts stronger.','Each star',L=>x1(.6+.3*L)+' damage'],
 [58,850,[14],'klong','Horizon Line','Every 4th bridge runs on in both directions, right across the field.','Horizon Line',L=>x1(1+.3*L)+' damage'],
 [332,850,[14],'krain','Star Rain','The burst shakes the sky. Stars fall all over the field.','Falling stars',L=>(4+2*L)+' for '+pc(.5+.15*L)+' damage'],
 [58,972,[15],'kfast','Restless Sky','The stars cannot sit still. They fly, click and cut faster.','Speed',L=>'+'+6*L+'%'],
 [332,972,[16],'kstay','Lasting Glow','Some stars keep glowing after the large figure. The next one comes sooner.','Stars that stay lit',L=>''+L],
 [195,998,[15,16],'a3','Lamplighter','The tower lights the stars too.',['Lamplighter','Chance for a normal shot to make one more star glow.',lin(.02,.003),45,'p','B']],
 [195,1118,[19,17,18],'kzod','Zodiac','The whole sky lights up. A wheel of twelve stars turns over the field and then bursts.','Zodiac',L=>x1(.7+.22*L)+' damage per cut, every '+s1(34-2.4*L)],
 [58,1216,[20],'kghost','Hidden Stars','The small figures no longer wait. During a large figure, faint stars keep forming new ones.','Their figures',L=>pc(.25+.1*L)+' damage'],
 [332,1216,[20],'kpull','Pull of the Stars','The stars of a large figure drag enemies into their lines.','Pull',L=>m1(5+3*L)+' / s'],
 [195,1242,[20],'khot','White Light','The lines burn white. They are thicker, and everything hits harder.','Damage',L=>'+'+18*L+'%'],
 [195,1362,[21,22,23],'kend','Eternal Sky','The stars remember. Every large figure in this battle makes all figures stronger, up to 25 times.','For each large figure',L=>'+'+2*L+'% damage']]};

/* een slang: één lijf dat door de hele tree kronkelt, met onderaan drie koppen */
WT.hydra={shape:'fang',edge:'snake',size:[390,1460],core:[195,40],n:[
 [195,152,[0],'fang','Wide Jaws','The jaws open wider. A bite hits the enemies beside its prey too.','Beside the prey',L=>pc(.2+.08*L)+' damage'],
 [66,240,[1],'coil','Coils','The body has sharp edges. Enemies that touch it are cut and slowed.','Body',L=>x1(2*(.08+.035*L))+' damage / s'],
 [324,240,[1],'hunger','Hunger','Every meal makes it hungrier. It moves and bites faster for 3 seconds, up to 10 meals.','For each meal',L=>'+'+(1.2*L).toFixed(1)+'% speed'],
 [195,266,[1],'a1','Scent','The tower marks the prey, the snake smells it.',['Scent Rounds','Chance for a normal shot to mark its target. The snake goes there first and bites 1.6x as hard.',lin(.03,.005),45,'p','B']],
 [58,362,[2],'shed','Shed Skin','The snake grows out of its skin. The old skin stays on the ground as a barbed wall.','A skin every',L=>s1(11-L)],
 [332,362,[3],'lunge','Lunge','When prey is far away, the snake shoots forward, straight through everything in between.','Lunge',L=>x1(.6+.2*L)+' damage'],
 [195,388,[2,3],'scale','Stronger Links','Every link adds weight to the bite.','For each link',L=>'+'+(2.4+.6*L).toFixed(1)+'% damage'],
 [58,484,[5],'tail','Tail Whip','The tail strikes out and throws enemies back.','Whip',L=>x1(.5+.2*L)+' damage'],
 [332,484,[6],'a2','Open Wounds','A bitten enemy is an easy target.',['Damage to Bitten','Normal shots deal more damage to enemies that were bitten in the last 3 seconds.',lin(1.02,.02),60,'x','D']],
 [195,510,[7],'head2','Second Head','A second head grows from the body. It picks its own prey.','Second head',L=>pc(.3+.1*L)+' damage'],
 [58,606,[8],'wrap','Stranglehold','The snake wraps itself around the largest prey and does not let go.','Damage to bosses',L=>'+'+20*L+'%'],
 [332,606,[9],'swal','Swallow Whole','Weakened enemies are swallowed in one bite. Not bosses or heavy enemies.','Below',L=>(8+4*L)+'% health'],
 [195,632,[10],'brood','Hatchlings','Well fed, it lays an egg. Young snakes hatch and hunt along for 9 seconds.','Young snakes',L=>'up to '+(2+L)],
 [195,752,[11,12,13],'dig','Burrow','The snake dives into the ground and breaks out under the largest group.','Breakout',L=>x1(1.2+.45*L)+' damage, every '+s1(14-L)],
 [58,850,[14],'breath','Breath','Every head breathes a beam of light through the row.','Every beam',L=>x1(.5+.2*L)+' damage'],
 [332,850,[14],'hide','Thick Hide','The tower wears the old skin. After a number of meals it blocks one hit, up to 3.','One block every',L=>(30-3*L)+' meals, tower health +'+6*L+'%'],
 [58,972,[15],'a3','Snapping Shots','The heads learn from the guns.',['Snapping Shots','Chance for jaws to snap shut where a normal shot lands.',lin(.03,.005),45,'p','B']],
 [332,972,[16],'digest','Digestion','What the snake eats feeds the tower.','Repair for each link',L=>(.004*L).toFixed(3)+'% / s'],
 [195,998,[15,16],'ouro','Ouroboros','The snake bites its own tail. For 4 seconds it circles the tower like a grinding wall.','Circle every',L=>s1(20-1.4*L)],
 [195,1118,[19,17,18],'head3','Third Head','One more. Now it never has to choose.','Third head',L=>pc(.3+.1*L)+' damage'],
 [58,1216,[20],'frenzy','Frenzy','Heads that bite the same prey drive each other on.','For each other head',L=>'+'+8*L+'% damage'],
 [332,1216,[20],'gorge','Gorge','The jaws keep growing. Every head reaches farther and bites harder.','Size and damage',L=>'+'+5*L+'%'],
 [195,1242,[20],'molt','Rebirth','After 40 meals at nearly full length all links shoot loose like blades. Then the snake grows back.','Each link',L=>x1(.5+.2*L)+' damage'],
 [195,1362,[21,22,23],'many','Many Heads','For every enemy it eats, a new head can grow. It hunts along for 7 seconds, up to 4.','Chance',L=>4*L+'%']]};

/* een magneet: links de draden en vaste polen, rechts wat afstoot en de baas; in het midden komt alles samen */
WT.magnet={shape:'oct',edge:'pole',size:[390,1460],core:[195,40],n:[
 [195,152,[0],'scrap','Shock Wave','Every collision throws out a ring. It hits what stands around and gives some of them a pole.','Ring',L=>pc(.14+.05*L)+' damage, charges '+Math.ceil(L/2)],
 [66,240,[1],'shrap','Jumping Threads','Threads jump on to more enemies, until a whole group hangs together.','Threads per enemy',L=>(1+Math.ceil(L/2))+', +'+m1(2*L)],
 [324,240,[1],'lines','Cutting Threads','The threads are sharp. Whatever walks through one is cut.','Each cut',L=>pc(.09+.05*L)+' damage'],
 [195,266,[1],'a1','Charged Rounds','The coils charge the shots of the tower too.',['Charged Rounds','Chance for a normal shot to give its target a pole.',lin(.02,.004),45,'p','B']],
 [58,362,[2],'recall','Heavy Threads','The threads drag at everything that crosses them.','Slowed for',L=>s1(.3+.12*L)],
 [332,362,[3],'lock','Polarity Lock','Enemies that survive a collision keep their pole for 3 seconds: slower and weaker.','Extra damage',L=>'+'+5*L+'%'],
 [195,388,[2,3],'triple','Like Repels','Equal poles push each other away, into the others and back from the tower.','Push',L=>m1(2+.8*L)+', '+pc(.1+.05*L)+' damage'],
 [58,484,[5],'post','Anchor Poles','Large fixed poles stand on the field. They tie every enemy nearby to them with a thread.','Poles',L=>''+(1+(L>=3)+(L>=5))],
 [332,484,[6],'a2','Magnetic Aim','A magnetic target pulls the shots in.',['Damage to Magnetic','Normal shots deal more damage to magnetic enemies.',lin(1.02,.02),60,'x','D']],
 [195,510,[7],'mass','Boss Pole','A boss gets a pole of its own and pulls the small ones into itself.','Damage to bosses',L=>x1(1.4+.3*L)],
 [58,606,[8],'orbit','Spinning Poles','Enemies on a fixed pole are swung around it and cut whoever they touch.','Contact',L=>pc(.12+.08*L)+' damage'],
 [332,606,[9],'repel','Repulsion','The core turns its pole around. Enemies that come close are thrown back.','Thrown back',L=>m1(4+1.6*L)+' every '+s1(10-.9*L)],
 [195,632,[10],'domino','Domino','An enemy that dies in a collision passes its pole on to the next one.','Next hit',L=>pc(.4+.1*L)+' damage'],
 [195,752,[11,12,13],'crunch','Big Crunch','The whole field gets a pole at once. Threads everywhere, and it all collides.','Big Crunch every',L=>s1(19-1.6*L)],
 [58,850,[14],'wreck','Bolas','A collision can throw off a spinning pair that rolls around the tower through everything.','Bolas',L=>x1(.7+.25*L)+' damage, every '+s1(11-L)],
 [332,850,[14],'skin','Field Shield','The field gathers around the tower. After a number of collisions it blocks one hit, up to 3.','One block every',L=>(32-3*L)+' collisions, tower health +'+6*L+'%'],
 [58,972,[15],'a3','Snap Shot','The guns can snap a thread tight.',['Snap Shot','Chance for a normal shot on a magnetic enemy to make it collide at once.',lin(.04,.006),45,'p','B']],
 [332,972,[16],'flip','Pole Flip','After the collision the poles flip. The pair flies apart and slams together again.','Second hit',L=>pc(.25+.1*L)+' damage'],
 [195,998,[15,16],'belt','Polar Ring','A ring of poles turns around the tower. Whoever crosses it is slowed and gets a pole.','Ring',L=>pc(.06+.03*L)+' damage'],
 [195,1118,[19,17,18],'star','Collapse','A whole group is pulled into one ball, and then it bursts. The more enemies, the harder.','Collapse',L=>x1(3+1.2*L)+' damage, every '+s1(30-2.4*L)],
 [58,1216,[20],'debris','Supernova','The burst is far larger and leaves every survivor with a pole.','Collapse',L=>'+'+6*L+'% damage, +'+(25+5*L)+'% size'],
 [332,1216,[20],'stick','Compression','Enemies are pressed together so hard that they stay stuck.','Stuck for',L=>(.2+.14*L).toFixed(1)+' s'],
 [195,1242,[20],'twins','Twin Collapse','Every collapse has an opposite one on the other side of the tower.','Second ball',L=>pc(.4+.12*L)+' damage'],
 [195,1362,[21,22,23],'omni','Magnetic Field','The whole field is one magnet. New enemies arrive with a pole, and each one makes collisions harder, up to 25.','For each enemy',L=>'+'+(1.2*L).toFixed(1)+'% damage']]};

/* een roedel: één soort drone, een driehoek met een kanon en een plasmaschild, die in squads jaagt. De fabriek bouwt de roedel en maakt hem beter.
   big = de vijf grote momenten, die krijgen een eigen, grotere knoop */
WT.drone={shape:'arrow',edge:'line',big:[1,7,13,19,24],size:[390,1580],core:[195,40],n:[
 [195,160,[0],'factory','Drone Factory','A factory unfolds outside the tower. During a battle it builds one drone after another.','Extra drones',L=>'+'+L+', one every '+(4.4-.4*L).toFixed(1)+' s'],
 [90,256,[1],'pack','Wolf Pack','The drones fly in squads behind a leader. Each squad gets its own target.','For each drone on a target',L=>'+'+(2+1.5*L)+'% damage'],
 [300,256,[1],'pounce','Pounce','A drone leaps at every new target. The first hit bites the hardest.','First hit',L=>x1(1.5+.3*L)+' damage'],
 [66,366,[2],'alpha','Alpha','The leader grows. Against a boss it calls half of the squads to its side.','Alpha',L=>x1(1.3+.3*L)+' damage'],
 [324,366,[3],'guard','Defenders','The factory builds more defenders. They click together into one wall that stops shots and holds enemies back. An empty one flies home for repairs.','Defenders',L=>(2+L)+', repaired in '+s1(6-.6*L)],
 [195,372,[2,3],'a1','Marked Prey','The tower points, the drones follow.',['Marked Prey','Drones deal more damage to enemies that a normal shot hit in the last 2 seconds.',lin(1.02,.02),50,'x','D']],
 [195,502,[4,5],'line','Assembly Line','Kills deliver parts. With enough parts the factory upgrades every drone to the next Mark, up to Mark 10 in each battle.','Each Mark',L=>'+'+(1.5+.5*L).toFixed(1)+'% damage'],
 [78,592,[7],'heavy','Bombers','A new kind of drone. One in four attackers is a bomber, and every shot it fires explodes.','Explosion',L=>x1(.8+.2*L)+' damage'],
 [312,592,[7],'duo','Twin Cannons','Fighters get a second barrel. Every shot also hits an enemy next to the target.','Second barrel',L=>pc(.3+.1*L)+' damage'],
 [66,702,[8],'frag','Cluster Shells','Shells break open. Each explosion throws 3 smaller ones around it.','Small explosions',L=>pc(.1+.06*L)+' damage'],
 [324,702,[9],'over','Overcharge','The cannons heat up. Every shot at the same target hits harder than the last, up to 6 shots.','Each shot',L=>'+'+3*L+'% damage'],
 [195,706,[8,9],'a2','Covering Fire','Drones listen to the guns.',['Covering Fire','Chance for the nearest drone to fire along with a normal shot.',lin(.02,.005),45,'p','B']],
 [195,836,[10,11],'swarm','Second Line','A second line starts to run. The factory builds faster and keeps more drones in the air.','Attackers',L=>'+'+8*L+'%, defenders +'+Math.ceil(L/2)],
 [78,926,[13],'howl','Howl','A squad that brings down its target howls. The whole pack speeds up for 2 seconds.','Fire rate',L=>'+'+6*L+'%'],
 [312,926,[13],'litter','Pups','The pack grows while it hunts. A kill can release a pup, a small drone that hunts along.','Chance',L=>5+5*L+'%, '+x1(.25)+' damage'],
 [66,1036,[14],'pups','Shield Bash','The wall strikes back. Three or more linked defenders ram forward and throw enemies away. More defenders hit harder.','Bash',L=>x1(1+.35*L)+' damage'],
 [324,1036,[15],'ace','Last Bite','Pups stay out longer and end their hunt with a blast.','Pups',L=>s1(5+.6*L)+', blast '+x1(.3+.12*L)],
 [195,1040,[14,15],'a3','Production Rhythm','The faster the line runs, the faster the guns fire.',['Production Rhythm','Attack speed for every drone in the air.',lin(.004,.0006),40,'p2','B']],
 [195,1170,[16,17],'battery','Rocket Battery','The roof of the factory opens. It fires a rocket at the target of every squad.','Rockets every',L=>s1(9-.8*L)],
 [78,1260,[19],'fort','The Hunt','The factory sounds the alarm. The whole pack works twice as fast for 3 seconds.','Hunt every',L=>s1(18-1.4*L)],
 [312,1260,[19],'elite','White Wolves','The best drones leave the line in white. They hit twice as hard.','White drones',L=>''+L],
 [66,1370,[20],'pincer','Closed Ring','During the alarm the wall opens into a ring around the whole tower, and targets of the pack are held in place.','Held for',L=>s1(.4+.3*L)],
 [324,1370,[21],'master','Master Builder','The line never stops improving. There are more Marks to reach.','Highest Mark',L=>''+(10+2*L)],
 [195,1450,[22,23],'fenrir','Fenrir','The pack locks together into one giant wolf. It charges through the crowd and its jaws snap shut on everything in the way.','Bite',L=>x1(3+L)+' damage per bite']]};
/* ---------- GROEI ---------- wat eerst tegels waren (aantal, grootte, bereik) zijn stappen in de tree, en elke tree eindigt in oneindig.
   g1 en g2: aantal en grootte. g3: het begin van de chaos. inf: geen hoogste niveau.
   [na knoop (0 = helemaal vooraan), naam, uitleg, wat, waarde]. De knopen krijgen nummer 25 tot 28, zodat gekochte stappen blijven staan. */
const GR={
 constel:[[1,'More Stars','Another star appears. There are more small figures at once, and every large one gets longer.','Stars',L=>''+(6+L)],[14,'Longer Lines','The lines grow. Small figures close around larger groups.','Small figure',L=>m1(11+.8*L)],[20,'Loose Stars','The sky has too many stars to hold. They fall all over the field.','Stars',L=>(.27*L).toFixed(1)+' / s'],['Endless Night','There is always one more star.']],
 mortar:[[0,'More Barrels','Another barrel on the tower. Every salvo fires more shells.','Shells per salvo',L=>''+(6+L)],[9,'Heavy Shells','The barrels get wider. Every blast is larger and patterns reach wider.','Blast size',L=>m1(1.35*(8+1.2*L))],[21,'Free Fire','The gunners stop waiting for orders. Between salvos single shells fall all over the field.','Shells',L=>(.27*L).toFixed(1)+' / s'],['Endless Barrage','The sky never clears again.']],
 tesla:[[1,'Longer Chain','The lightning finds more enemies before it dies out.','Jumps',L=>''+(3+L)],[13,'Long Arcs','The air is charged. Lightning and net lines cross wider gaps.','Jump range',L=>m1(32+4*L)],[21,'Loose Current','The coil can no longer hold it all. Small bolts strike all over the field.','Bolts',L=>(.27*L).toFixed(1)+' / s'],['Endless Storm','The storm feeds itself.']],
 inferno:[[1,'Wider Flame','The mouth opens. The cloud of fire gets wider.','Flame width',L=>(50+12*L)+'°'],[12,'Longer Flame','More pressure behind the fire. It reaches farther.','Reach',L=>pc(.8+.08*L)+' of your range'],[20,'Fireballs','The core boils over. Fireballs burst from the ground.','Fireballs',L=>(.27*L).toFixed(1)+' / s'],['Endless Fire','There is nothing left that does not burn.']],
 prism:[[1,'More Beams','The crystal gets another face. The laser holds more targets at once.','Beams',L=>(1+(L>=1)+(L>=3)+(L>=5))+', +'+4*L+'% damage'],[12,'Clear Crystal','Nothing is lost in the glass. Beams reach full heat sooner.','Full heat after',L=>s1(4-.5*L)],[17,'Light Show','Too much light for one crystal. Loose beams flash through the field.','Beams',L=>(.27*L).toFixed(1)+' / s'],['Endless Light','No shadow is left on the field.']],
 cryo:[[1,'Wider Beam','More cold in the beam. The beam, the trail and the surge cover more ground.','Surge size',L=>m1(12+2*L)],[13,'Deep Freeze','The ice gets thicker. Enemies stay frozen for longer.','Frozen for',L=>s1(1.8+.3*L)],[16,'Ice Rain','The Ice Age leaves its mark. Chunks of ice keep falling.','Ice',L=>(.27*L).toFixed(1)+' / s'],['Endless Frost','The cold has no bottom.']],
 venom:[[1,'Heavy Drops','Thicker venom. Every splash and every puddle is larger.','Splash size',L=>m1(6+.8*L)],[13,'More Drops','The core throws more than one drop at a time.','Extra drops',L=>'+'+(.5*L)],[18,'Spitter','The swamp has pressure left. Drops fly in every direction.','Drops',L=>(.27*L).toFixed(1)+' / s'],['Endless Plague','Every drop finds another host.']],
 drone:[[1,'Larger Hangars','More room in the factory. It keeps more drones in the air.','Drones',L=>'+'+L],[7,'Turbines','The line builds better engines. Drones reach their target sooner.','Speed',L=>(70+14*L)+' m/s'],[19,'Overproduction','The factory no longer stops. Pups keep leaving the line.','Pups',L=>(.27*L).toFixed(1)+' / s'],['Endless Swarm','The factory builds until the sky is full.']],
 magnet:[[1,'Stronger Pulse','More current through the core. Every pulse charges more pairs.','Pairs',L=>''+(2+L)],[14,'Wider Field','The field grows. Threads reach farther and collisions hit a larger area.','Collision size',L=>m1(8+L)],[20,'Loose Poles','The field no longer needs a pulse. Poles appear all over the place.','Pairs',L=>(.27*L).toFixed(1)+' / s'],['Endless Attraction','Threads and collapses keep growing.']],
 hydra:[[1,'Longer Body','There is room for more. The snake can grow longer during a battle.','Links',L=>'up to '+(8+3*L)],[14,'Fast Links','The links run smoother. The snake crawls faster and reaches farther.','Speed',L=>(36+4*L)+' m/s'],[20,'Snake Pit','The ground is full of them. Jaws snap shut all over the field.','Bites',L=>(.27*L).toFixed(1)+' / s'],['Endless Hunger','It has never been full.']],
 ironwood:[[1,'More Roots','Another root breaks through the ground.','Roots',L=>''+(4+L)],[14,'Full Crown','The crown gets denser. Every volley has more splinters, and they hit harder.','Splinters',L=>(6+L)+', +'+20*L+'% damage'],[20,'Undergrowth','Roots are everywhere under the field. They break through on their own.','Roots',L=>(.27*L).toFixed(1)+' / s'],['Endless Growth','It has not reached the sky yet.']]};
for(const id in GR){const T=WT[id],N=T.n,up=T.core[1]>700,cell=T.shape==='cell',G1=GR[id],H=cell?128:122,gp=cell?128:114,d=[0];
  T.dep=N.map((q,i)=>d[i+1]=1+Math.max(...q[2].map(f=>d[f]||0)));
  const put=(m,a,k)=>{const M=m?N[m-1]:[T.core[0],T.core[1]],y0=M[1],x=M[0],no=25+k;
    if(up){for(const q of N)if(q[1]>=y0)q[1]+=H;if(T.core[1]>=y0)T.core=[T.core[0],T.core[1]+H];}else for(const q of N)if(q[1]>y0)q[1]+=H;T.size=[T.size[0],T.size[1]+H];
    for(const q of N)q[2]=q[2].map(f=>f===m?no:f);N[no-1]=[x,up?y0+H-gp:y0+gp,[m],'g'+(k+1),a[1],a[2],a[3],a[4]];T.dep[no-1]=k*3+1;};
  for(let k=0;k<3;k++)put(G1[k][0],G1[k],k);
  const Z=N[23],g=cell?128:130;if(up){for(const q of N)q[1]+=g;T.core=[T.core[0],T.core[1]+g];}T.size=[T.size[0],T.size[1]+g];
  N[27]=[195,up?Z[1]-g:Z[1]+g,[24],'inf',G1[3][0],G1[3][1]+' Every level adds more. No maximum.','Damage',L=>'+'+3*L+'%, '+(.18*L).toFixed(1)+' more / s'];T.dep[27]=12;T.big=[...(T.big||[]),28];}
if(typeof module!=='undefined'&&module.exports)module.exports=WT;
})(typeof window!=='undefined'?window:globalThis);
