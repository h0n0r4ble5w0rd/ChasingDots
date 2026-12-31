// Patch notes, newest first. The newest v here must match version.json: tests/load.cjs checks it.
// ver is the number players see: a major update raises the middle number, a small one adds a third. The overhaul is 2.0
const PATCHES=[
 {ver:'2.0',major:1,v:'2027-01-01.1',date:'January 1, 2027',title:'The overhaul',notes:[
  ['A new start',['Careers from before 2.0 retire as Legends, kept for good on a Legacy page and in a Hall of Fame','Your next shooter wears a Legacy badge and gets a head start after the junior years: the more time, Overall and game completion you put in, the bigger it is','Choose where to start: indoor, outdoor, field or action shooting','The walkthrough now comes before the junior years']],
  ['Scoring',['Cards get finer as your career does: whole rings, then tenths, then hundredths, and thousandths after 5 world titles','A dead-center shot counts 11','Level whole-ring cards are split on inner tens, written like 97-5; finer cards go on countback','Multiplayer is scored to a thousandth for everyone']],
  ['Learning the game',['A practice on the range before your first drill: each step waits until you’ve done it','The club house tour is taken by pressing the real buttons','The first match in each discipline walks you through it first, and you can skip it','Try a discipline first, with nothing at stake','How to play brings the practice and the tour back any time, and all of it can be skipped']],
  ['The club house',['Six tabs: Gear, Shooter, People, Team, World and Multiplayer, with Records on the top bar','Pages, dials and gear stay out of sight until you’ve earned them, with one line on what comes next','When something opens, a short guided walk shows you where it is and how to use it. You can skip it']],
  ['Disciplines',['Twelve disciplines in four paths of three, the later ones opened by your stats','Summer biathlon, hunter field target, long range, rapid fire and 50 meter prone are new or reworked','Each one introduces itself the first time']],
  ['Eight proficiencies',['Four core ones, Breathing, Control, Stress management and Efficiency, and four for positions: Prone, Kneeling, Standing and Movement','Prone, Kneeling and Standing steady you in matches shot that way. Movement takes over from Skiing and helps the running target','Intel and Charm are now skills, making seven']],
  ['Training',['Core drills raise a core proficiency, the position beside it and a skill. Position drills lead with the position','Every number slips a little at the end of each season, and matches alone only take you so far','You can fall ill or get hurt, more often after weeks without practice','Back to basics wins back lost confidence, and low confidence hurts less']],
  ['Matches',['Matches grow with your career, from a few shots to long series with sighters','Three positions are shot kneeling, prone and standing, and standing is the hardest','Keep a steady tempo to see the target closer and settle your shot','Getting good takes a little more skill','Biathlon and summer biathlon fields are much faster and shoot quicker','Field strength is evened out between disciplines','On a phone, put the fire buttons in the corner that suits you']],
  ['Career and teams',['A new career map','Every field has an Overall rating, and biathlon opponents ski and shoot to match theirs','Each level up in a region pays 15% more, costs 25% more to travel to and has a field rated 5% higher','An inbox for offers, results and news','Player clubs open at Overall 150. Founding one takes Overall 200 and $50,000','Milestones for your gear, shelf by shelf','Club upgrades anyone on the team can buy for everyone, now up to level 6, with four new ones','Chemistry slips when you skip team sessions; club duty and team nights hold it up and earn club points','Change clubs part way and you carry on only if the new one is still in the championship; a player club can’t take you into it','Pick who shoots in your lineup','Teammates each top out at their own level','Team founders can scout players from their profiles','Team scores compare each shooter with others at their stage']],
  ['On the line',['The shooters beside you are people in your match, seen from behind in their own lanes, and each fires as their own score lands','Before a match you see who you’re drawn between, and before a final all eight finalists','Indoor meets are held in different rooms, with the town on a banner','Many more shooters, clubs, meets and sponsors to meet']],
  ['Multiplayer',['Four queues: kit or professional, one against one or a group','A kit match draws its kit at random when the lobby fills, the same for everyone in it','One series of 10, with two days to shoot it once the lobby fills','A rating, with part of anything over 1,000 taken back each month','A monthly knock-out for World Champion and a team series','Catch-up brackets, up to two a week, for anyone who misses the first round; only the first bracket crowns the champion']],
  ['Look',['More depth across the menus and screens','On a phone the target gets the room: shorter messages, and the grouping card steps aside','The inbox is grouped by season']],
  ['Fixes',['Summer biathlon times reach the leaderboard','Junior stand-ins no longer outshoot your teammates','Drills you can’t gain from are no longer suggested','Inbox dates stop at the end of the season']]]},
 {ver:'1.10.5',v:'2026-12-30.3',date:'December 30, 2026',title:'More effort, more reward',notes:[
  ['For Legends',['Game completion now counts towards your next shooter’s head start, along with time played and Overall']]]},
 {ver:'1.10.4',v:'2026-12-30.2',date:'December 30, 2026',title:'A bigger head start',notes:[
  ['For Legends',['The head start your next shooter gets now grows with the hours you’ve played and your Overall, from +2 and $200 up to +5 and $1,200','It’s paid when the new shooter finishes the junior years']]]},
 {ver:'1.10.3',v:'2026-12-30.1',date:'December 30, 2026',title:'Fairer confidence, and our socials',notes:[
  ['Confidence',['A low finish no longer costs confidence if you shot your usual or better, so climbing to stronger fields no longer drags your shooting down']],
  ['Follow us',['New buttons on the main menu open Chasing Dots on Instagram, YouTube and TikTok']]]},
 {ver:'1.10.2',v:'2026-12-29.7',date:'December 29, 2026',title:'Money stays put, and a Discord',notes:[
  ['Money',['A bank balance above $1,000,000 is no longer cut back to $1,000,000 when the game is opened again']],
  ['Discord',['A button on the main menu takes you to the Chasing Dots Discord server']]]},
 {ver:'1.10.1',v:'2026-12-29.6',date:'December 29, 2026',title:'2.0 is coming',notes:[
  ['January 1',['A banner on the main menu counts down to version 2.0, at midnight Pacific time going into January 1','Careers started before then retire as Legends and are kept on a Legacy page','The shooter who follows one starts a little ahead']]]},
 {ver:'1.10',major:1,v:'2026-12-29.5',date:'December 29, 2026',title:'Burnt orange',notes:[
  ['New look',['Glossy burnt orange with navy and gold replaces the white pages','Lacquered buttons and panels, sunk meters and lit cards','Shop pictures sit on light cards so the kit is easier to see']],
  ['Graphics',['A burnt orange sight housing with clearer breathing and pull arcs','Ranges have floor shine, pools of light and shaded ceilings','A warmer sky outdoors and dusk light behind the menus','Medal colors burst over a podium finish']],
  ['Fixes',['The World menu no longer breaks during a year off','The Menu button stays on the top row on phones','Sight advice outdoors gives whole clicks','Championship steps, match standings, tabs and tips fit small screens']]]},
 {ver:'1.9',major:1,v:'2026-12-29.4',date:'December 29, 2026',title:'Real squads and a longer road to the cup',notes:[
  ['Your team',['Each discipline fields its own number of shooters, from 3 to 5 with you','Teammates can fall ill or get injured, and juniors stand in','Four new club upgrades that need other upgrades, chemistry or titles first: physio, youth academy, armorer’s bench and match analyst']],
  ['Championship',['A local series of one-day rounds replaces the postal qualifier','A new Continental Club Cup after nationals','Team prizes now come from leagues and open matches as well']],
  ['Leaderboard',['Players are shown as they look, in the kit they own']],
  ['Scenery',['Weather changes from match to match','Spectators, tents, balloons and more turn up at the range, and halls are dressed differently']],
  ['New players',['A line on screen talks you through your first shots','A suggested activity each junior week, and a Pick for me button for your home','A new How to play topic about teams']],
  ['Version numbers',['Updates are now numbered. The coming overhaul will be 2.0']]]},
 {ver:'1.8',major:1,v:'2026-12-29.3',date:'December 29, 2026',title:'Six stages, a world of your own and live standings',notes:[
  ['Six stages',['County shooter and continental circuit join the ladder, so each step brings less at once','Your story and trait can open teams, rivals, sponsors or meets abroad early','Press the stage bar under the calendar to see your whole path','Careers under way keep their place, and squads keep their meets abroad']],
  ['Your world',['Each career gets its own opponents, clubs, rivals and seasons','New careers get more kinds of club names','Seasons can be quiet, steady or busy','13 new optional dates and 12 new surprises']],
  ['Live standings',['Everyone shoots at their own pace and the board moves as they do','In a final you wait for the others before anyone goes out']],
  ['Charm moments',['Many more of them, some about your teammates and rivals','A match can bring none, or up to six']],
  ['Heart rate',['Up to the club stage the beat follows your heart meter: gentle when calm, hard when racing','Staying calm in a match trains stress management','From the national squad it works as before']],
  ['Friendlier',['A suggestion on the main screen for what to do next','Updated tour and How to play, and a short note for returning players']],
  ['Legend',['Careers begun before the coming overhaul are marked Legend']]]},
 {ver:'1.7.1',v:'2026-12-29.2',date:'December 29, 2026',title:'Accounts for everyone',notes:[
  ['Accounts',['A new shooter starts with an account','If your career is from before accounts, you can still press Not now and carry on','Signing in on a new device brings your career with it','After signing out, sign in again to keep playing']],
  ['Leaderboard',['Every player with an account is on it','Joining as a visitor and leaving the board have been removed']]]},
 {ver:'1.7',major:1,v:'2026-12-29.1',date:'December 29, 2026',title:'Junior years, confidence and a new start',notes:[
  ['A new start',['The main menu now opens with Start Chasing, which leads to making an account and then into your career','If you already have a career, you’re asked to make an account too. Your save stays on this device either way','Cold bore is now called Test it out']],
  ['Your story and trait',['Five stories for how you got into shooting','Pick one of six traits: one proficiency counts for more and trains faster, another trains slower','Existing careers get a story that fits their stage, and pick a trait']],
  ['Junior years',['New careers have two junior seasons at 16 and 17, each 14 weeks long','A weekly allowance of 10 to 50 credits, a small kit shop and four meets a season','Coaches, teams, sponsors and travel open at 18']],
  ['Confidence and form',['Better results than usual build confidence, worse ones wear it down','A hidden shooting form can make a shot feel locked in or get away from you. It comes from confidence, freshness, Focus and Balance']],
  ['Gentler heartbeat',['The beat covers less of each cycle and bumps the sight less than half as hard at the start','A calmer pulse, and a squeeze that’s easier to time']],
  ['Leaderboard',['A Juniors list, and new ways to rank: match wins and titles held','See where you stand, and read how the board works','Profiles show trait and junior record','Numbers the game can’t produce are turned away']]]},
 {ver:'1.6.1',v:'2026-12-28.8',date:'December 28, 2026',title:'Limits by session, not by season',notes:[
  ['Training',['The season limit on stats is gone: train as much as your days and freshness allow','One session can now add at most 1.5 to any one number for each day it takes, and half as much again on a year off','Big gains shrink as they near that limit','At the limit, playing a drill well still beats routine practice']],
  ['Knowledge',['Range homework and clubhouse evenings teach less the more Intel or Charm you already have']]]},
 {ver:'1.6',v:'2026-12-28.7',date:'December 28, 2026',title:'A clearer main screen',notes:[
  ['Main screen',['Your stats are up front, with a new wheel for your skills beside your proficiencies','Planning your days sits near the top, with rest buttons and your freshness right there','Training choices look like buttons and say what they do','On a phone, switch between Plan my days and My stats','Your room and range bay moved under Gear']],
  ['Look or do',['Everything you only read is under Records','Shooter, then Techniques is where you swap techniques. What your skills are doing is under Records, then Stats']],
  ['Learning the game',['A longer tour for new careers that covers rest and drills','A short refresher when you come back after a week or more','How to play is split into topics you can pick from']]]},
 {ver:'1.5',v:'2026-12-28.6',date:'December 28, 2026',title:'Steadier progress, new disciplines',notes:[
  ['New to shoot',['10 m running target: the target slides past while you hold and squeeze','Field target: a new distance on every shot, read off the range card']],
  ['Progress',['Season tour points now count toward promotion, not only one qualifier','Each season you miss out, more places qualify and the field eases a little','Your stats’ ceiling rises with every season you play']],
  ['Seasons',['Plan the break between seasons in two halves, with a new holiday that stamps your passport','Ten days ahead on the front page, and a full season calendar where you can skip optional dates']],
  ['Matches',['A personal target for every match, worth a little money','Three tens in a row settles you and gives back a Focus','Running target and field target have their own leaderboard tabs','The rest of the line now breathes and shoots alongside you']],
  ['Tidier',['A shorter Stats page without the formulas','Patch notes, from the corner of the start screen']]]},
 {ver:'1.4.1',v:'2026-12-28.5',date:'December 28, 2026',title:'Cloud accounts on the leaderboard',notes:[['Changes',['Signed-in careers join the leaderboard by themselves','Save codes are gone: cloud saves replace them']]]},
 {ver:'1.4',major:1,v:'2026-12-28.4',date:'December 28, 2026',title:'Cloud saves',notes:[['Changes',['Make an account to keep your career online and play it on another device','Earlier versions of your save are kept']]]},
 {ver:'1.3.2',v:'2026-12-28.3',date:'December 28, 2026',title:'Missing careers fixed',notes:[['Fixes',['Careers from before the last update load again','Replaced or unreadable saves are kept on your device']]]},
 {ver:'1.3.1',v:'2026-12-28.2',date:'December 28, 2026',title:'New artwork',notes:[['Changes',['Redrawn gear, rifles and shooter','A new start screen with How to play']]]},
 {ver:'1.3',v:'2026-12-28.1',date:'December 28, 2026',title:'Tutorial and a living sport',notes:[['Changes',['A tutorial for new careers, which you can skip','The field gets better each season, and some features open later','Play time on the leaderboard','Fixed inverted touch controls']]]},
 {ver:'1.2',v:'2026-12-27.2',date:'December 27, 2026',title:'Leaderboard and extreme versions',notes:[['Changes',['A leaderboard for each discipline, with player profiles','Extreme versions of every discipline','Milestone gear and optional season dates']]]},
 {ver:'1.1',major:1,date:'December 27, 2026',title:'Longer seasons and player clubs',notes:[['Changes',['Seasons run over 100 days, and you choose how to spend the break','Sponsor offers, player profiles, player clubs and generated clubs in every region']]]},
 {ver:'1.0',major:1,date:'December 27, 2026',title:'Chasing Dots goes online',notes:[['Changes',['The career, from the back yard to the world final, on its own site','An online leaderboard']]]}];
const PATCH=PATCHES[0].v,SEENPATCH='chasingdots.patch';
const patchSeen=()=>{try{return localStorage.getItem(SEENPATCH)===PATCH}catch(e){return true}};
const patchHTML=p=>p.notes.map(([h,L])=>`<h3>${h}</h3><ul class="fxlist">${L.map(x=>`<li>${x}</li>`).join('')}</ul>`).join('');
function notesDlg(){
 try{localStorage.setItem(SEENPATCH,PATCH)}catch(e){}
 const [now_,...old]=PATCHES;
 openDlg(`<h2 id="dt">${now_.title}</h2><p class="said">Version ${now_.ver}, ${now_.date}${now_.major?' <span class="major">Major update</span>':''}</p>${patchHTML(now_)}<h3>Earlier patches</h3>${old.map(p=>`<details${p.major?' class="release-major"':''}><summary><b>${p.title}</b><span>Version ${p.ver}${p.major?', major update':''}</span></summary>${patchHTML(p)}</details>`).join('')}${acts([['no','Back']])}`,'no');
 $('no').dataset.esc=1;on('no',title)}
function patchLabel(){const b=$('tver');b.textContent=`Version ${PATCHES[0].ver}, patch notes`;b.classList.toggle('new',!patchSeen())}
