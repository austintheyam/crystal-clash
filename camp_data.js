/* Campaign line-ups. Every Pokémon in the game appears exactly once here. */
const START=['Blastoise','Sunflora','Raticate','Clefable','Houndoom','Skarmory'];
const CAMP=[
['Brock','Gym leader','Rhydon,Steelix,Shuckle,Golem'],['Misty','Gym leader','Starmie,Politoed,Togetic,Azumarill'],['Lt. Surge','Gym leader','Electrode,Magneton,Ampharos,Lanturn'],['Erika','Gym leader','Exeggutor,Tangela,Victreebel,Butterfree'],
['Koga','Gym leader','Forretress,Weezing,Scizor,Venomoth'],['Sabrina','Gym leader','Hypno,Mr. Mime,Espeon,Porygon2'],['Blaine','Gym leader','Arcanine,Ninetales,Magcargo,Magmar'],['Giovanni','Gym leader','Dugtrio,Marowak,Persian,Pinsir'],
['Lorelei','Elite Four','Cloyster,Jynx,Sneasel,Piloswine,Lapras'],['Bruno','Elite Four','Heracross,Hitmontop,Machamp,Primeape,Quagsire'],['Agatha','Elite Four','Umbreon,Gengar,Misdreavus,Tyranitar,Noctowl'],['Lance','Elite Four','Aerodactyl,Kingdra,Dragonite,Charizard,Gyarados'],
['Gary','Champion','Venusaur,Snorlax,Jolteon,Dodrio,Nidoking,Alakazam']].map(([n,role,t])=>({n,role,team:t.split(',')}));
if(typeof module!=='undefined')module.exports={START,CAMP};
