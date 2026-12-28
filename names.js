// Who you shoot against: names and clubs from each home region, drawn fresh for every career

/* per region: first names, family names, towns that lend their names to clubs */
const POOL={
pacific:['Avery Kayla Maya Harper Sierra Brooke Elena Jade Paige Noelle Tyler Mason Logan Ethan Diego Kenji Marcus Cole Adrian Wyatt Priya Lauren','Nakamura Delgado Whitaker Sorensen Tran Alvarez Bennett Okafor Lindqvist Navarro Kim Hollis McAllister Reyes Fujimoto Castellanos Pruitt Vance Ostrowski Harlan Mendoza Chow','Tacoma Salem Chico Kelowna Ensenada Bend Fresno Nanaimo'],
rockies:['Cheyenne Aubrey Shelby Morgan Abby Kendall Lucia Tatum Reagan Hallie Wyatt Colton Garrett Cody Luis Bridger Tanner Brady Javier Hunter Emmett Sage','Carmichael Ostler Ybarra Stroud Lunde Becker Villarreal Hensley Pratt Quintana Dahlberg McCoy Ruiz Sutton Haines Kowalski Treviño Bascom Friesen Alder Montoya Riggs','Laramie Lubbock Lethbridge Pueblo Provo Chihuahua Bozeman Amarillo'],
lakes:['Megan Claire Emily Geneviève Nora Allison Hannah Sophie Katelyn Simone Connor Owen Luc Nathan Ryan Mathieu Caleb Jack Dominic Elliot Anika Julian','Kowalczyk Tremblay Sullivan Novak Gagnon Schroeder Fitzgerald Bouchard Peterson Zielinski Abernathy Roy Haugland Marchetti Vandenberg Lavoie Brennan Schultz Ostrander Côté Whitcomb Dufresne','Duluth Kingston Erie Sherbrooke Akron Guelph Saginaw Utica'],
appalachia:['Savannah Mackenzie Ashlyn Caroline Riley Bailey Ximena Delaney Kinsley Mary Levi Tucker Beau Clayton Mateo Walker Jesse Amos Grady Lane','Holloway Tillman Caudill Ramsey Boyd Ledford Ashby Whitfield Combs Hargrove Salazar McBride Stallings Pettit Lusk Yarbrough Dupree Easley Sparks Garza Townsend Mobley','Boone Murray Ozark Paducah Tupelo Roanoke Sevier Xalapa'],
caribbean:['Yaritza Camila Daniela Anaís Leidy Marisol Keyla Yuneisy Indira Paola Yoel Edwin Reinier Kelvin Ángel Osmani Rubén Dayron Héctor Josué Alexia Maikel','Pérez Santana Encarnación Figueroa Batista Alfonso Montero Quiñones Rosario Cabrera Morales Castillo Espinosa Mercado Guerrero Tejada Valdés Peralta Solano Ventura Lugo Carrasco','Matanzas Ponce Santiago Antigua Holguín Bayamón Santo Domingo Camagüey'],
andes:['Valentina Isabela Ximena Nicole Marlene Daniela Luz Fiorella Antonella Rocío Santiago Andrés Jhon Cristian Renzo Álvaro Wilmer Sebastián Freddy Iván Gabriela Kevin','Quispe Mamani Restrepo Cárdenas Huamán Zambrano Ospina Villca Chávez Paredes Arboleda Condori Salcedo Valencia Ticona Gaviria Loor Vargas Rojas Cevallos Echeverri Ponce','Cusco Tunja Cuenca Oruro Pasto Arequipa Manizales Sucre'],
brazil:['Larissa Camila Beatriz Geovana Ana Luiza Rafaela Thaís Bruna Letícia Júlia Thiago Felipe Gabriel Lucas Matheus Cassiano Vinícius Henrique Caio Raí Isadora','Silva Oliveira Nascimento Cavalcanti Ferreira Barbosa Araújo Moraes Teixeira Carvalho Pires Sampaio Rocha Fontes Mendes Bezerra Lima Tavares Vasconcelos Duarte Pacheco Siqueira','Campinas Goiânia Joinville Niterói Sorocaba Londrina Pelotas Uberaba'],
pampas:['Sofía Martina Julieta Agustina Florencia Camila Milagros Pilar Catalina Delfina Mateo Tomás Joaquín Franco Lautaro Facundo Nicolás Bautista Gonzalo Ignacio Amparo Valentín','Fernández Gutiérrez Aguirre Iriarte Benítez Etcheverry Moretti Sosa Ledesma Bustos Olivera Ferrari Domínguez Acosta Zabala Peralta Rossetti Cáceres Urrutia Maidana Lombardi Quiroga','Rosario Tandil Paysandú Rancagua Mendoza Pergamino Salto Encarnación'],
fjord:['Ingrid Sunniva Freja Astrid Maren Linnea Aino Ragnhild Tuva Elin Henrik Magnus Sindre Eskil Joonas Mikkel Anders Vetle Oskar Lauri Signe Even','Haugen Lindström Nygaard Eriksen Korhonen Bakke Sandvik Thorsen Virtanen Aalto Bergqvist Solheim Vestergaard Hagen Nieminen Rønning Ekdahl Strand Myklebust Kjellberg Holm Ruud','Bergen Lillehammer Växjö Aarhus Tampere Stavanger Uppsala Molde'],
alps:['Lena Anna Chiara Leonie Océane Nina Selina Theresa Margaux Franziska Jonas Lukas Florian Mathis Simon Andrin Tobias Quentin Sebastian Luca Jana Elias','Huber Meier Gruber Lambert Zürcher Brunner Pichler Moreau Wagner Steiner Kälin Hofer Schneider Girard Bachmann Leitner Fischer Perrin Amstutz Reiter Vogel Charpentier','Innsbruck Thun Garmisch Annecy Chur Kufstein Besançon Suhl'],
danube:['Zsófia Milica Petra Katarina Zuzanna Réka Jelena Barbora Ivana Aleksandra Bence Stefan Marko Tomáš Kacper Miloš Dávid Ondřej Luka Filip Snježana Péter','Kovács Jovanović Horvat Nowak Novotná Szabó Petrović Babić Wiśniewski Dvořák Tóth Ilić Kralj Kamiński Procházka Németh Marković Perić Zielińska Fekete Stojanov Vaněk','Győr Novi Sad Osijek Plzeň Wrocław Pécs Niš Brno'],
med:['Giulia Lucía Matilde Carlotta Inés Imogen Martina Beatriz Francesca Amelia Lorenzo Pablo Tiago Alessandro Callum Niccolò Álvaro Rhys Duarte Matteo Elena Harry','Rossi García Ferreira Bianchi Whitlock Navarro Ricci Sousa Pemberton Moretti Ortega Greco Almeida Fairbrother Conti Iglesias Marino Figueiredo Ashdown Romano Vidal Penrose','Bisley Siena Coimbra Girona Lucca Aveiro Hereford Trento'],
desert:['Mariam Nour Yasmine Salma Hana Farah Rania Amira Ines Dalia Omar Youssef Karim Ahmed Mehdi Sofiane Tarek Anas Hossam Ziad Malak Ayoub','Hassan Benali Mansour Trabelsi Elsayed Cherkaoui Fawzy Bouzid Gamal Haddad Naguib Belkacem Shawky Mejri Amrani Saleh Rahmani Zaki Guesmi Lahlou Sabry Meziane','Alexandria Sfax Oran Meknes Ismailia Sousse Tanta Agadir'],
gulf:['Fatemeh Zahra Shaikha Mahlagha Noora Elaheh Hessa Armina Dana Latifa Ali Reza Fahad Hamad Amir Saeed Pouria Nasser Mehdi Khalid Sahar Yousef','Ahmadi Al-Rashidi Hosseini Al-Mansoori Karimi Al-Kuwari Rostami Al-Otaibi Mohammadi Al-Enezi Jafari Al-Thani Sadeghi Al-Harbi Rahimi Al-Sabah Akbari Al-Dosari Nazari Al-Mutairi Moradi Al-Shammari','Isfahan Al Ain Jahra Shiraz Wakrah Tabriz Dammam Kerman'],
savanna:['Amina Wanjiru Adaeze Akosua Fatou Njeri Chiamaka Efua Awa Zainab Kwame Otieno Chinedu Kofi Mamadou Baraka Emeka Yaw Ibrahima Kiprono Halima Tunde','Mwangi Okonkwo Mensah Diop Ochieng Adeyemi Owusu Ndiaye Kamau Balogun Boateng Sarr Wekesa Eze Asante Fall Kiplagat Nwosu Amoah Ba Njoroge Abubakar','Nakuru Ibadan Kumasi Thiès Eldoret Jos Tamale Kisumu'],
cape:['Annelie Thandiwe Marike Lerato Carla Nomsa Chantelle Precious Anri Boitumelo Ruan Sipho Pieter Tendai Heinrich Kagiso Willem Thabo Dewald Farai Zanele Jaco','van der Merwe Dlamini Botha Nkosi Pretorius Moyo Steyn Khumalo Kruger Mokoena du Plessis Sithole Visser Ndlovu Coetzee Chikwava Venter Molefe Joubert Mahlangu Theron Sibanda','Paarl Windhoek Gqeberha Mutare Maun Stellenbosch Polokwane Gweru'],
eastasia:['Yuting Siyu Jiyeon Haruka Minseo Xinyi Aoi Seoyeon Ruoxi Nomin Haoran Zihao Jihoon Ren Minjun Yifan Sota Dohyun Boyu Temuulen Mio Hyunwoo','Wang Li Zhang Kim Park Lee Sato Takahashi Chen Liu Choi Jung Tanaka Watanabe Yang Zhao Kang Yoon Kobayashi Huang Batbayar Ito','Qingdao Changwon Nara Hangzhou Daegu Kanazawa Suzhou Darkhan'],
india:['Ananya Ishita Diya Meghana Tasnim Sanya Kavya Nishani Ritika Mehwish Arjun Aarav Rohan Vivaan Tanvir Kartik Ishaan Dhruv Usman Kasun Aditi Sameer','Sharma Patil Singh Rahman Iyer Chaudhary Nair Perera Gupta Hossain Deshmukh Reddy Malik Rathore Fernando Banerjee Ahmed Kulkarni Tomar Silva Joshi Qureshi','Pune Jaipur Sylhet Kandy Mysuru Indore Sialkot Dehradun'],
karst:['Linh Thanyarat Jasmine Putri Ratchada Trang Dewi Nurul Kanyapat Mylene Minh Somchai Wei Jie Rizky Anh Khoa Natthapon Bagus Hafiz Joshua Ayu Duc','Nguyen Srisai Tan Wijaya Pham Boonmee Lim Pratama Tran Chaiyasit Goh Santoso Le Rattanakorn Ong Saputra Vo Kittisak Teo Hidayat Bui Reyes','Chiang Mai Bandung Da Nang Ipoh Khon Kaen Hue Surabaya Cebu'],
oceania:['Chloe Isla Matilda Aroha Zoe Charlotte Ruby Mereana Tahlia Frankie Lachlan Cooper Nikau Angus Jai Hamish Tane Darcy Rory Flynn Indie Sione','Thompson Nguyen Walker McKenzie Parata O’Brien Sutherland Harrison Tuhiwai Kelly Fraser Doyle Ngata Cameron Whyte Gallagher Latu Robertson Petrov Henare Mitchell Havili','Ballarat Timaru Toowoomba Rotorua Bendigo Nelson Mackay Dubbo']};
const PER=30; // names drawn from each region
const shuffled=(L,r)=>{const a=L.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const allLands=()=>REGIONS.flatMap(q=>q.subs.map(landOf));
// the home region's names come first, then its neighbors, then the rest of the world
function landOrder(reg,sub){const near=REGIONS[reg??2].subs.map(landOf),home=near[reg==null?1:sub|0];return [home,...near.filter(x=>x!==home),...allLands().filter(x=>!near.includes(x))]}
let order_=[];
const CLUBKIND=['Rifle Club','Shooting Club','Marksmen','Rifle Association','Sport Shooters'];
function drawNames(nm){
 const r=rng(nm.s),seen=new Set(),out=[];order_=landOrder(nm.r,nm.u);
 for(const id of order_){const [f,l]=POOL[id].map(x=>x.split(' '));
  // "van der Merwe" and friends are one family name
  const last=id==='cape'?POOL.cape[1].match(/(?:van der |du )?\S+/g):l,F=shuffled(f,r),L=shuffled(last,r);
  for(let i=0,k=0;k<PER;i++){const n=`${F[i%F.length]} ${L[(i+Math.floor(i/L.length)*7)%L.length]}`;if(!seen.has(n)||i>400){seen.add(n);out.push(n);k++}}}
 NAMES.length=0;NAMES.push(...out);
 // clubs you never join, named for towns in your part of the world
 const towns=townsOf;
 const pick=[...shuffled(towns(order_[0]),r).slice(0,6),...shuffled(order_.slice(1,4).flatMap(towns),r).slice(0,4)];
 OLDNAMES=['Northgate Rifle Club','Lakeside Academy','Ironside Performance','Summit Works factory team',...pick.map(t=>`${t} ${CLUBKIND[Math.floor(r()*CLUBKIND.length)]}`)];
 CLUBSEED=nm.s;CLUBS.length=0;CLUBS.push(...oppositionClubs(order_))}
const townsOf=id=>POOL[id][2].match(/(?:Santo |Da |Khon |Chiang |Al |Novi )?\S+/g);
let OLDNAMES=[];
const blockOf=id=>{const b=order_.indexOf(id);return Array.from({length:PER},(_,i)=>(b<0?0:b)*PER+i)};
/* a field for a meet: mostly the host's own, then its neighbors, then travellers. The higher you shoot, the more travel */
const MIX=[[.75,.2],[.65,.25],[.45,.3],[.25,.25]];
function pickShooters(land,n,taken,level=C.tier){
 const reg=REGIONS.findIndex(q=>q.subs.some(s=>landOf(s)===land)),near=reg<0?[]:REGIONS[reg].subs.map(landOf).filter(x=>x!==land),[h,c]=MIX[clamp(level,0,3)],out=[];
 const take=(pool,k)=>{for(const i of pool.slice().sort(()=>Math.random()-.5)){if(k<=0)break;if(taken.has(NAMES[i])||out.includes(i))continue;out.push(i);k--}};
 take(blockOf(land),Math.round(n*h));take(near.flatMap(blockOf),Math.round(n*c));take(NAMES.map((_,i)=>i),n-out.length);
 return out}
// the names are rebuilt from a save before anything in it is read
function namesOf(o){const s=o.nm,reg=o.reg==null?null:clamp(o.reg|0,0,4),ok=s&&Number.isFinite(+s.s);
 const nm=ok&&s.r!=null?{s:+s.s>>>0,r:clamp(s.r|0,0,4),u:clamp(s.u|0,0,3)}:{s:ok?+s.s>>>0:Math.floor(Math.random()*4294967296),r:reg,u:clamp(o.sub|0,0,3)};
 drawNames(nm);return nm}
const OLDCLUBS=['Pine Valley','Harbour RC','Easthill','Red Kite','Oakline','Crosswind','Stonebridge','North Star','Clearwater','Highfield'];
// a career from before regional names: its squad and club tables move over to the new ones
function renameOld(q){const to=n=>{const i=OLDCLUBS.indexOf(n);return i<0?n:CLUBS[i+1]??n};
 q.cpts=Object.fromEntries(Object.entries(q.cpts).map(([k,v])=>[to(k),v]));q.champs.forEach(r=>r.L.forEach(x=>x[0]=to(x[0])));
 const local=shuffled(blockOf(order_[0]),Math.random);q.squad.forEach((m,i)=>m.n=NAMES[local[i]])}

/* ---------- How hard the field pushes back ---------- */
const PACE=[{name:'Relaxed',k:0,about:'Fields stay at their set level, however good you get'},
 {name:'Keeps pace',k:.7,about:'Rivals close part of the gap as you improve'},
 {name:'Hard',k:.88,about:'Rivals close most of the gap. Prizes up 20%'},
 {name:'Relentless',k:1.05,about:'The field shoots right with you. Prizes up 40%'}];
// your standard on the ten meter scale: what you have been scoring, backed by what you are built to score
function playerLevel(){
 const stats=mean(ORDER,k=>effStat(k)),skills=mean(Object.keys(SKILL),k=>effStat(k)),kit=KIT.reduce((a,q)=>a+(C.gear[q.id]|0),0)/KIT.reduce((a,q)=>a+q.ups.length,0),p=stats*.55+skills*.2+kit*25;
 const built=8.7+1.75*clamp(p/100,0,1)+.2*clamp((p-100)/100,0,1)+(modOn('release')?.1:0);
 const R=isBia()?[]:C.life.recent[C.cls]||[];
 return R.length>=3?.75*(mean(R,v=>v)-cls().shift)+.25*built:built-.15}
const paceK=()=>PACE[C.pace].k*[.5,.85,1,1][C.tier];
// what every rival gains on top of their own standard. base: what the meet's field would average anyway
const paceEdge=base=>Math.max(0,paceK()*(Math.min(10.65,playerLevel())-.08-base));
