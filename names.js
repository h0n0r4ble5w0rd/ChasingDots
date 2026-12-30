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
/* Newer worlds draw from wider lists, so two careers rarely meet the same names. Older ones keep the people they know:
   extra first names, extra family names and extra towns, only ever added after the originals */
const MORE={
pacific:['Willa Nadia Talia Gemma Reese Soleil Amaya Desmond Rowan Felix Nico Silas Anders Lucia','Beaumont Ishikawa Calloway Duarte Faulkner Gallegos Huang Iverson Kessler Marquez Oyelaran Quinlan Stroman Villanueva','Olympia,Eureka,Astoria,Yakima,Monterey,Comox'],
rockies:['Dakota Brynn Josie Marisol Teagan Wren Ivy Clint Weston Ridge Mateo Boone Gideon Rafael','Abbott Buckner Cordova Dunlap Esquivel Gentry Holbrook Jarvis Kimbrough Larsen Maldonado Oakes Prescott Whitlow','Cody,Durango,Casper,Odessa,Kalispell,Saltillo'],
lakes:['Maren Delphine Brigid Colette Greta Tessa Juliette Émile Rory Graham Théo Callum Isaac Bastien','Beaulieu Dahl Ferland Grabowski Hennessey Jankowski Kettering Lefebvre Morrow Olafson Pelletier Rasmussen Sokolowski Winslow','Windsor,Traverse,Racine,Gatineau,Marquette,Oswego'],
appalachia:['Callie Daisy Hattie Loretta Shiloh Tessa Wren Asher Colt Dalton Eli Rhett Silas Wade','Akers Bledsoe Coffey Dillard Fugate Goforth Isom Keeton Lockhart Napier Prater Shumate Vaughn Mullins','Bristol,Athens,Cordele,Hazard,Galax,Puebla'],
caribbean:['Yadira Liset Mairelys Idalmis Nayeli Gabriela Yanet Alejandro Lázaro Randy Yasmani Eduardo Frank Ernesto','Almonte Báez Cruz Delgado Ferrer Guzmán Herrera Ortiz Pacheco Rivas Salas Torres Vázquez Zamora','Cienfuegos,Caguas,Moca,Trinidad,Baracoa,Mayagüez'],
andes:['Yesenia Dayana Karol Maribel Nayra Paola Sisa Anthony Brayan Alexis Diego Jhair Mateo Rodrigo','Apaza Bermúdez Choque Delgado Espinoza Flores Guamán Luna Montaño Nina Poma Rivadeneira Tapia Villanueva','Potosí,Ayacucho,Loja,Popayán,Tarija,Huaraz'],
brazil:['Manuela Heloísa Yasmin Lorena Nicole Sofia Marina Davi Enzo Murilo Otávio Breno Igor Pietro','Alves Azevedo Borges Cardoso Dantas Freitas Gomes Machado Martins Monteiro Prado Rezende Salles Xavier','Ribeirão,Santos,Caxias,Maringá,Anápolis,Blumenau'],
pampas:['Guadalupe Malena Abril Renata Olivia Lola Emilia Thiago Benjamín Santino Julián Ramiro Lisandro Bruno','Alonso Barrios Castro Duarte Ferreyra Godoy Ibarra Juárez Luna Méndez Ojeda Paz Quintero Villalba','Junín,Chivilcoy,Colonia,Rafaela,Azul,Melo'],
fjord:['Solveig Liv Thea Hedda Saga Venla Ylva Håkon Torstein Emil Aksel Leif Matti Rasmus','Andersen Berg Dahl Falk Grønlund Heikkinen Iversen Jensen Mäkinen Nordby Sjöberg Tveit Ahlgren Rask','Hamar,Umeå,Vaasa,Odense,Tromsø,Falun'],
alps:['Alina Camille Eva Johanna Livia Marlene Romy Benedikt Cédric Dario Julien Moritz Nevio Valentin','Aebi Baumann Bonnet Egger Fuchs Graf Hartmann Keller Lanz Maier Roux Schmid Tanner Winkler','Lienz,Sion,Davos,Gap,Schwaz,Bludenz'],
danube:['Anja Dorka Hana Iga Lucija Nikola Tereza Adam Bogdan Gergő Jakub Nemanja Radek Szymon','Balogh Blažević Černý Farkas Jurić Lukić Mazur Pavlović Pokorný Sipos Veselý Vuković Zając Baran','Eger,Subotica,Varaždin,Opole,Szeged,Nitra'],
med:['Alba Bianca Cecilia Freya Leonor Noemí Poppy Davide Gonçalo Hugo Iker Owen Riccardo Arthur','Barbieri Cardoso Colombo Delgado Esposito Hawthorne Lombardo Moreno Oliveira Pellegrini Ramos Santoro Serrano Thornbury','Parma,Braga,Segovia,Ludlow,Ravenna,Toledo'],
desert:['Aya Chaima Imane Layla Nadia Sara Wiam Adel Bilal Hamza Ilyes Mustafa Rachid Walid','Abdelaziz Bouazizi Chaouch Fahmy Ghali Hamdi Jebali Kabbaj Mahrez Ouali Sebti Tazi Yacoubi Ziani','Bizerte,Tlemcen,Fes,Luxor,Gabès,Tetouan'],
gulf:['Amna Mariam Niloofar Reem Shamma Yasaman Hoda Abdullah Arash Faisal Majid Navid Rashid Soheil','Al-Ajmi Al-Balushi Al-Hajri Al-Marri Al-Nuaimi Al-Sulaiti Azizi Ebrahimi Farahani Ghasemi Kazemi Najafi Salehi Tehrani','Sohar,Tabuk,Nizwa,Yazd,Hofuf,Duqm'],
savanna:['Abena Aisha Chipo Mariama Nneka Wambui Yewande Chidi Femi Jabari Kiptoo Kwesi Moussa Obinna','Achieng Adjei Bakare Camara Danjuma Gueye Karanja Kimani Nnadi Ofori Sanogo Tetteh Wanyama Yeboah','Thika,Enugu,Takoradi,Saly,Kericho,Kaduna'],
cape:['Amahle Bianca Karabo Liezl Naledi Rutendo Suné Andile Bongani Christiaan Francois Lwazi Rudo Tiaan','Booysen Cele Dube Engelbrecht Fourie Mahlaba Maluleke Mutasa Ngcobo Olivier Smit Swanepoel Zulu Jacobs','George,Rundu,Knysna,Masvingo,Ghanzi,Worcester'],
eastasia:['Jiahui Mengyao Soyeon Yuna Sakura Ayane Sarnai Haotian Junseo Kaito Daiki Ruihan Siwoo Bilguun','Wu Xu Sun Zhou Han Shin Seo Yamamoto Nakamura Kondo Lin Guo Ganbold Oh','Xiamen,Jinju,Sendai,Ningbo,Gimhae,Matsue'],
india:['Anjali Nandini Pooja Sana Ishani Rhea Farzana Aditya Kabir Nikhil Pranav Ayaan Imran Dinesh','Agarwal Bhat Chowdhury Das Ghosh Jayawardena Kapoor Menon Mirza Pillai Rao Shaikh Thakur Verma','Nashik,Udaipur,Khulna,Galle,Kochi,Multan'],
karst:['Anisa Chanida Intan Kimberly Phuong Siti Thu Aditya Arif Bao Chaiwat Ethan Fajar Huy','Dang Do Halim Kusuma Lee Ng Nugroho Phan Sirisuk Suwannarat Teh Vu Wongsakul Aquino','Lampang,Malang,Vinh,Melaka,Udon,Davao'],
oceania:['Amelie Freya Harriet Kaia Manaia Poppy Willow Archie Beau Hemi Kauri Mitch Ollie Tui','Barnett Faleafa Hohepa Kingi Lawson Moana Paku Rutherford Tautahi Vaipulu Waaka Whitehead Bright Sefo','Geelong,Napier,Orange,Taupō,Cairns,Albury']};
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
  const last=id==='cape'?POOL.cape[1].match(/(?:van der |du )?\S+/g):l,wide=nm.g>=3?MORE[id].map(x=>x.split(' ')):[[],[]],F=shuffled(f.concat(wide[0]),r),L=shuffled(last.concat(wide[1]),r);
  for(let i=0,k=0;k<PER;i++){const n=`${F[i%F.length]} ${L[(i+Math.floor(i/L.length)*7)%L.length]}`;if(!seen.has(n)||i>400){seen.add(n);out.push(n);k++}}}
 NAMES.length=0;NAMES.push(...out);
 // clubs you never join, named for towns in your part of the world
 const towns=id=>townsOf(id,1);
 const pick=[...shuffled(towns(order_[0]),r).slice(0,6),...shuffled(order_.slice(1,4).flatMap(towns),r).slice(0,4)];
 OLDNAMES=['Northgate Rifle Club','Lakeside Academy','Ironside Performance','Summit Works factory team',...pick.map(t=>`${t} ${CLUBKIND[Math.floor(r()*CLUBKIND.length)]}`)];
 CLUBSEED=nm.s;CLUBGEN=nm.g>=3?3:nm.g===2?2:1;CLUBS.length=0;CLUBS.push(...oppositionClubs(order_))}
const townsOf=(id,gen=CLUBGEN)=>{const L=POOL[id][2].match(/(?:Santo |Da |Khon |Chiang |Al |Novi )?\S+/g);return gen>=3?[...L,...MORE[id][2].split(',')]:L};
let OLDNAMES=[];
const blockOf=id=>{const b=order_.indexOf(id);return Array.from({length:PER},(_,i)=>(b<0?0:b)*PER+i)};
/* a field for a meet: mostly the host's own, then its neighbors, then travellers. The higher you shoot, the more travel */
const MIX=[[.75,.2],[.65,.25],[.45,.3],[.25,.25]];
function pickShooters(land,n,taken,level=C.tier,r=Math.random){
 const reg=REGIONS.findIndex(q=>q.subs.some(s=>landOf(s)===land)),near=reg<0?[]:REGIONS[reg].subs.map(landOf).filter(x=>x!==land),[h,c]=MIX[clamp(level,0,3)],out=[];
 const take=(pool,k)=>{for(const i of shuffled(pool,r)){if(k<=0)break;if(taken.has(NAMES[i])||out.includes(i))continue;out.push(i);k--}};
 take(blockOf(land),Math.round(n*h));take(near.flatMap(blockOf),Math.round(n*c));take(NAMES.map((_,i)=>i),n-out.length);
 return out}
// the names are rebuilt from a save before anything in it is read
// g: which world builder made it. Careers already under way keep the clubs they know
function namesOf(o){const s=o.nm,reg=o.reg==null?null:clamp(o.reg|0,0,4),ok=s&&Number.isFinite(+s.s),gen=ok?(s.g===3?3:s.g===2?2:1):o.kid!=null||o.season==null?3:1,g=gen>1?{g:gen}:{};
 const nm=ok&&s.r!=null?{s:+s.s>>>0,r:clamp(s.r|0,0,4),u:clamp(s.u|0,0,3),...g}:{s:ok?+s.s>>>0:Math.floor(Math.random()*4294967296),r:reg,u:clamp(o.sub|0,0,3),...g};
 drawNames(nm);return nm}
const OLDCLUBS=['Pine Valley','Harbour RC','Easthill','Red Kite','Oakline','Crosswind','Stonebridge','North Star','Clearwater','Highfield'];
// a career from before regional names: its squad and club tables move over to the new ones
function renameOld(q){const to=n=>{const i=OLDCLUBS.indexOf(n);return i<0?n:CLUBS[i+1]??n};
 q.cpts=Object.fromEntries(Object.entries(q.cpts).map(([k,v])=>[to(k),v]));q.champs.forEach(r=>r.L.forEach(x=>x[0]=to(x[0])));
 const local=shuffled(blockOf(order_[0]),Math.random);q.squad.forEach((m,i)=>m.n=NAMES[local[i]])}

/* ---------- What meets and ranges are called ---------- */
// named afresh each season, by stage and by the month of the tour. The one that moves you up keeps its name,
// since the road asks for it by name
const MEETS=[
 {3:['Village hall open','Parish hall open','Spring fête shoot','Scout hut open','Harvest supper shoot','Church hall open','School gym open','Legion hall open'],6:['County league','District league','Valley league','Winter league','Three towns league','Hill country league'],9:['Harvest cup','Orchard cup','Lantern cup','Millstone cup','Founders’ cup','Kettle cup','Weathervane cup']},
 {3:['Market town open','Corn exchange open','River town open','Guildhall open','Old armory open','Canal side open'],6:['County championship','Shire championship','District championship','Twin rivers championship'],9:['County cup','Mayor’s cup','Stonemason cup','Clocktower cup','Ferryman’s cup']},
 {3:['Club shield','Founders’ shield','Ironwood shield','Anchor shield','Beacon shield','Crossed flags shield'],6:['Lakeside cup','Summit cup','Pine ridge cup','Harbour cup','Canyon cup','Lighthouse cup'],9:['Regional championship','Regional masters','Regional classic']},
 {3:['Winter grand prix','Frost grand prix','Midwinter classic','New year grand prix','Snowline grand prix'],6:['Nations match','Nations trophy','Union match','Friendship match'],9:['Continental open','Continental masters','Grand open','Twelve nations open']},
 {3:['Continental cup, spring','Spring masters cup','Riviera cup','Blossom cup'],6:['Continental cup, summer','Summer masters cup','Midsummer cup','Long light cup'],9:['Continental grand final','Continental finals night','Continental super final']}];
function meetName(base,p,land){
 if(p!==3&&p!==6&&p!==9)return base;
 const i=stageOf(),r=seeded(worldSeed(),'meet',C.season,i,p),town=shuffled(townsOf(land),r)[0];
 if(i>=5)return `World circuit, ${town}`;
 const L=MEETS[i][p],v=r();
 return p===3&&v<.3?`${town} open`:p===9&&v<.3&&i<3?`${town} cup`:L[Math.floor(r()*L.length)]}
// the room you're shooting in, after the town that owns it
const venueTown=(land,key)=>shuffled(townsOf(land),seeded(worldSeed(),'venue',key))[0];

/* Every region's ranges have names of their own, and the world seed decides which ones a career gets.
   For each region: the words a range is named after, then how a room, a big venue and an open range are written there */
const RANGES={
 pacific:['Breakwater,Tidewater,Redwood Bend,Lantern Point,Driftwood,Kelp Harbor,Foghorn Hill,Sea Stack','% Rifle Hall,% Gun Club','% Arena,% Fieldhouse','% Range,% Shooting Park'],
 rockies:['Timberline,High Mesa,Eagle Pass,Longhorn Flat,Sawtooth,Copper Basin,Elk Horn,Dust Creek','% Rifle Hall,% Shooting Club','% Arena,% Coliseum','% Range,% Shooting Grounds'],
 lakes:['Loon Lake,Maple Bay,Ironworks,Birch Point,Millrace,Snowbelt,Cedar Narrows,Sugarbush','% Armory,% Rifle Club','% Arena,% Civic Center','% Range,% Conservation Club'],
 appalachia:['Laurel Gap,Hollow Ridge,Whippoorwill,Sourwood,Pine Knot,Possum Creek,Bell Mountain,Dogwood','% Gun Club,% Rifle Hall','% Arena,% Fieldhouse','% Range,% Shooting Grounds'],
 caribbean:['La Palma,El Coral,Flamboyán,La Ceiba,La Brisa,El Ingenio,Cayo Azul,El Morrito','Polígono %,Club de Tiro %','Coliseo %,Arena %','Polígono %,Campo de Tiro %'],
 andes:['El Cóndor,La Cumbre,Altiplano,Las Nieves,El Nevado,La Quebrada,Los Andenes,Cielo Alto','Polígono %,Club de Tiro %','Coliseo %,Arena %','Polígono %,Campo de Tiro %'],
 brazil:['Serra Azul,Boa Vista,Ipê Amarelo,Três Palmeiras,Rio Claro,Santa Luz,Pedra Bonita,Mata Verde','Estande %,Clube de Tiro %','Arena %,Ginásio %','Estande %,Campo de Tiro %'],
 pampas:['El Hornero,La Tranquera,El Ombú,Los Molinos,La Estancia,Tres Álamos,El Jacarandá,La Loma','Tiro Club %,Polígono %','Arena %,Salón %','Polígono %,Tiro Club %'],
 fjord:['Ravnberg,Granli,Elvebakken,Nordlys,Bjørkelund,Ulvedal,Solvik,Storfjell','% Skytterhall,% Skytterlag','% Arena,% Dome','% Skytebane,% Range'],
 alps:['Adlerhorst,Talblick,Edelweiß,Hirschsprung,Bergfrieden,Sonnenhang,Gamsfels,Lindenhof','Schützenhaus %,Schützenheim %','Arena %,% Halle','Schießstand %,% Range'],
 danube:['Sokol,Vltava,Lipa,Orzeł,Tisza,Vrba,Kék Domb,Zlatni Breg','% Shooting Hall,% Rifle Club','% Arena,% Sports Palace','% Range,% Shooting Ground'],
 med:['San Marco,Cipresso,La Rocca,Oliveto,Las Encinas,Quinta Alta,Kingsmead,Harrow Down','% Rifle Hall,% Shooting Club','% Arena,% Sports Palace','% Range,% Shooting Ground'],
 desert:['Atlas,Oasis Gate,Al Nakhil,Jasmine,Medina Hill,Nile Bend,Al Manar,Kasbah','% Shooting Club,% Rifle Hall','% Arena,% Sports Palace','% Range,% Shooting Ground'],
 gulf:['Pearl Diver,Falcon,Al Waha,Dune Crest,Al Noor,Saffron,Wind Tower,Alborz','% Shooting Center,% Rifle Hall','% Arena,% Dome','% Range,% Shooting Grounds'],
 savanna:['Baobab,Acacia Flats,Rift View,Red Earth,Kifaru,Sankofa,Harmattan,Tamarind','% Shooting Club,% Rifle Hall','% Arena,% Sports Stadium','% Range,% Shooting Ground'],
 cape:['Protea,Table Rock,Karoo,Fynbos,Springbok,Marula,Umoya,Stone Kraal','% Shooting Club,% Skietsentrum','% Arena,% Dome','% Skietbaan,% Range'],
 eastasia:['Jade Hill,Crane Gate,Pine Wind,Plum Blossom,Morning Calm,Azure Dragon,Blue Steppe,Paper Lantern','% Shooting Hall,% Gymnasium','% Arena,% Grand Hall','% Range,% Shooting Field'],
 india:['Banyan,Peacock,Monsoon,Neem Grove,Koel,Marigold,Nilgiri,Deccan','% Shooting Academy,% Rifle Club','% Arena,% Sports Complex','% Range,% Shooting Range'],
 karst:['Lotus Pond,Limestone,Bamboo Grove,Frangipani,Teak Hill,Kingfisher,Orchid,Rice Terrace','% Shooting Hall,% Shooting Club','% Arena,% Stadium','% Range,% Shooting Park'],
 oceania:['Southern Cross,Gumtree,Kauri,Wattle Creek,Ironbark,Koru Bay,Billabong,Outrigger','% Rifle Club,% Rifle Hall','% Arena,% Events Center','% Range,% Rifle Range']};
const RANGESLOT={hall:[0,1],club:[1,1],arena:[2,2],world:[3,2],open:[4,3],race:[5,3]}; // which name, and which way of writing it
// slot: hall, club, arena, world, open (an outdoor range) or race (a biathlon course). One region never repeats a name
function rangeName(land,slot){
 const L=RANGES[land]||RANGES.alps,[at,how]=RANGESLOT[slot]||RANGESLOT.hall,
  word=shuffled(L[0].split(','),seeded(worldSeed(),'range',land))[at],ways=L[how].split(',');
 return ways[Math.floor(seeded(worldSeed(),'rangeway',land,slot)()*ways.length)].replace('%',word)}

/* ---------- How hard the field pushes back ---------- */
// your standard on the ten meter scale: what you have been scoring, backed by what you are built to score
function playerLevel(){
 const stats=mean(ORDER,k=>effStat(k)),skills=mean(Object.keys(SKILL),k=>effStat(k)),kit=KIT.reduce((a,q)=>a+(C.gear[q.id]|0),0)/KIT.reduce((a,q)=>a+q.ups.length,0),p=stats*.55+skills*.2+kit*25;
 const built=8.7+1.75*clamp(p/100,0,1)+.2*clamp((p-100)/100,0,1)+(modOn('release')?.1:0);
 const R=isBia()?[]:C.life.recent[C.cls]||[];
 return R.length>=3?.75*(mean(R,v=>v)-cls().shift)+.25*built:built-.15}
// rivals close more of the gap to you the further you've got in the discipline
const paceK=()=>[.6,.7,.8,.88,.95,1.02][rankOf(C.cls)]*[.5,.85,1,1][C.tier];
// what every rival gains on top of their own standard. base: what the meet's field would average anyway
const paceEdge=base=>Math.max(0,paceK()*(Math.min(10.65,playerLevel())-.08-base));
