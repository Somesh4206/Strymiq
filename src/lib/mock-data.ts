/**
 * Offline fallback catalogue — a snapshot of real TVMaze data (CC BY-SA 4.0).
 * Used ONLY when the TVMaze API is unreachable so Strymiq can still demo
 * every discovery state. Data: https://www.tvmaze.com/api
 * Generated: 2026-11-27T05:58:34.486Z
 */
import type { TvmazeScheduleItem, TvmazeShow } from "@/lib/types";

export const MOCK_SHOWS: TvmazeShow[] = [
  {
    "id": 82,
    "url": "https://www.tvmaze.com/shows/82/game-of-thrones",
    "name": "Game of Thrones",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Adventure",
      "Fantasy"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 61,
    "premiered": "2011-04-17",
    "ended": "2019-05-19",
    "officialSite": "http://www.hbo.com/game-of-thrones",
    "schedule": {
      "time": "21:00",
      "days": [
        "Sunday"
      ]
    },
    "rating": {
      "average": 8.9
    },
    "weight": 100,
    "network": {
      "id": 8,
      "name": "HBO",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/498/1245274.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/498/1245274.jpg"
    },
    "summary": "<p>Based on the bestselling book series <i>A Song of Ice and Fire</i> by George R.R. Martin, this sprawling new HBO drama is set in a world where summers span decades and winters can last a lifetime. From the scheming south and the savage eastern lands, to the frozen north and ancient Wall that protects the realm from the mysterious darkness beyond, the powerful families of the Seven Kingdoms are locked in a battle for the Iron Throne. This is a story of duplicity and treachery, nobility and honor, conquest and triumph. In the <b>Game of Thrones</b>, you either win or you die.</p>",
    "updated": 1787682562
  },
  {
    "id": 169,
    "url": "https://www.tvmaze.com/shows/169/breaking-bad",
    "name": "Breaking Bad",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Crime",
      "Thriller"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2008-01-20",
    "ended": "2019-10-11",
    "officialSite": "http://www.amc.com/shows/breaking-bad",
    "schedule": {
      "time": "22:00",
      "days": [
        "Sunday"
      ]
    },
    "rating": {
      "average": 9.2
    },
    "weight": 100,
    "network": {
      "id": 20,
      "name": "AMC",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/501/1253519.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/501/1253519.jpg"
    },
    "summary": "<p><b>Breaking Bad</b> follows protagonist Walter White, a chemistry teacher who lives in New Mexico with his wife and teenage son who has cerebral palsy. White is diagnosed with Stage III cancer and given a prognosis of two years left to live. With a new sense of fearlessness based on his medical prognosis, and a desire to secure his family's financial security, White chooses to enter a dangerous world of drugs and crime and ascends to power in this world. The series explores how a fatal diagnosis such as White's releases a typical man from the daily concerns and constraints of normal society and follows his transformation from mild family man to a kingpin of the drug trade.</p>",
    "updated": 1792795009
  },
  {
    "id": 318,
    "url": "https://www.tvmaze.com/shows/318/community",
    "name": "Community",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Comedy"
    ],
    "status": "Ended",
    "runtime": null,
    "averageRuntime": 30,
    "premiered": "2009-09-17",
    "ended": "2015-06-02",
    "officialSite": "http://www.nbc.com/community",
    "schedule": {
      "time": "",
      "days": [
        "Tuesday"
      ]
    },
    "rating": {
      "average": 8.3
    },
    "weight": 99,
    "network": null,
    "webChannel": {
      "id": 5,
      "name": "Yahoo! View",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/2/5134.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/2/5134.jpg"
    },
    "summary": "<p><b>Community </b>is a smart, exuberant comedy that is consistently ranked as one of the most inventive and original half-hours on television. This ensemble comedy centers around a tight-knit group of friends who all met at what is possibly the world's worst educational institution - Greendale Community College.</p>",
    "updated": 1793611258
  },
  {
    "id": 431,
    "url": "https://www.tvmaze.com/shows/431/friends",
    "name": "Friends",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Comedy",
      "Romance"
    ],
    "status": "Ended",
    "runtime": 30,
    "averageRuntime": 30,
    "premiered": "1994-09-22",
    "ended": "2004-05-06",
    "officialSite": null,
    "schedule": {
      "time": "20:00",
      "days": [
        "Thursday"
      ]
    },
    "rating": {
      "average": 8.5
    },
    "weight": 99,
    "network": {
      "id": 1,
      "name": "NBC",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/41/104565.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/41/104565.jpg"
    },
    "summary": "<p>Six young (20-something) people from New York City (Manhattan), on their own and struggling to survive in the real world, find the companionship, comfort and support they get from each other to be the perfect antidote to the pressures of life.</p><p>This average group of buddies goes through massive mayhem, family trouble, past and future romances, fights, laughs, tears and surprises as they learn what it really means to be a friend.</p>",
    "updated": 1793469984
  },
  {
    "id": 460,
    "url": "https://www.tvmaze.com/shows/460/adventure-inc",
    "name": "Adventure Inc.",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Action",
      "Adventure"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2002-09-30",
    "ended": "2003-05-12",
    "officialSite": null,
    "schedule": {
      "time": "",
      "days": [
        "Monday"
      ]
    },
    "rating": {
      "average": 7.3
    },
    "weight": 68,
    "network": {
      "id": 72,
      "name": "Syndication",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/3/9193.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/3/9193.jpg"
    },
    "summary": "<p>When adventure calls... no place is too far, no risk is too high, and no task is too difficult for Adventure Inc. From his base in the Florida Keys, Judson Cross has assembled a team of young renegades - Mackenzie Previn and Gabriel Patterson, each with their own extraordinary skills and willing to risk it all for the love of adventure. Their methods may not be orthodox and they might risk their own safety, but they always get the job done.</p>",
    "updated": 1704793574
  },
  {
    "id": 2,
    "url": "https://www.tvmaze.com/shows/2/person-of-interest",
    "name": "Person of Interest",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Action",
      "Crime",
      "Science-Fiction"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2011-09-22",
    "ended": "2016-06-21",
    "officialSite": "http://www.cbs.com/shows/person_of_interest/",
    "schedule": {
      "time": "22:00",
      "days": [
        "Tuesday"
      ]
    },
    "rating": {
      "average": 8.8
    },
    "weight": 100,
    "network": {
      "id": 2,
      "name": "CBS",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/163/407679.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/163/407679.jpg"
    },
    "summary": "<p>You are being watched. The government has a secret system, a machine that spies on you every hour of every day. I know because I built it. I designed the Machine to detect acts of terror but it sees everything. Violent crimes involving ordinary people. People like you. Crimes the government considered \"irrelevant\". They wouldn't act so I decided I would. But I needed a partner. Someone with the skills to intervene. Hunted by the authorities, we work in secret. You'll never find us. But victim or perpetrator, if your number is up, we'll find you.</p>",
    "updated": 1795470488
  },
  {
    "id": 5,
    "url": "https://www.tvmaze.com/shows/5/true-detective",
    "name": "True Detective",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Crime",
      "Thriller"
    ],
    "status": "Running",
    "runtime": 60,
    "averageRuntime": 63,
    "premiered": "2014-01-12",
    "ended": null,
    "officialSite": "https://www.max.com/shows/true-detective/9a4a3645-74e0-4e4d-9f35-31464b402357",
    "schedule": {
      "time": "21:00",
      "days": [
        "Sunday"
      ]
    },
    "rating": {
      "average": 8.1
    },
    "weight": 100,
    "network": {
      "id": 8,
      "name": "HBO",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/490/1226764.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/490/1226764.jpg"
    },
    "summary": "<p>Touch darkness and darkness touches you back. <b>True Detective</b> centers on troubled cops and the investigations that drive them to the edge. Each season features a new cast and a new case.</p><p><i><b>True Detective</b></i> is an American anthology crime drama television series created and written by Nic Pizzolatto. </p>",
    "updated": 1792219112
  },
  {
    "id": 6,
    "url": "https://www.tvmaze.com/shows/6/the-100",
    "name": "The 100",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Action",
      "Adventure",
      "Science-Fiction"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2014-03-19",
    "ended": "2020-09-30",
    "officialSite": null,
    "schedule": {
      "time": "20:00",
      "days": [
        "Wednesday"
      ]
    },
    "rating": {
      "average": 7.7
    },
    "weight": 100,
    "network": {
      "id": 5,
      "name": "The CW",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/477/1194981.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/477/1194981.jpg"
    },
    "summary": "<p>Ninety-seven years ago, nuclear Armageddon decimated planet Earth, destroying civilization. The only survivors were the 400 inhabitants of 12 international space stations that were in orbit at the time. Three generations have been born in space, the survivors now number 4,000, and resources are running out on their dying \"Ark\" - the 12 stations now linked together and repurposed to keep the survivors alive. Draconian measures including capital punishment and population control are the order of the day, as the leaders of the Ark take ruthless steps to ensure their future, including secretly exiling a group of 100 juvenile prisoners to the Earth's surface to test whether it's habitable.</p>",
    "updated": 1767037139
  },
  {
    "id": 7,
    "url": "https://www.tvmaze.com/shows/7/homeland",
    "name": "Homeland",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Thriller",
      "Espionage"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2011-10-02",
    "ended": "2020-04-26",
    "officialSite": "http://www.sho.com/sho/homeland/home",
    "schedule": {
      "time": "21:00",
      "days": [
        "Sunday"
      ]
    },
    "rating": {
      "average": 8.2
    },
    "weight": 100,
    "network": {
      "id": 9,
      "name": "Paramount+ with Showtime",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/498/1245275.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/498/1245275.jpg"
    },
    "summary": "<p>The winner of 6 Emmy Awards including Outstanding Drama Series, <b>Homeland</b> is an edge-of-your-seat sensation. Marine Sergeant Nicholas Brody is both a decorated hero and a serious threat. CIA officer Carrie Mathison is tops in her field despite being bipolar. The delicate dance these two complex characters perform, built on lies, suspicion, and desire, is at the heart of this gripping, emotional thriller in which nothing short of the fate of our nation is at stake.</p>",
    "updated": 1737321678
  },
  {
    "id": 9,
    "url": "https://www.tvmaze.com/shows/9/revenge",
    "name": "Revenge",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Thriller",
      "Mystery"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2011-09-21",
    "ended": "2015-05-10",
    "officialSite": null,
    "schedule": {
      "time": "22:00",
      "days": [
        "Sunday"
      ]
    },
    "rating": {
      "average": 7.8
    },
    "weight": 99,
    "network": {
      "id": 3,
      "name": "ABC",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/82/206879.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/82/206879.jpg"
    },
    "summary": "<p>This is not a story about forgiveness; <b>Revenge</b> is a show about retribution. Meet Emily Thorne, the newest resident of The Hamptons. When she was a little girl (and known as Amanda Clarke) her father, David Clarke, was framed for a horrific crime and subsequently sent to prison. While serving his time, the conspirators plotted and murdered David in order to prevent the truth from coming out. Emily is now back with a new identity and ready to take vengeance on the people that murdered her father and stole her childhood.</p>",
    "updated": 1766502493
  },
  {
    "id": 10,
    "url": "https://www.tvmaze.com/shows/10/grimm",
    "name": "Grimm",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Crime",
      "Supernatural"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2011-10-28",
    "ended": "2017-03-31",
    "officialSite": "http://www.nbc.com/grimm",
    "schedule": {
      "time": "20:00",
      "days": [
        "Friday"
      ]
    },
    "rating": {
      "average": 8.4
    },
    "weight": 100,
    "network": {
      "id": 1,
      "name": "NBC",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/69/174906.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/69/174906.jpg"
    },
    "summary": "<p><b>Grimm </b>is a drama series inspired by the classic Grimm Brothers' Fairy Tales. After Portland homicide detective Nick Burkhardt discovers he's descended from an elite line of criminal profilers known as \"Grimms\", he increasingly finds his responsibilities as a detective at odds with his new responsibilities as a Grimm.</p>",
    "updated": 1786297847
  },
  {
    "id": 11,
    "url": "https://www.tvmaze.com/shows/11/gotham",
    "name": "Gotham",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Action",
      "Crime"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2014-09-22",
    "ended": "2019-04-25",
    "officialSite": "http://www.fox.com/gotham",
    "schedule": {
      "time": "20:00",
      "days": [
        "Thursday"
      ]
    },
    "rating": {
      "average": 7.7
    },
    "weight": 100,
    "network": {
      "id": 4,
      "name": "FOX",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/189/474715.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/189/474715.jpg"
    },
    "summary": "<p>The good. The evil. The beginning.</p><p>Everyone knows the name Commissioner Gordon. He is one of the crime world's greatest foes, a man whose reputation is synonymous with law and order. But what is known of Gordon's story and his rise from rookie detective to Police Commissioner? What did it take to navigate the multiple layers of corruption that secretly ruled Gotham City, the spawning ground of the world's most iconic villains? And what circumstances created them – the larger-than-life personas who would become Catwoman, The Penguin, The Riddler, Two-Face and The Joker?</p><p><b>Gotham </b>is an origin story of the great DC Comics Super-Villains and vigilantes, revealing an entirely new chapter that has never been told. It follows one cop's rise through a dangerously corrupt city teetering between good and evil, and chronicles the birth of one of the most popular super heroes of our time.</p>",
    "updated": 1789746159
  },
  {
    "id": 12,
    "url": "https://www.tvmaze.com/shows/12/lost-girl",
    "name": "Lost Girl",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Fantasy",
      "Horror"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2010-09-12",
    "ended": "2015-10-25",
    "officialSite": "http://www.showcase.ca/lostgirl",
    "schedule": {
      "time": "22:00",
      "days": [
        "Sunday"
      ]
    },
    "rating": {
      "average": 7.9
    },
    "weight": 99,
    "network": {
      "id": 6,
      "name": "Showcase",
      "country": {
        "name": "Canada",
        "code": "CA",
        "timezone": "America/Toronto"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/137.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/137.jpg"
    },
    "summary": "<p><b>Lost Girl</b> follows supernatural seductress Bo, a Succubus who feeds on the sexual energy of humans. Growing up with human parents, Bo had no reason to believe she was anything other than the girl next door — until she drained her boyfriend to death in their first sexual encounter. Now she has hit the road alone and afraid. <br /> She discovers she is one of the Fae, creatures of legend and folklore, who pass as humans while feeding off them secretly and in different ways, as they have for millennia. Relieved yet horrified to find out that she is not alone, Bo decides to take the middle path between the humans and the Fae while embarking on a personal mission to unlock the secrets of her origin.</p><p>With the help of her human sidekick, Kenzi, and Dyson, a sexy police detective, Bo takes on a challenge every week helping a Fae or human client who comes to her to solve a mystery, or to right a wrong.</p>",
    "updated": 1727612690
  },
  {
    "id": 13,
    "url": "https://www.tvmaze.com/shows/13/the-flash",
    "name": "The Flash",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Action",
      "Science-Fiction"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2014-10-07",
    "ended": "2023-05-24",
    "officialSite": "http://www.cwtv.com/shows/the-flash/",
    "schedule": {
      "time": "20:00",
      "days": [
        "Wednesday"
      ]
    },
    "rating": {
      "average": 7.5
    },
    "weight": 100,
    "network": {
      "id": 5,
      "name": "The CW",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/448/1121792.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/448/1121792.jpg"
    },
    "summary": "<p>After a particle accelerator causes a freak storm, CSI Investigator Barry Allen is struck by lightning and falls into a coma. Months later he awakens with the power of super speed, granting him the ability to move through Central City like an unseen guardian angel. Though initially excited by his newfound powers, Barry is shocked to discover he is not the only \"meta-human\" who was created in the wake of the accelerator explosion -- and not everyone is using their new powers for good. Barry partners with S.T.A.R. Labs and dedicates his life to protect the innocent. For now, only a few close friends and associates know that Barry is literally the fastest man alive, but it won't be long before the world learns what Barry Allen has become...The Flash!</p>",
    "updated": 1779693200
  },
  {
    "id": 14,
    "url": "https://www.tvmaze.com/shows/14/continuum",
    "name": "Continuum",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Crime",
      "Science-Fiction"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2012-05-27",
    "ended": "2015-10-09",
    "officialSite": null,
    "schedule": {
      "time": "21:00",
      "days": [
        "Sunday"
      ]
    },
    "rating": {
      "average": 8
    },
    "weight": 100,
    "network": {
      "id": 6,
      "name": "Showcase",
      "country": {
        "name": "Canada",
        "code": "CA",
        "timezone": "America/Toronto"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/184.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/184.jpg"
    },
    "summary": "<p><b>Continuum </b>centers on the conflict between a group of rebels from the year 2077 who time-travel to Vancouver, BC, in 2012, and a police officer who accidentally accompanies them. In spite of being many years early, the rebel group decides to continue its violent campaign to stop corporations of the future from replacing governments, while the police officer endeavours to stop them without revealing to anyone that she and the rebels are from the future.</p>",
    "updated": 1761415756
  },
  {
    "id": 15,
    "url": "https://www.tvmaze.com/shows/15/constantine",
    "name": "Constantine",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Action",
      "Horror"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2014-10-24",
    "ended": "2015-02-13",
    "officialSite": "https://www.nbc.com/constantine",
    "schedule": {
      "time": "",
      "days": [
        "Friday"
      ]
    },
    "rating": {
      "average": 7.5
    },
    "weight": 99,
    "network": {
      "id": 1,
      "name": "NBC",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/154.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/154.jpg"
    },
    "summary": "<p>Based on the wildly popular comic book series \"Hellblazer\" from DC Comics, seasoned demon hunter and master of the occult John Constantine is armed with a ferocious knowledge of the dark arts and a wickedly naughty wit. He fights the good fight - or at least he did. With his soul already damned to hell, he's decided to abandon his campaign against evil until a series of events thrusts him back into the fray, and he'll do whatever it takes to protect the innocent. With the balance of good and evil on the line‎, <b>Constantine </b>will use his skills to travel the country, find the supernatural terrors that threaten our world and send them back where they belong. After that, who knows... maybe there's hope for him and his soul after all.</p>",
    "updated": 1746674890
  },
  {
    "id": 16,
    "url": "https://www.tvmaze.com/shows/16/penny-dreadful",
    "name": "Penny Dreadful",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Horror",
      "Thriller",
      "Supernatural"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2014-05-11",
    "ended": "2016-06-19",
    "officialSite": "http://www.sho.com/penny-dreadful",
    "schedule": {
      "time": "21:00",
      "days": [
        "Sunday"
      ]
    },
    "rating": {
      "average": 8.2
    },
    "weight": 100,
    "network": {
      "id": 9,
      "name": "Paramount+ with Showtime",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/48/122260.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/48/122260.jpg"
    },
    "summary": "<p>Some of literature's most terrifying characters, including Dr. Frankenstein and his monster, Dorian Gray, and iconic figures from the novel Dracula are lurking in the darkest corners of Victorian London. They are joined by a core of original characters in a complex, frightening new narrative. <b>Penny Dreadful </b>is a psychological thriller filled with dark mystery and suspense, where personal demons from the past can be stronger than vampires, evil spirits and immortal beasts.</p>",
    "updated": 1751267205
  },
  {
    "id": 19,
    "url": "https://www.tvmaze.com/shows/19/supernatural",
    "name": "Supernatural",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Action",
      "Supernatural"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2005-09-13",
    "ended": "2020-11-19",
    "officialSite": "http://www.cwtv.com/shows/supernatural",
    "schedule": {
      "time": "20:00",
      "days": [
        "Thursday"
      ]
    },
    "rating": {
      "average": 8.3
    },
    "weight": 100,
    "network": {
      "id": 5,
      "name": "The CW",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/445/1114097.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/445/1114097.jpg"
    },
    "summary": "<p>This haunting series follows the Winchester brothers as they crisscross the lonely and mysterious back roads of the country in their '67 Chevy Impala, hunting down every evil supernatural force they encounter along the way.</p>",
    "updated": 1793402585
  },
  {
    "id": 21,
    "url": "https://www.tvmaze.com/shows/21/the-last-ship",
    "name": "The Last Ship",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Action",
      "Thriller"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2014-06-22",
    "ended": "2018-11-11",
    "officialSite": "http://www.tntdrama.com/shows/the-last-ship",
    "schedule": {
      "time": "21:00",
      "days": [
        "Sunday"
      ]
    },
    "rating": {
      "average": 7.5
    },
    "weight": 99,
    "network": {
      "id": 14,
      "name": "TNT",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/164/412464.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/164/412464.jpg"
    },
    "summary": "<p>Their mission is simple: Find a cure. Stop the virus. Save the world. When a global pandemic wipes out eighty percent of the planet's population, the crew of a lone and unaffected Navy destroyer, the USS Nathan James, must find a way to pull humanity from the brink of extinction.</p>",
    "updated": 1774893065
  },
  {
    "id": 22,
    "url": "https://www.tvmaze.com/shows/22/true-blood",
    "name": "True Blood",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Romance",
      "Supernatural"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2008-09-07",
    "ended": "2014-08-24",
    "officialSite": "http://www.hbo.com/true-blood",
    "schedule": {
      "time": "21:00",
      "days": [
        "Sunday"
      ]
    },
    "rating": {
      "average": 7.9
    },
    "weight": 98,
    "network": {
      "id": 8,
      "name": "HBO",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/410/1026956.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/410/1026956.jpg"
    },
    "summary": "<p><b>True Blood </b>is a horror/drama based on a series of novels called <i>The Southern American Vampires Mysteries</i>. It focuses on Sookie Stackhouse and her various encounters with vampires and other supernatural beings. The show is centred in the small town of Bon Temps in Louisiana. The show focuses heavily on the co-existence of humans with vampires. The show also touches on several other controversial issues involving equal rights, violence, discrimination and religion.</p>",
    "updated": 1776863921
  },
  {
    "id": 24,
    "url": "https://www.tvmaze.com/shows/24/hawaii-five-0",
    "name": "Hawaii Five-0",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Action",
      "Crime"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2010-09-20",
    "ended": "2020-04-03",
    "officialSite": "http://www.cbs.com/shows/hawaii_five_0/",
    "schedule": {
      "time": "21:00",
      "days": [
        "Friday"
      ]
    },
    "rating": {
      "average": 7.7
    },
    "weight": 98,
    "network": {
      "id": 2,
      "name": "CBS",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/213/532575.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/213/532575.jpg"
    },
    "summary": "<p><b>Hawaii Five-0</b> is a contemporary take on the classic series about a new elite federalized task force whose mission is to wipe out the crime that washes up on the Islands' sun-drenched beaches. Detective Steve McGarrett, a decorated Naval officer-turned-cop, returned to Oahu to investigate his father's murder and stayed after Hawaii's former governor persuaded him to head up the new team: his rules, no red tape and full blanket authority to hunt down the biggest \"game\" in town. Joining McGarrett is Detective Danny \"Danno\" Williams, a relocated ex-New Jersey cop - a working man in paradise who prefers skyscrapers to the coastline - but who's committed to keeping the Islands safe for his young daughter; Chin Ho Kelly, an ex-Honolulu police detective and former protégé of McGarrett's father who was wrongly accused of corruption; Dr. Max Bergman, the quirky coroner; Chin's cousin, Kono Kalakaua, a beautiful and fearless native; and Captain Lou Grover, who formerly headed Hawaii's SWAT unit. Joining them is Jerry Ortega, a former classmate of Chin's and the Island's local conspiracy theorist. The state's brash FIVE-0 unit, who may spar and jest among themselves, remain determined to eliminate the seedy elements from the 50th state.</p>",
    "updated": 1788877166
  },
  {
    "id": 27,
    "url": "https://www.tvmaze.com/shows/27/berserk",
    "name": "Berserk",
    "type": "Animation",
    "language": "Japanese",
    "genres": [
      "Anime",
      "Fantasy",
      "Horror"
    ],
    "status": "Ended",
    "runtime": 25,
    "averageRuntime": 25,
    "premiered": "1997-10-07",
    "ended": "1998-03-31",
    "officialSite": null,
    "schedule": {
      "time": "",
      "days": [
        "Tuesday"
      ]
    },
    "rating": {
      "average": 8
    },
    "weight": 93,
    "network": {
      "id": 137,
      "name": "NTV",
      "country": {
        "name": "Japan",
        "code": "JP",
        "timezone": "Asia/Tokyo"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/396/991619.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/396/991619.jpg"
    },
    "summary": "<p><b>Berserk </b>is a 25-part anime set in a dark fantasy/horror environment whereby the series focuses on the main character guts; a lone swordman who later meets up with a group of mercenaries called the band of the hawk. The leader of this band holds a strange necklace called a behelit that will only lead to evil.</p>",
    "updated": 1734877445
  },
  {
    "id": 28,
    "url": "https://www.tvmaze.com/shows/28/californication",
    "name": "Californication",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Comedy"
    ],
    "status": "Ended",
    "runtime": 30,
    "averageRuntime": 30,
    "premiered": "2007-08-13",
    "ended": "2014-06-29",
    "officialSite": "http://www.sho.com/sho/californication/home",
    "schedule": {
      "time": "21:30",
      "days": [
        "Sunday"
      ]
    },
    "rating": {
      "average": 7.9
    },
    "weight": 76,
    "network": {
      "id": 9,
      "name": "Paramount+ with Showtime",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/38/95017.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/38/95017.jpg"
    },
    "summary": "<p><b>Californication </b>is a series based around the writer Hank Moody. He moves to California and suffers a writers block as well as many other family and personal issues. His drinking and generally unhealthy lifestyle interrupts his relationships with his long term lover Karen and his daughter Becca as he struggles with his manager Charlie Runkle.</p>",
    "updated": 1771015345
  },
  {
    "id": 29,
    "url": "https://www.tvmaze.com/shows/29/vikings",
    "name": "Vikings",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Action",
      "History"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2013-03-03",
    "ended": "2021-03-05",
    "officialSite": "https://www.history.ca/shows/vikings/",
    "schedule": {
      "time": "21:00",
      "days": [
        "Friday"
      ]
    },
    "rating": {
      "average": 8.6
    },
    "weight": 99,
    "network": {
      "id": 118,
      "name": "History",
      "country": {
        "name": "Canada",
        "code": "CA",
        "timezone": "America/Toronto"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/286/715906.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/286/715906.jpg"
    },
    "summary": "<p><b>Vikings</b> transports us to the brutal and mysterious world of Ragnar Lothbrok, a Viking warrior and farmer who yearns to explore - and raid - the distant shores across the ocean.</p>",
    "updated": 1792561518
  },
  {
    "id": 31,
    "url": "https://www.tvmaze.com/shows/31/marvels-agents-of-shield",
    "name": "Marvel's Agents of S.H.I.E.L.D.",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Action",
      "Adventure",
      "Science-Fiction"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2013-09-24",
    "ended": "2020-08-12",
    "officialSite": "http://abc.go.com/shows/marvels-agents-of-shield",
    "schedule": {
      "time": "22:00",
      "days": [
        "Wednesday"
      ]
    },
    "rating": {
      "average": 8
    },
    "weight": 99,
    "network": {
      "id": 3,
      "name": "ABC",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/486/1215694.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/486/1215694.jpg"
    },
    "summary": "<p>Phil Coulson heads an elite team of fellow agents with the worldwide law-enforcement organization known as S.H.I.E.L.D. (Strategic Homeland Intervention Enforcement and Logistics Division), as they investigate strange occurrences around the globe. Its members -- each of whom brings a specialty to the group -- work with Coulson to protect those who cannot protect themselves from extraordinary and inconceivable threats.</p>",
    "updated": 1792479769
  },
  {
    "id": 32,
    "url": "https://www.tvmaze.com/shows/32/fargo",
    "name": "Fargo",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Comedy",
      "Crime"
    ],
    "status": "To Be Determined",
    "runtime": 60,
    "averageRuntime": 67,
    "premiered": "2014-04-15",
    "ended": null,
    "officialSite": "http://www.fxnetworks.com/fargo",
    "schedule": {
      "time": "22:00",
      "days": [
        "Tuesday"
      ]
    },
    "rating": {
      "average": 8.6
    },
    "weight": 100,
    "network": {
      "id": 13,
      "name": "FX",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/487/1219631.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/487/1219631.jpg"
    },
    "summary": "<p><b>Fargo </b>is a seasonal anthology crime drama with some dark comical elements, inspired by the film <i>Fargo</i> written by the Coen brothers. Each season follows a new case and new characters, all entrenched in the trademark humor, murder and \"Minnesota nice\" that has made the film an enduring classic.</p>",
    "updated": 1795724589
  },
  {
    "id": 35,
    "url": "https://www.tvmaze.com/shows/35/the-killing",
    "name": "The Killing",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Crime",
      "Thriller"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2011-04-03",
    "ended": "2014-08-01",
    "officialSite": "http://www.amc.com/shows/the-killing",
    "schedule": {
      "time": "21:00",
      "days": [
        "Friday"
      ]
    },
    "rating": {
      "average": 8.2
    },
    "weight": 96,
    "network": {
      "id": 20,
      "name": "AMC",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/216/540157.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/216/540157.jpg"
    },
    "summary": "<p><b>The Killing</b> follows Seattle homicide detectives Stephen Holder and Sarah Linden and their work as detectives investigating murders. Sarah Linden takes cases very seriously and has issues keeping her work and family separate, as she pairs up with recovering addict Stephen Holder to solve dark murders.</p>",
    "updated": 1704794168
  },
  {
    "id": 40,
    "url": "https://www.tvmaze.com/shows/40/death-note",
    "name": "Death Note",
    "type": "Animation",
    "language": "Japanese",
    "genres": [
      "Anime",
      "Fantasy",
      "Thriller"
    ],
    "status": "Ended",
    "runtime": 30,
    "averageRuntime": 30,
    "premiered": "2006-10-03",
    "ended": "2007-06-26",
    "officialSite": "http://www.j-deathnote.com/",
    "schedule": {
      "time": "13:00",
      "days": [
        "Tuesday"
      ]
    },
    "rating": {
      "average": 8.8
    },
    "weight": 98,
    "network": {
      "id": 137,
      "name": "NTV",
      "country": {
        "name": "Japan",
        "code": "JP",
        "timezone": "Asia/Tokyo"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/499/1249019.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/499/1249019.jpg"
    },
    "summary": "<p><b>Death Note </b>is an anime series based around a manga of the same name whereby a human finds a death god's notebook. Any person's name written in this notebook will die. The main character who finds this noteboook is Light Yagami who faces off against an unfaced character named L who tries to challenge him.</p>",
    "updated": 1765767086
  },
  {
    "id": 41,
    "url": "https://www.tvmaze.com/shows/41/last-man-standing",
    "name": "Last Man Standing",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Comedy",
      "Family"
    ],
    "status": "Ended",
    "runtime": 30,
    "averageRuntime": 30,
    "premiered": "2011-10-11",
    "ended": "2021-05-20",
    "officialSite": "https://www.fox.com/last-man-standing/",
    "schedule": {
      "time": "21:30",
      "days": [
        "Thursday"
      ]
    },
    "rating": {
      "average": 7.8
    },
    "weight": 97,
    "network": {
      "id": 4,
      "name": "FOX",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/419/1049994.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/419/1049994.jpg"
    },
    "summary": "<p><b>Last Man Standing</b> follows Mike Baxter, a married father of three girls, who tries to maintain his manliness, despite being surrounded by women.</p>",
    "updated": 1749876987
  },
  {
    "id": 42,
    "url": "https://www.tvmaze.com/shows/42/sleepy-hollow",
    "name": "Sleepy Hollow",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Mystery",
      "Supernatural"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2013-09-16",
    "ended": "2017-03-31",
    "officialSite": "http://www.fox.com/sleepy-hollow",
    "schedule": {
      "time": "21:00",
      "days": [
        "Friday"
      ]
    },
    "rating": {
      "average": 7.5
    },
    "weight": 96,
    "network": {
      "id": 4,
      "name": "FOX",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/81/204166.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/81/204166.jpg"
    },
    "summary": "<p><b>Sleepy Hollow</b> is a thrilling mystery-adventure drama series spanning two and a half centuries, in which a resurrected Ichabod Crane pairs up with a present-day police lieutenant to save the enigmatic town of Sleepy Hollow--and the world--from unprecedented evil.</p>",
    "updated": 1780264802
  }
];

export const MOCK_DETAILS: TvmazeShow[] = [
  {
    "id": 82,
    "url": "https://www.tvmaze.com/shows/82/game-of-thrones",
    "name": "Game of Thrones",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Adventure",
      "Fantasy"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 61,
    "premiered": "2011-04-17",
    "ended": "2019-05-19",
    "officialSite": "http://www.hbo.com/game-of-thrones",
    "schedule": {
      "time": "21:00",
      "days": [
        "Sunday"
      ]
    },
    "rating": {
      "average": 8.9
    },
    "weight": 100,
    "network": {
      "id": 8,
      "name": "HBO",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/498/1245274.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/498/1245274.jpg"
    },
    "summary": "<p>Based on the bestselling book series <i>A Song of Ice and Fire</i> by George R.R. Martin, this sprawling new HBO drama is set in a world where summers span decades and winters can last a lifetime. From the scheming south and the savage eastern lands, to the frozen north and ancient Wall that protects the realm from the mysterious darkness beyond, the powerful families of the Seven Kingdoms are locked in a battle for the Iron Throne. This is a story of duplicity and treachery, nobility and honor, conquest and triumph. In the <b>Game of Thrones</b>, you either win or you die.</p>",
    "updated": 1787682562,
    "_embedded": {
      "cast": [
        {
          "person": {
            "id": 14072,
            "name": "Peter Dinklage",
            "url": "https://www.tvmaze.com/people/14072/peter-dinklage",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/593/1483516.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/593/1483516.jpg"
            }
          },
          "character": {
            "id": 15604,
            "name": "Tyrion Lannister",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/607/1519071.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/607/1519071.jpg"
            }
          }
        },
        {
          "person": {
            "id": 14075,
            "name": "Kit Harington",
            "url": "https://www.tvmaze.com/people/14075/kit-harington",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/1/3229.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/1/3229.jpg"
            }
          },
          "character": {
            "id": 15607,
            "name": "Jon Snow",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/63/158800.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/63/158800.jpg"
            }
          }
        },
        {
          "person": {
            "id": 14076,
            "name": "Lena Headey",
            "url": "https://www.tvmaze.com/people/14076/lena-headey",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/458/1145115.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/458/1145115.jpg"
            }
          },
          "character": {
            "id": 15608,
            "name": "Queen Cersei Lannister",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/607/1519051.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/607/1519051.jpg"
            }
          }
        },
        {
          "person": {
            "id": 14079,
            "name": "Emilia Clarke",
            "url": "https://www.tvmaze.com/people/14079/emilia-clarke",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/460/1150100.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/460/1150100.jpg"
            }
          },
          "character": {
            "id": 15611,
            "name": "Daenerys Targaryen",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/567/1418483.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/567/1418483.jpg"
            }
          }
        },
        {
          "person": {
            "id": 14080,
            "name": "Sophie Turner",
            "url": "https://www.tvmaze.com/people/14080/sophie-turner",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/82/205626.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/82/205626.jpg"
            }
          },
          "character": {
            "id": 15612,
            "name": "Sansa Stark",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/607/1519103.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/607/1519103.jpg"
            }
          }
        },
        {
          "person": {
            "id": 14081,
            "name": "Maisie Williams",
            "url": "https://www.tvmaze.com/people/14081/maisie-williams",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/282/706106.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/282/706106.jpg"
            }
          },
          "character": {
            "id": 15613,
            "name": "Arya Stark",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/607/1519122.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/607/1519122.jpg"
            }
          }
        },
        {
          "person": {
            "id": 14070,
            "name": "Nikolaj Coster-Waldau",
            "url": "https://www.tvmaze.com/people/14070/nikolaj-coster-waldau",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/62/155678.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/62/155678.jpg"
            }
          },
          "character": {
            "id": 15602,
            "name": "Ser Jaime Lannister",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/64/162190.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/64/162190.jpg"
            }
          }
        },
        {
          "person": {
            "id": 14074,
            "name": "Iain Glen",
            "url": "https://www.tvmaze.com/people/14074/iain-glen",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/1/3233.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/1/3233.jpg"
            }
          },
          "character": {
            "id": 15606,
            "name": "Ser Jorah Mormont",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/1457.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/1457.jpg"
            }
          }
        },
        {
          "person": {
            "id": 14069,
            "name": "Alfie Allen",
            "url": "https://www.tvmaze.com/people/14069/alfie-allen",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/607/1519914.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/607/1519914.jpg"
            }
          },
          "character": {
            "id": 15600,
            "name": "Theon Greyjoy",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/607/1519209.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/607/1519209.jpg"
            }
          }
        },
        {
          "person": {
            "id": 14090,
            "name": "John Bradley",
            "url": "https://www.tvmaze.com/people/14090/john-bradley",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/1/3242.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/1/3242.jpg"
            }
          },
          "character": {
            "id": 15623,
            "name": "Samwell Tarly",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/591.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/591.jpg"
            }
          }
        },
        {
          "person": {
            "id": 14085,
            "name": "Conleth Hill",
            "url": "https://www.tvmaze.com/people/14085/conleth-hill",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/419/1049950.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/419/1049950.jpg"
            }
          },
          "character": {
            "id": 15617,
            "name": "Lord Varys",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/596.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/596.jpg"
            }
          }
        },
        {
          "person": {
            "id": 14083,
            "name": "Aidan Gillen",
            "url": "https://www.tvmaze.com/people/14083/aidan-gillen",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/622/1555082.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/622/1555082.jpg"
            }
          },
          "character": {
            "id": 15615,
            "name": "Petyr \"Littlefinger\" Baelish",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/607/1519223.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/607/1519223.jpg"
            }
          }
        },
        {
          "person": {
            "id": 14086,
            "name": "Gwendoline Christie",
            "url": "https://www.tvmaze.com/people/14086/gwendoline-christie",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/418/1046433.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/418/1046433.jpg"
            }
          },
          "character": {
            "id": 15618,
            "name": "Brienne of Tarth",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/593.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/593.jpg"
            }
          }
        },
        {
          "person": {
            "id": 14092,
            "name": "Liam Cunningham",
            "url": "https://www.tvmaze.com/people/14092/liam-cunningham",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/1/3260.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/1/3260.jpg"
            }
          },
          "character": {
            "id": 15625,
            "name": "Davos Seaworth",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/594.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/594.jpg"
            }
          }
        }
      ],
      "episodes": [
        {
          "id": 4952,
          "url": "https://www.tvmaze.com/episodes/4952/game-of-thrones-1x01-winter-is-coming",
          "name": "Winter is Coming",
          "season": 1,
          "number": 1,
          "type": "regular",
          "airdate": "2011-04-17",
          "airtime": "21:00",
          "airstamp": "2011-04-18T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195111.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195111.jpg"
          },
          "summary": "<p>Lord Eddard Stark, ruler of the North, is summoned to court by his old friend, King Robert Baratheon, to serve as the King's Hand. Eddard reluctantly agrees after learning of a possible threat to the King's life. Eddard's bastard son Jon Snow must make a painful decision about his own future, while in the distant east Viserys Targaryen plots to reclaim his father's throne, usurped by Robert, by selling his sister in marriage.</p>"
        },
        {
          "id": 4953,
          "url": "https://www.tvmaze.com/episodes/4953/game-of-thrones-1x02-the-kingsroad",
          "name": "The Kingsroad",
          "season": 1,
          "number": 2,
          "type": "regular",
          "airdate": "2011-04-24",
          "airtime": "21:00",
          "airstamp": "2011-04-25T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195110.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195110.jpg"
          },
          "summary": "<p>An incident on the Kingsroad threatens Eddard and Robert's friendship. Jon and Tyrion travel to the Wall, where they discover that the reality of the Night's Watch may not match the heroic image of it.</p>"
        },
        {
          "id": 4954,
          "url": "https://www.tvmaze.com/episodes/4954/game-of-thrones-1x03-lord-snow",
          "name": "Lord Snow",
          "season": 1,
          "number": 3,
          "type": "regular",
          "airdate": "2011-05-01",
          "airtime": "21:00",
          "airstamp": "2011-05-02T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195109.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195109.jpg"
          },
          "summary": "<p>Jon Snow attempts to find his place amongst the Night's Watch. Eddard and his daughters arrive at King's Landing.</p>"
        },
        {
          "id": 4955,
          "url": "https://www.tvmaze.com/episodes/4955/game-of-thrones-1x04-cripples-bastards-and-broken-things",
          "name": "Cripples, Bastards, and Broken Things",
          "season": 1,
          "number": 4,
          "type": "regular",
          "airdate": "2011-05-08",
          "airtime": "21:00",
          "airstamp": "2011-05-09T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195107.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195107.jpg"
          },
          "summary": "<p>Tyrion stops at Winterfell on his way home and gets a frosty reception from Robb Stark. Eddard's investigation into the death of his predecessor gets underway.</p>"
        },
        {
          "id": 4956,
          "url": "https://www.tvmaze.com/episodes/4956/game-of-thrones-1x05-the-wolf-and-the-lion",
          "name": "The Wolf and the Lion",
          "season": 1,
          "number": 5,
          "type": "regular",
          "airdate": "2011-05-15",
          "airtime": "21:00",
          "airstamp": "2011-05-16T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.5
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195106.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195106.jpg"
          },
          "summary": "<p>Catelyn's actions on the road have repercussions for Eddard. Tyrion enjoys the dubious hospitality of the Eyrie.</p>"
        },
        {
          "id": 4957,
          "url": "https://www.tvmaze.com/episodes/4957/game-of-thrones-1x06-a-golden-crown",
          "name": "A Golden Crown",
          "season": 1,
          "number": 6,
          "type": "regular",
          "airdate": "2011-05-22",
          "airtime": "21:00",
          "airstamp": "2011-05-23T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.6
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195105.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195105.jpg"
          },
          "summary": "<p>Viserys is increasingly frustrated by the lack of progress towards gaining his crown.</p>"
        },
        {
          "id": 4958,
          "url": "https://www.tvmaze.com/episodes/4958/game-of-thrones-1x07-you-win-or-you-die",
          "name": "You Win or You Die",
          "season": 1,
          "number": 7,
          "type": "regular",
          "airdate": "2011-05-29",
          "airtime": "21:00",
          "airstamp": "2011-05-30T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195104.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195104.jpg"
          },
          "summary": "<p>Eddard's investigations in King's Landing reach a climax and a dark secret is revealed.</p>"
        },
        {
          "id": 4959,
          "url": "https://www.tvmaze.com/episodes/4959/game-of-thrones-1x08-the-pointy-end",
          "name": "The Pointy End",
          "season": 1,
          "number": 8,
          "type": "regular",
          "airdate": "2011-06-05",
          "airtime": "21:00",
          "airstamp": "2011-06-06T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195097.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195097.jpg"
          },
          "summary": "<p>Tyrion joins his father's army with unexpected allies. Events in King's Landing take a turn for the worse as Arya's lessons are put to the test.</p>"
        },
        {
          "id": 4960,
          "url": "https://www.tvmaze.com/episodes/4960/game-of-thrones-1x09-baelor",
          "name": "Baelor",
          "season": 1,
          "number": 9,
          "type": "regular",
          "airdate": "2011-06-12",
          "airtime": "21:00",
          "airstamp": "2011-06-13T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195099.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195099.jpg"
          },
          "summary": "<p>Catelyn must negotiate with the irascible Lord Walder Frey.</p>"
        },
        {
          "id": 4961,
          "url": "https://www.tvmaze.com/episodes/4961/game-of-thrones-1x10-fire-and-blood",
          "name": "Fire and Blood",
          "season": 1,
          "number": 10,
          "type": "regular",
          "airdate": "2011-06-19",
          "airtime": "21:00",
          "airstamp": "2011-06-20T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195102.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195102.jpg"
          },
          "summary": "<p>Daenerys must realize her destiny. Jaime finds himself in an unfamiliar predicament.</p>"
        },
        {
          "id": 4962,
          "url": "https://www.tvmaze.com/episodes/4962/game-of-thrones-2x01-the-north-remembers",
          "name": "The North Remembers",
          "season": 2,
          "number": 1,
          "type": "regular",
          "airdate": "2012-04-01",
          "airtime": "21:00",
          "airstamp": "2012-04-02T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195118.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195118.jpg"
          },
          "summary": "<p>War grips the continent of Westeros. As Tyrion Lannister tries to take his strong-willed nephew in hand in King's Landing, Stannis Baratheon launches his own campaign to take the Iron Throne with the help of a mysterious priestess. In the east, Daenerys must lead her retinue through a desolate wasteland whilst beyond the Wall the Night's Watch seeks the aid of a wildling.</p>"
        },
        {
          "id": 4963,
          "url": "https://www.tvmaze.com/episodes/4963/game-of-thrones-2x02-the-night-lands",
          "name": "The Night Lands",
          "season": 2,
          "number": 2,
          "type": "regular",
          "airdate": "2012-04-08",
          "airtime": "21:00",
          "airstamp": "2012-04-09T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195119.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195119.jpg"
          },
          "summary": "<p>Stannis uses Ser Davos to seek out new allies for his war with the Lannisters. On the road north, Arya confides in Gendry. Robb Stark sends Theon Greyjoy to win an alliance with his father and the fierce warriors of the Iron Islands. Cersei and Tyrion clash on how to rule in King's Landing.</p>"
        },
        {
          "id": 4964,
          "url": "https://www.tvmaze.com/episodes/4964/game-of-thrones-2x03-what-is-dead-may-never-die",
          "name": "What is Dead May Never Die",
          "season": 2,
          "number": 3,
          "type": "regular",
          "airdate": "2012-04-15",
          "airtime": "21:00",
          "airstamp": "2012-04-16T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195120.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195120.jpg"
          },
          "summary": "<p>Catelyn Stark treats with King Renly in the hope of winning an alliance. Tyrion undertakes a complex plan in King's Landing to expose an enemy. At Winterfell, Bran's dreams continue to trouble him.</p>"
        },
        {
          "id": 4965,
          "url": "https://www.tvmaze.com/episodes/4965/game-of-thrones-2x04-garden-of-bones",
          "name": "Garden of Bones",
          "season": 2,
          "number": 4,
          "type": "regular",
          "airdate": "2012-04-22",
          "airtime": "21:00",
          "airstamp": "2012-04-23T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195121.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195121.jpg"
          },
          "summary": "<p>Tyrion attempts to restrain Joffrey's cruelty. Catelyn attempts to broker a peace between Stannis and Renly. Daenerys and her followers arrive at the great city of Qarth and hope to find refuge there. Arya and Gendry arrive at Harrenhal, a great castle now under Lannister occupation.</p>"
        },
        {
          "id": 4966,
          "url": "https://www.tvmaze.com/episodes/4966/game-of-thrones-2x05-the-ghost-of-harrenhal",
          "name": "The Ghost of Harrenhal",
          "season": 2,
          "number": 5,
          "type": "regular",
          "airdate": "2012-04-29",
          "airtime": "21:00",
          "airstamp": "2012-04-30T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195122.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195122.jpg"
          },
          "summary": "<p>Confusion rages in the Stormlands in the wake of a devastating reversal. Catelyn must flee with a new ally, whilst Littlefinger sees an opportunity in the chaos. Theon seeks to prove himself to his father in battle. Arya receives a promise from the enigmatic Jaqen H'ghar. The Night's Watch arrives at the Fist of the First Men. Daenerys Targaryen receives a marriage proposal.</p>"
        },
        {
          "id": 4967,
          "url": "https://www.tvmaze.com/episodes/4967/game-of-thrones-2x06-the-old-gods-and-the-new",
          "name": "The Old Gods and the New",
          "season": 2,
          "number": 6,
          "type": "regular",
          "airdate": "2012-05-06",
          "airtime": "21:00",
          "airstamp": "2012-05-07T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195123.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195123.jpg"
          },
          "summary": "<p>Arya has a surprise visitor; Dany vows to take what is hers; Joffrey meets his subjects; Qhorin gives Jon a chance to prove himself.</p>"
        },
        {
          "id": 4968,
          "url": "https://www.tvmaze.com/episodes/4968/game-of-thrones-2x07-a-man-without-honor",
          "name": "A Man Without Honor",
          "season": 2,
          "number": 7,
          "type": "regular",
          "airdate": "2012-05-13",
          "airtime": "21:00",
          "airstamp": "2012-05-14T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195125.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195125.jpg"
          },
          "summary": "<p>Jaime meets a relative; Theon hunts; Dany receives an invitation.</p>"
        },
        {
          "id": 4969,
          "url": "https://www.tvmaze.com/episodes/4969/game-of-thrones-2x08-the-prince-of-winterfell",
          "name": "The Prince of Winterfell",
          "season": 2,
          "number": 8,
          "type": "regular",
          "airdate": "2012-05-20",
          "airtime": "21:00",
          "airstamp": "2012-05-21T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.3
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195126.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195126.jpg"
          },
          "summary": "<p>Theon holds the fort; Arya calls in her debt with Jaqen; Robb is betrayed; Stannis and Davos approach their destination.</p>"
        },
        {
          "id": 4970,
          "url": "https://www.tvmaze.com/episodes/4970/game-of-thrones-2x09-blackwater",
          "name": "Blackwater",
          "season": 2,
          "number": 9,
          "type": "regular",
          "airdate": "2012-05-27",
          "airtime": "21:00",
          "airstamp": "2012-05-28T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 9.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195127.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195127.jpg"
          },
          "summary": "<p>A massive battle rages for control of King's Landing and the Iron Throne.</p>"
        },
        {
          "id": 4971,
          "url": "https://www.tvmaze.com/episodes/4971/game-of-thrones-2x10-valar-morghulis",
          "name": "Valar Morghulis",
          "season": 2,
          "number": 10,
          "type": "regular",
          "airdate": "2012-06-03",
          "airtime": "21:00",
          "airstamp": "2012-06-04T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195128.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195128.jpg"
          },
          "summary": "<p>Tyrion awakens to a changed situation. King Joffrey doles out rewards to his subjects. As Theon stirs his men to action, Luwin offers some final advice. Brienne silences Jaime; Arya receives a gift from Jaqen; Dany goes to a strange place; Jon proves himself to Qhorin.</p>"
        },
        {
          "id": 4972,
          "url": "https://www.tvmaze.com/episodes/4972/game-of-thrones-3x01-valar-dohaeris",
          "name": "Valar Dohaeris",
          "season": 3,
          "number": 1,
          "type": "regular",
          "airdate": "2013-03-31",
          "airtime": "21:00",
          "airstamp": "2013-04-01T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195037.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195037.jpg"
          },
          "summary": "<p> </p><p>Jon is brought before Mance Rayder, the King Beyond the Wall, while the Night's Watch survivors retreat south. In King's Landing, Tyrion asks for his reward. Littlefinger offers Sansa a way out. Cersei hosts a dinner for the royal family. Daenerys sails into Slaver's Bay.</p>"
        },
        {
          "id": 4973,
          "url": "https://www.tvmaze.com/episodes/4973/game-of-thrones-3x02-dark-wings-dark-words",
          "name": "Dark Wings, Dark Words",
          "season": 3,
          "number": 2,
          "type": "regular",
          "airdate": "2013-04-07",
          "airtime": "21:00",
          "airstamp": "2013-04-08T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195038.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195038.jpg"
          },
          "summary": "<p>Sansa says too much. Shae asks Tyrion for a favor. Jaime finds a way to pass the time. Arya runs into the Brotherhood Without Banners.</p>"
        },
        {
          "id": 4974,
          "url": "https://www.tvmaze.com/episodes/4974/game-of-thrones-3x03-walk-of-punishment",
          "name": "Walk of Punishment",
          "season": 3,
          "number": 3,
          "type": "regular",
          "airdate": "2013-04-14",
          "airtime": "21:00",
          "airstamp": "2013-04-15T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.3
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195039.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195039.jpg"
          },
          "summary": "<p>Tyrion shoulders new responsibilities. Jon is taken to the Fist of the First Men. Daenerys meets with the slavers. Jaime strikes a deal with his captors.</p>"
        },
        {
          "id": 4975,
          "url": "https://www.tvmaze.com/episodes/4975/game-of-thrones-3x04-and-now-his-watch-is-ended",
          "name": "And Now His Watch is Ended",
          "season": 3,
          "number": 4,
          "type": "regular",
          "airdate": "2013-04-21",
          "airtime": "21:00",
          "airstamp": "2013-04-22T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195040.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195040.jpg"
          },
          "summary": "<p>The Night's Watch takes stock. Varys meets his better. Arya is taken to the commander of the Brotherhood. Daenerys exchanges a chain for a Whip.</p>"
        },
        {
          "id": 4976,
          "url": "https://www.tvmaze.com/episodes/4976/game-of-thrones-3x05-kissed-by-fire",
          "name": "Kissed by Fire",
          "season": 3,
          "number": 5,
          "type": "regular",
          "airdate": "2013-04-28",
          "airtime": "21:00",
          "airstamp": "2013-04-29T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.7
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195041.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195041.jpg"
          },
          "summary": "<p>The Hound is judged by the gods; Jaime is judged by men. Jon proves himself; Robb is betrayed. Tyrion learns the cost of weddings.</p>"
        },
        {
          "id": 4977,
          "url": "https://www.tvmaze.com/episodes/4977/game-of-thrones-3x06-the-climb",
          "name": "The Climb",
          "season": 3,
          "number": 6,
          "type": "regular",
          "airdate": "2013-05-05",
          "airtime": "21:00",
          "airstamp": "2013-05-06T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.3
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195042.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195042.jpg"
          },
          "summary": "<p>Tywin plans strategic unions for the Lannisters. Melisandre visits the Riverlands. Robb weighs a compromise to repair his alliance with House Frey. Roose Bolton decides what to do with Jaime Lannister. Jon, Ygritte and the Wildlings face a daunting climb.</p>"
        },
        {
          "id": 4978,
          "url": "https://www.tvmaze.com/episodes/4978/game-of-thrones-3x07-the-bear-and-the-maiden-fair",
          "name": "The Bear and the Maiden Fair",
          "season": 3,
          "number": 7,
          "type": "regular",
          "airdate": "2013-05-12",
          "airtime": "21:00",
          "airstamp": "2013-05-13T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195043.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195043.jpg"
          },
          "summary": "<p>Daenerys exchanges gifts with a slave lord outside Yunkai. As Sansa frets about her prospects, Shae chafes at Tyrion's new situation. Tywin counsels the king, and Melisandre reveals a secret to Gendry. Brienne faces a formidable foe in Harrenhal.</p>"
        },
        {
          "id": 4979,
          "url": "https://www.tvmaze.com/episodes/4979/game-of-thrones-3x08-second-sons",
          "name": "Second Sons",
          "season": 3,
          "number": 8,
          "type": "regular",
          "airdate": "2013-05-19",
          "airtime": "21:00",
          "airstamp": "2013-05-20T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.6
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195044.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195044.jpg"
          },
          "summary": "<p>King's Landing hosts a wedding, and Tyrion and Sansa spend the night together. Daenerys meets the Titan's Bastard. Davos demands proof from Melisandre. Sam and Gilly meet an older Gentleman.</p>"
        },
        {
          "id": 4980,
          "url": "https://www.tvmaze.com/episodes/4980/game-of-thrones-3x09-the-rains-of-castamere",
          "name": "The Rains of Castamere",
          "season": 3,
          "number": 9,
          "type": "regular",
          "airdate": "2013-06-02",
          "airtime": "21:00",
          "airstamp": "2013-06-03T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 9.1
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195045.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195045.jpg"
          },
          "summary": "<p>Robb presents himself to Walder Frey, and Edmure meets his bride. Jon faces his harshest test yet. Bran discovers a new gift. Daario and Jorah debate how to take Yunkai. House Frey joins with House Tully.</p>"
        },
        {
          "id": 4981,
          "url": "https://www.tvmaze.com/episodes/4981/game-of-thrones-3x10-mhysa",
          "name": "Mhysa",
          "season": 3,
          "number": 10,
          "type": "regular",
          "airdate": "2013-06-09",
          "airtime": "21:00",
          "airstamp": "2013-06-10T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195047.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195047.jpg"
          },
          "summary": "<p>Joffrey challenges Tywin. Bran tells a ghost story. In Dragonstone, mercy comes from strange quarters. Daenerys waits to see if she is a conqueror or a liberator.</p>"
        },
        {
          "id": 4982,
          "url": "https://www.tvmaze.com/episodes/4982/game-of-thrones-4x01-two-swords",
          "name": "Two Swords",
          "season": 4,
          "number": 1,
          "type": "regular",
          "airdate": "2014-04-06",
          "airtime": "21:00",
          "airstamp": "2014-04-07T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195069.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195069.jpg"
          },
          "summary": "<p>Tyrion welcomes a guest to King's Landing. At Castle Black, Jon Snow finds himself unwelcome. Dany is pointed to Meereen, the mother of all slave cities. Arya runs into an old friend.</p>"
        },
        {
          "id": 4983,
          "url": "https://www.tvmaze.com/episodes/4983/game-of-thrones-4x02-the-lion-and-the-rose",
          "name": "The Lion and the Rose",
          "season": 4,
          "number": 2,
          "type": "regular",
          "airdate": "2014-04-13",
          "airtime": "21:00",
          "airstamp": "2014-04-14T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195070.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195070.jpg"
          },
          "summary": "<p>Tyrion lends Jaime a hand. Joffrey and Margaery host a breakfast. At Dragonstone, Stannis loses patience with Davos. Ramsay finds a purpose for his pet. North of the Wall, Bran sees where they must go.</p>"
        },
        {
          "id": 4984,
          "url": "https://www.tvmaze.com/episodes/4984/game-of-thrones-4x03-breaker-of-chains",
          "name": "Breaker of Chains",
          "season": 4,
          "number": 3,
          "type": "regular",
          "airdate": "2014-04-20",
          "airtime": "21:00",
          "airstamp": "2014-04-21T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195071.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195071.jpg"
          },
          "summary": "<p>Tyrion ponders his options. Tywin extends an olive branch. Sam realizes Castle Black isn't safe, and Jon proposes a bold plan. The Hound teaches Arya the way things are. Dany chooses her Champion.</p>"
        },
        {
          "id": 4985,
          "url": "https://www.tvmaze.com/episodes/4985/game-of-thrones-4x04-oathkeeper",
          "name": "Oathkeeper",
          "season": 4,
          "number": 4,
          "type": "regular",
          "airdate": "2014-04-27",
          "airtime": "21:00",
          "airstamp": "2014-04-28T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195072.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195072.jpg"
          },
          "summary": "<p>Dany balances justice and mercy. Jaime tasks Brienne with his honor. Jon secures volunteers while Bran, Jojen, Meera and Hodor stumble on shelter.</p>"
        },
        {
          "id": 4986,
          "url": "https://www.tvmaze.com/episodes/4986/game-of-thrones-4x05-first-of-his-name",
          "name": "First of His Name",
          "season": 4,
          "number": 5,
          "type": "regular",
          "airdate": "2014-05-04",
          "airtime": "21:00",
          "airstamp": "2014-05-05T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195073.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195073.jpg"
          },
          "summary": "<p>Cersei and Tywin plot the Crown's next move. Dany discusses future plans. Jon embarks on a new mission.</p>"
        },
        {
          "id": 4987,
          "url": "https://www.tvmaze.com/episodes/4987/game-of-thrones-4x06-the-laws-of-gods-and-men",
          "name": "The Laws of Gods and Men",
          "season": 4,
          "number": 6,
          "type": "regular",
          "airdate": "2014-05-11",
          "airtime": "21:00",
          "airstamp": "2014-05-12T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.4
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195075.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195075.jpg"
          },
          "summary": "<p>Stannis and Davos set sail with a new strategy. Dany meets with supplicants. Tyrion faces down his father in the throne room.</p>"
        },
        {
          "id": 4988,
          "url": "https://www.tvmaze.com/episodes/4988/game-of-thrones-4x07-mockingbird",
          "name": "Mockingbird",
          "season": 4,
          "number": 7,
          "type": "regular",
          "airdate": "2014-05-18",
          "airtime": "21:00",
          "airstamp": "2014-05-19T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195076.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195076.jpg"
          },
          "summary": "<p>Tyrion enlists an unlikely ally. Daario entreats Dany to allow him to do what he does best. Jon's warnings about the Wall's vulnerability fall on deaf ears. Brienne follows a new lead on the road with Pod.</p>"
        },
        {
          "id": 4989,
          "url": "https://www.tvmaze.com/episodes/4989/game-of-thrones-4x08-the-mountain-and-the-viper",
          "name": "The Mountain and the Viper",
          "season": 4,
          "number": 8,
          "type": "regular",
          "airdate": "2014-06-01",
          "airtime": "21:00",
          "airstamp": "2014-06-02T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195077.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195077.jpg"
          },
          "summary": "<p>Mole's Town receives unexpected visitors. Littlefinger's motives are questioned. Ramsay attempts to prove himself to his father. Tyrion's fate is decided.</p>"
        },
        {
          "id": 4990,
          "url": "https://www.tvmaze.com/episodes/4990/game-of-thrones-4x09-the-watchers-on-the-wall",
          "name": "The Watchers on the Wall",
          "season": 4,
          "number": 9,
          "type": "regular",
          "airdate": "2014-06-08",
          "airtime": "21:00",
          "airstamp": "2014-06-09T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.7
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195078.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195078.jpg"
          },
          "summary": "<p>Jon Snow and the rest of the Night's Watch face the biggest challenge to the Wall yet.</p>"
        },
        {
          "id": 4991,
          "url": "https://www.tvmaze.com/episodes/4991/game-of-thrones-4x10-the-children",
          "name": "The Children",
          "season": 4,
          "number": 10,
          "type": "regular",
          "airdate": "2014-06-15",
          "airtime": "21:00",
          "airstamp": "2014-06-16T01:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.3
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/478/1195079.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/478/1195079.jpg"
          },
          "summary": "<p>An unexpected arrival north of the Wall changes circumstances. Dany is forced to face harsh realities. Bran learns more of his destiny. Tyrion sees the truth of his situation.</p>"
        }
      ],
      "images": [
        {
          "id": 581,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/0/581.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/0/581.jpg"
            }
          }
        },
        {
          "id": 104271,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/42/105372.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/42/105372.jpg"
            }
          }
        },
        {
          "id": 104272,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/42/105373.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/42/105373.jpg"
            }
          }
        },
        {
          "id": 104274,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/42/105375.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/42/105375.jpg"
            }
          }
        },
        {
          "id": 104275,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/42/105376.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/42/105376.jpg"
            }
          }
        },
        {
          "id": 104276,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/42/105377.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/42/105377.jpg"
            }
          }
        },
        {
          "id": 104277,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/42/105378.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/42/105378.jpg"
            }
          }
        },
        {
          "id": 104278,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/42/105379.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/42/105379.jpg"
            }
          }
        },
        {
          "id": 104279,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/42/105380.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/42/105380.jpg"
            }
          }
        },
        {
          "id": 104280,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/42/105381.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/42/105381.jpg"
            }
          }
        },
        {
          "id": 104281,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/42/105382.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/42/105382.jpg"
            }
          }
        },
        {
          "id": 104282,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/42/105383.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/42/105383.jpg"
            }
          }
        }
      ]
    }
  },
  {
    "id": 169,
    "url": "https://www.tvmaze.com/shows/169/breaking-bad",
    "name": "Breaking Bad",
    "type": "Scripted",
    "language": "English",
    "genres": [
      "Drama",
      "Crime",
      "Thriller"
    ],
    "status": "Ended",
    "runtime": 60,
    "averageRuntime": 60,
    "premiered": "2008-01-20",
    "ended": "2019-10-11",
    "officialSite": "http://www.amc.com/shows/breaking-bad",
    "schedule": {
      "time": "22:00",
      "days": [
        "Sunday"
      ]
    },
    "rating": {
      "average": 9.2
    },
    "weight": 100,
    "network": {
      "id": 20,
      "name": "AMC",
      "country": {
        "name": "United States",
        "code": "US",
        "timezone": "America/New_York"
      }
    },
    "webChannel": null,
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/501/1253519.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/501/1253519.jpg"
    },
    "summary": "<p><b>Breaking Bad</b> follows protagonist Walter White, a chemistry teacher who lives in New Mexico with his wife and teenage son who has cerebral palsy. White is diagnosed with Stage III cancer and given a prognosis of two years left to live. With a new sense of fearlessness based on his medical prognosis, and a desire to secure his family's financial security, White chooses to enter a dangerous world of drugs and crime and ascends to power in this world. The series explores how a fatal diagnosis such as White's releases a typical man from the daily concerns and constraints of normal society and follows his transformation from mild family man to a kingpin of the drug trade.</p>",
    "updated": 1792795009,
    "_embedded": {
      "cast": [
        {
          "person": {
            "id": 14245,
            "name": "Bryan Cranston",
            "url": "https://www.tvmaze.com/people/14245/bryan-cranston",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/195/488839.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/195/488839.jpg"
            }
          },
          "character": {
            "id": 45529,
            "name": "Walter White",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/2404.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/2404.jpg"
            }
          }
        },
        {
          "person": {
            "id": 12328,
            "name": "Aaron Paul",
            "url": "https://www.tvmaze.com/people/12328/aaron-paul",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/264/660079.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/264/660079.jpg"
            }
          },
          "character": {
            "id": 45531,
            "name": "Jesse Pinkman",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/2408.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/2408.jpg"
            }
          }
        },
        {
          "person": {
            "id": 11207,
            "name": "Anna Gunn",
            "url": "https://www.tvmaze.com/people/11207/anna-gunn",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/2/6596.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/2/6596.jpg"
            }
          },
          "character": {
            "id": 45530,
            "name": "Skyler White",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/2409.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/2409.jpg"
            }
          }
        },
        {
          "person": {
            "id": 31023,
            "name": "RJ Mitte",
            "url": "https://www.tvmaze.com/people/31023/rj-mitte",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/3/8601.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/3/8601.jpg"
            }
          },
          "character": {
            "id": 45534,
            "name": "Walter White Jr.",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/2405.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/2405.jpg"
            }
          }
        },
        {
          "person": {
            "id": 9,
            "name": "Dean Norris",
            "url": "https://www.tvmaze.com/people/9/dean-norris",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/461/1154757.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/461/1154757.jpg"
            }
          },
          "character": {
            "id": 45532,
            "name": "Hank Schrader",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/2407.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/2407.jpg"
            }
          }
        },
        {
          "person": {
            "id": 8507,
            "name": "Betsy Brandt",
            "url": "https://www.tvmaze.com/people/8507/betsy-brandt",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/3/8600.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/3/8600.jpg"
            }
          },
          "character": {
            "id": 45533,
            "name": "Marie Schrader",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/2406.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/2406.jpg"
            }
          }
        },
        {
          "person": {
            "id": 21268,
            "name": "Bob Odenkirk",
            "url": "https://www.tvmaze.com/people/21268/bob-odenkirk",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/54/136764.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/54/136764.jpg"
            }
          },
          "character": {
            "id": 45535,
            "name": "Saul Goodman",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/2403.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/2403.jpg"
            }
          }
        },
        {
          "person": {
            "id": 12153,
            "name": "Jonathan Banks",
            "url": "https://www.tvmaze.com/people/12153/jonathan-banks",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/2/5737.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/2/5737.jpg"
            }
          },
          "character": {
            "id": 45537,
            "name": "Michael 'Mike' Ehrmantraut",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/2401.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/2401.jpg"
            }
          }
        },
        {
          "person": {
            "id": 2955,
            "name": "Giancarlo Esposito",
            "url": "https://www.tvmaze.com/people/2955/giancarlo-esposito",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/458/1145127.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/458/1145127.jpg"
            }
          },
          "character": {
            "id": 45536,
            "name": "Gustavo 'Gus' Fring",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/2402.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/2402.jpg"
            }
          }
        },
        {
          "person": {
            "id": 8813,
            "name": "Jesse Plemons",
            "url": "https://www.tvmaze.com/people/8813/jesse-plemons",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/137/343720.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/137/343720.jpg"
            }
          },
          "character": {
            "id": 45539,
            "name": "Todd Alquist",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/2411.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/2411.jpg"
            }
          }
        },
        {
          "person": {
            "id": 31024,
            "name": "Laura Fraser",
            "url": "https://www.tvmaze.com/people/31024/laura-fraser",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/255/637831.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/255/637831.jpg"
            }
          },
          "character": {
            "id": 45538,
            "name": "Lydia Rodarte-Quayle",
            "image": {
              "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/0/2410.jpg",
              "original": "https://static.tvmaze.com/uploads/images/original_untouched/0/2410.jpg"
            }
          }
        }
      ],
      "episodes": [
        {
          "id": 12192,
          "url": "https://www.tvmaze.com/episodes/12192/breaking-bad-1x01-pilot",
          "name": "Pilot",
          "season": 1,
          "number": 1,
          "type": "regular",
          "airdate": "2008-01-20",
          "airtime": "22:00",
          "airstamp": "2008-01-21T03:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.3
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012681.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012681.jpg"
          },
          "summary": "<p>A high-school chemistry teacher (Bryan Cranston) is diagnosed with a deadly cancer, so he puts his expertise to use and teams with an ex-student (Aaron Paul) to manufacture top-grade crystal meth in hopes of providing for his family after he's gone.</p>"
        },
        {
          "id": 12193,
          "url": "https://www.tvmaze.com/episodes/12193/breaking-bad-1x02-cats-in-the-bag",
          "name": "Cat's in the Bag...",
          "season": 1,
          "number": 2,
          "type": "regular",
          "airdate": "2008-01-27",
          "airtime": "22:00",
          "airstamp": "2008-01-28T03:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012682.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012682.jpg"
          },
          "summary": "<p>After the accident in the desert, Walter and Jesse need to dispose of the unfortunate mess in their rolling lab of an RV, and Skyler begins to suspect that Walter and Jesse are involved in some mysterious goings-on.</p>"
        },
        {
          "id": 12194,
          "url": "https://www.tvmaze.com/episodes/12194/breaking-bad-1x03-and-the-bags-in-the-river",
          "name": "...and the Bag's in the River",
          "season": 1,
          "number": 3,
          "type": "regular",
          "airdate": "2008-02-10",
          "airtime": "22:00",
          "airstamp": "2008-02-11T03:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.1
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012683.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012683.jpg"
          },
          "summary": "<p>Walter and Jesse fight about the latter's drug use, so he leaves, forcing Walter to deal with their captive, Krazy-8 (Max Arciniega); Hank uses scared-straight tactics with Walter Jr. when his aunt suspects he's smoking pot; Skyler is furious when Walter stays away from home.</p>"
        },
        {
          "id": 12195,
          "url": "https://www.tvmaze.com/episodes/12195/breaking-bad-1x04-cancer-man",
          "name": "Cancer Man",
          "season": 1,
          "number": 4,
          "type": "regular",
          "airdate": "2008-02-17",
          "airtime": "22:00",
          "airstamp": "2008-02-18T03:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.6
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012684.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012684.jpg"
          },
          "summary": "<p>Walter announces to the family that he has cancer; the DEA believes there is a new big-time player in the Albuquerque drug business; a depressed Walter takes his anger out on a worthy recipient; Jesse pays a surprise visit to his parents' house.</p>"
        },
        {
          "id": 12196,
          "url": "https://www.tvmaze.com/episodes/12196/breaking-bad-1x05-gray-matter",
          "name": "Gray Matter",
          "season": 1,
          "number": 5,
          "type": "regular",
          "airdate": "2008-02-24",
          "airtime": "22:00",
          "airstamp": "2008-02-25T03:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012685.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012685.jpg"
          },
          "summary": "<p>At a birthday party for a successful former science colleague, Walter is offered a job; Jesse tries gaining legitimate employment but winds up back cooking meth, and an inferior kind at that; Skyler assembles the family for an intervention to get Walter to agree to chemotherapy, but he's concerned about quality-of-life issues and their financial difficulties.</p>"
        },
        {
          "id": 12197,
          "url": "https://www.tvmaze.com/episodes/12197/breaking-bad-1x06-crazy-handful-of-nothin",
          "name": "Crazy Handful of Nothin'",
          "season": 1,
          "number": 6,
          "type": "regular",
          "airdate": "2008-03-02",
          "airtime": "22:00",
          "airstamp": "2008-03-03T03:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012686.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012686.jpg"
          },
          "summary": "<p>Walter, in the throes of his chemotherapy treatment and needing money more than ever, agrees to cook more crystal meth with Jesse; Skinny Pete hooks Jesse up with an important new contact, while the DEA intensifies its investigation of Albuquerque's new drug kingpin.</p>"
        },
        {
          "id": 12198,
          "url": "https://www.tvmaze.com/episodes/12198/breaking-bad-1x07-a-no-rough-stuff-type-deal",
          "name": "A No-Rough-Stuff-Type Deal",
          "season": 1,
          "number": 7,
          "type": "regular",
          "airdate": "2008-03-09",
          "airtime": "22:00",
          "airstamp": "2008-03-10T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012687.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012687.jpg"
          },
          "summary": "<p>Walter and Jesse do business with a new partner-in-crime, but immediately run into \"production problems,\" which necessitates a nearly impossible mission to knock off a chemical-supply house. Meanwhile, Marie throws a baby shower for Skyler and presents her with an unusual gift that shows a different side of the aunt-to-be.</p>"
        },
        {
          "id": 12199,
          "url": "https://www.tvmaze.com/episodes/12199/breaking-bad-2x01-seven-thirty-seven",
          "name": "Seven Thirty-Seven",
          "season": 2,
          "number": 1,
          "type": "regular",
          "airdate": "2009-03-08",
          "airtime": "22:00",
          "airstamp": "2009-03-09T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012709.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012709.jpg"
          },
          "summary": "<p>Season 2 kicks off with Walt and Jesse once again bearing witness to Tuco's incendiary disposition, which leads them to the conclusion that it's time to put an end to their business dealings with him. But the question is how. Meanwhile, Hank serves as a go-between for estranged sisters Skyler and Marie.</p>"
        },
        {
          "id": 12200,
          "url": "https://www.tvmaze.com/episodes/12200/breaking-bad-2x02-grilled",
          "name": "Grilled",
          "season": 2,
          "number": 2,
          "type": "regular",
          "airdate": "2009-03-15",
          "airtime": "22:00",
          "airstamp": "2009-03-16T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.4
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012710.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012710.jpg"
          },
          "summary": "<p><br></p><p>Trying to dissociate themselves from the volatile Tuco takes a bad turn when Walt and Jesse get trapped with the dealer, and Skyler, worried about her missing husband, receives comfort from her sister and brother-in-law. Hank, meanwhile, pays a business call on Jesse's mother.</p>"
        },
        {
          "id": 12201,
          "url": "https://www.tvmaze.com/episodes/12201/breaking-bad-2x03-bit-by-a-dead-bee",
          "name": "Bit by a Dead Bee",
          "season": 2,
          "number": 3,
          "type": "regular",
          "airdate": "2009-03-22",
          "airtime": "22:00",
          "airstamp": "2009-03-23T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012711.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012711.jpg"
          },
          "summary": "<p>Walt and Jesse attempt to cover their tracks and distance themselves from Tuco, but they soon find that business is taking a hit along with their financial situation. Meanwhile, Hank and his DEA investigation into the meth ring get a major break that just might put Walt and Jesse in their crosshairs.</p>"
        },
        {
          "id": 12202,
          "url": "https://www.tvmaze.com/episodes/12202/breaking-bad-2x04-down",
          "name": "Down",
          "season": 2,
          "number": 4,
          "type": "regular",
          "airdate": "2009-03-29",
          "airtime": "22:00",
          "airstamp": "2009-03-30T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.5
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012712.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012712.jpg"
          },
          "summary": "<p>Despite Walt's attempt to reconnect with the family, a suspicious Skyler keeps him at arm's length and worries about what he's been up to while he's been away from the house; Jesse finds himself on the streets once again and struggles to improve his lot in life.</p>"
        },
        {
          "id": 12203,
          "url": "https://www.tvmaze.com/episodes/12203/breaking-bad-2x05-breakage",
          "name": "Breakage",
          "season": 2,
          "number": 5,
          "type": "regular",
          "airdate": "2009-04-05",
          "airtime": "22:00",
          "airstamp": "2009-04-06T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012713.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012713.jpg"
          },
          "summary": "<p>Hank deals with some lingering aftereffects from his confrontation with Tuco; bills are piling up at the White house and tensions are beginning to run high; Jesse organizes a crew of dealers to take their product to the streets.</p>"
        },
        {
          "id": 12204,
          "url": "https://www.tvmaze.com/episodes/12204/breaking-bad-2x06-peekaboo",
          "name": "Peekaboo",
          "season": 2,
          "number": 6,
          "type": "regular",
          "airdate": "2009-04-12",
          "airtime": "22:00",
          "airstamp": "2009-04-13T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.3
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012714.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012714.jpg"
          },
          "summary": "<p>Walt returns to teaching at the high school; when Skinny Pete gets taken advantage of and ripped off, Jesse steps in, but bites off more than he can chew; Skyler takes the opportunity to show her appreciation for Gretchen's kindness in picking up the tab for Walt's treatments.</p>"
        },
        {
          "id": 12205,
          "url": "https://www.tvmaze.com/episodes/12205/breaking-bad-2x07-negro-y-azul",
          "name": "Negro Y Azul",
          "season": 2,
          "number": 7,
          "type": "regular",
          "airdate": "2009-04-19",
          "airtime": "22:00",
          "airstamp": "2009-04-20T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.1
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012715.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012715.jpg"
          },
          "summary": "<p>Walt and Jesse contemplate an expansion of their business; Hank experiences a hassle in El Paso as he tries to adapt to his new coworkers; Skyler's new job opportunity leads to her reconnecting with an ex-colleague; and Jesse interacts with his new landlady.</p>"
        },
        {
          "id": 12206,
          "url": "https://www.tvmaze.com/episodes/12206/breaking-bad-2x08-better-call-saul",
          "name": "Better Call Saul",
          "season": 2,
          "number": 8,
          "type": "regular",
          "airdate": "2009-04-26",
          "airtime": "22:00",
          "airstamp": "2009-04-27T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.7
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012716.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012716.jpg"
          },
          "summary": "<p>Badger's brush with the law leads Walt and Jesse to call in a shady lawyer; the DEA believes it has a line on the mysterious and elusive \"Heisenberg\"; Hank's stint in El Paso is up and he returns to Albuquerque, but his mental makeup causes concern for Marie.</p>"
        },
        {
          "id": 12207,
          "url": "https://www.tvmaze.com/episodes/12207/breaking-bad-2x09-4-days-out",
          "name": "4 Days Out",
          "season": 2,
          "number": 9,
          "type": "regular",
          "airdate": "2009-05-03",
          "airtime": "22:00",
          "airstamp": "2009-05-04T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.4
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012717.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012717.jpg"
          },
          "summary": "<p>After undergoing a PET-CAT scan and fearing the worst, Walt takes lawyer Saul's advice and hunkers down for a marathon session of cooking product; Jesse's romance with his landlady is heating up, but must cool off quickly when he and Walt head for the desert to take care of business.</p>"
        },
        {
          "id": 12208,
          "url": "https://www.tvmaze.com/episodes/12208/breaking-bad-2x10-over",
          "name": "Over",
          "season": 2,
          "number": 10,
          "type": "regular",
          "airdate": "2009-05-10",
          "airtime": "22:00",
          "airstamp": "2009-05-11T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012718.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012718.jpg"
          },
          "summary": "<p>The Whites throw a party to thank family and friends for their support through Walt's trying time, but it turns ugly when he and Hank get into a bitter argument; later, a pent-up and fed-up Walt tries to occupy his time with home-improvement projects. Worried about Walt's physical and emotional states, Skyler confides in her boss; Jane keeps her relationship with Jesse a secret from her father.</p>"
        },
        {
          "id": 12209,
          "url": "https://www.tvmaze.com/episodes/12209/breaking-bad-2x11-mandala",
          "name": "Mandala",
          "season": 2,
          "number": 11,
          "type": "regular",
          "airdate": "2009-05-17",
          "airtime": "22:00",
          "airstamp": "2009-05-18T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012719.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012719.jpg"
          },
          "summary": "<p>Saul suggests a new business partner for Walt and Jesse after they begin to lose their dealers to some unforeseen circumstances. At work, Skyler confronts Ted after she uncovers some unnerving information; and Jesse opens up to Jane about what he does for a living, with disastrous results.</p>"
        },
        {
          "id": 12210,
          "url": "https://www.tvmaze.com/episodes/12210/breaking-bad-2x12-phoenix",
          "name": "Phoenix",
          "season": 2,
          "number": 12,
          "type": "regular",
          "airdate": "2009-05-24",
          "airtime": "22:00",
          "airstamp": "2009-05-25T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012720.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012720.jpg"
          },
          "summary": "<p>A new addition joins the White family as Walter Jr. attempts to help out his struggling family by launching a new Web site. Elsewhere, Jesse's addiction worsens and his relationship with Jane begins to negatively impact Walt and her father.</p>"
        },
        {
          "id": 12211,
          "url": "https://www.tvmaze.com/episodes/12211/breaking-bad-2x13-abq",
          "name": "ABQ",
          "season": 2,
          "number": 13,
          "type": "regular",
          "airdate": "2009-05-31",
          "airtime": "22:00",
          "airstamp": "2009-06-01T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.3
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012721.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012721.jpg"
          },
          "summary": "<p>In the Season 2 finale, Skyler's frustration with Walt's secrecy boils over; Jesse is dealt a devastating blow that leads him down a path of self-destruction, and only Walt is willing to help him; and a grief-stricken Donald experiences more tragedy.</p>"
        },
        {
          "id": 12212,
          "url": "https://www.tvmaze.com/episodes/12212/breaking-bad-3x01-no-mas",
          "name": "No Más",
          "season": 3,
          "number": 1,
          "type": "regular",
          "airdate": "2010-03-21",
          "airtime": "22:00",
          "airstamp": "2010-03-22T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012733.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012733.jpg"
          },
          "summary": "<p>In the third-season premiere, Walt faces a new threat on a new front and deals with an increasingly angry Skyler, who must consider what to do next with her life and the kids'. Meanwhile, Jesse comes face-to-face with some startling self-revelations.</p>"
        },
        {
          "id": 12213,
          "url": "https://www.tvmaze.com/episodes/12213/breaking-bad-3x02-caballo-sin-nombre",
          "name": "Caballo sin Nombre",
          "season": 3,
          "number": 2,
          "type": "regular",
          "airdate": "2010-03-28",
          "airtime": "22:00",
          "airstamp": "2010-03-29T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012734.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012734.jpg"
          },
          "summary": "<p>Despite ever-increasing tension between Walt and Skyler, he pulls out all the stops in an effort to reconcile with the family. Elsewhere, Saul is instrumental in getting Jesse involved in a most-unusual investment opportunity.</p>"
        },
        {
          "id": 12214,
          "url": "https://www.tvmaze.com/episodes/12214/breaking-bad-3x03-ift",
          "name": "I.F.T.",
          "season": 3,
          "number": 3,
          "type": "regular",
          "airdate": "2010-04-04",
          "airtime": "22:00",
          "airstamp": "2010-04-05T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012735.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012735.jpg"
          },
          "summary": "<p>Walt disregards Skyler's demands and the rift between them widens dramatically, pushing her to take even more drastic steps. Meanwhile, continuing anxiety and panic attacks plague Hank, which leads to a serious situation at the Drug Enforcement Agency.</p>"
        },
        {
          "id": 12215,
          "url": "https://www.tvmaze.com/episodes/12215/breaking-bad-3x04-green-light",
          "name": "Green Light",
          "season": 3,
          "number": 4,
          "type": "regular",
          "airdate": "2010-04-11",
          "airtime": "22:00",
          "airstamp": "2010-04-12T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012736.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012736.jpg"
          },
          "summary": "<p>Skyler's latest bit of bad news proves to be a blow to Walt, and his loss of control endangers his job and his business relationships with Saul and Jesse. Hank goes full-speed ahead into the agency's investigation of the blue-meth case, while Jesse cooks up a new plan.</p>"
        },
        {
          "id": 12216,
          "url": "https://www.tvmaze.com/episodes/12216/breaking-bad-3x05-mas",
          "name": "Más",
          "season": 3,
          "number": 5,
          "type": "regular",
          "airdate": "2010-04-18",
          "airtime": "22:00",
          "airstamp": "2010-04-19T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.1
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012737.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012737.jpg"
          },
          "summary": "<p>When Gus intensifies efforts to persuade Walt to get back in the meth business, Jesse takes exception and a rift appears in his and Walt's personal relationship. Meanwhile, Skyler's new relationship isn't turning out as she'd like; and Marie tells Skyler about her concerns for the increasingly troubled Hank and his well-being.</p>"
        },
        {
          "id": 12217,
          "url": "https://www.tvmaze.com/episodes/12217/breaking-bad-3x06-sunset",
          "name": "Sunset",
          "season": 3,
          "number": 6,
          "type": "regular",
          "airdate": "2010-04-25",
          "airtime": "22:00",
          "airstamp": "2010-04-26T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012738.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012738.jpg"
          },
          "summary": "<p>Walt moves into new digs and a distraught Walter Jr. demands to know just where his parents' relationship stands. Meanwhile, Hank's investigation is beginning to hit too close to home for Walt, causing serious concerns for him and Jesse.</p>"
        },
        {
          "id": 12218,
          "url": "https://www.tvmaze.com/episodes/12218/breaking-bad-3x07-one-minute",
          "name": "One Minute",
          "season": 3,
          "number": 7,
          "type": "regular",
          "airdate": "2010-05-02",
          "airtime": "22:00",
          "airstamp": "2010-05-03T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 9.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012739.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012739.jpg"
          },
          "summary": "<p>Hank's behavior becomes increasingly more unpredictable and volatile, which leads to a confrontation with Jesse and problems at the DEA; Skyler wants Walt to make a deal; and Gus' decisions result in some serious consequences.</p>"
        },
        {
          "id": 12219,
          "url": "https://www.tvmaze.com/episodes/12219/breaking-bad-3x08-i-see-you",
          "name": "I See You",
          "season": 3,
          "number": 8,
          "type": "regular",
          "airdate": "2010-05-09",
          "airtime": "22:00",
          "airstamp": "2010-05-10T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012740.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012740.jpg"
          },
          "summary": "<p>The White and Schrader families anxiously await word on Hank's condition. Meanwhile, Jesse takes care of business at the lab while Walt tries to make peace with Gus, but after witnessing a terrifying flash of anger, Walt starts to fear for his and his family's lives.</p>"
        },
        {
          "id": 12220,
          "url": "https://www.tvmaze.com/episodes/12220/breaking-bad-3x09-kafkaesque",
          "name": "Kafkaesque",
          "season": 3,
          "number": 9,
          "type": "regular",
          "airdate": "2010-05-16",
          "airtime": "22:00",
          "airstamp": "2010-05-17T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012741.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012741.jpg"
          },
          "summary": "<p>Hank's stay in the hospital is accompanied by some daunting bills, but Skyler thinks she has a way of dealing with them. Meanwhile, some of the problems between Walt and Gus are ameliorated; and Jesse seeks more independence and grabs a profitable opportunity that presents itself.</p>"
        },
        {
          "id": 12221,
          "url": "https://www.tvmaze.com/episodes/12221/breaking-bad-3x10-fly",
          "name": "Fly",
          "season": 3,
          "number": 10,
          "type": "regular",
          "airdate": "2010-05-23",
          "airtime": "22:00",
          "airstamp": "2010-05-24T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.3
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012742.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012742.jpg"
          },
          "summary": "<p>When Walt becomes driven to distraction by a contaminant in the lab, he refuses to cook meth until they are able to get rid of it.</p>"
        },
        {
          "id": 12222,
          "url": "https://www.tvmaze.com/episodes/12222/breaking-bad-3x11-abiquiu",
          "name": "Abiquiu",
          "season": 3,
          "number": 11,
          "type": "regular",
          "airdate": "2010-05-30",
          "airtime": "22:00",
          "airstamp": "2010-05-31T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.9
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012743.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012743.jpg"
          },
          "summary": "<p>Skyler's increased involvement in Walt's business causes him concern; Hank's recovery is plagued by setbacks; and Jesse makes a surprising discovery as he gets more involved in his new enterprise.</p>"
        },
        {
          "id": 12223,
          "url": "https://www.tvmaze.com/episodes/12223/breaking-bad-3x12-half-measures",
          "name": "Half Measures",
          "season": 3,
          "number": 12,
          "type": "regular",
          "airdate": "2010-06-06",
          "airtime": "22:00",
          "airstamp": "2010-06-07T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 9.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012744.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012744.jpg"
          },
          "summary": "<p>Jesse ignores Walt's advice and finds himself in a dangerous situation. Fearing for Jesse's safety, Walt takes drastic measures to try to put things right. And tragedy strikes following an unexpected confrontation.</p>"
        },
        {
          "id": 12224,
          "url": "https://www.tvmaze.com/episodes/12224/breaking-bad-3x13-full-measure",
          "name": "Full Measure",
          "season": 3,
          "number": 13,
          "type": "regular",
          "airdate": "2010-06-13",
          "airtime": "22:00",
          "airstamp": "2010-06-14T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 9.1
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012745.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012745.jpg"
          },
          "summary": "<p>Jesse goes on the lam in the third-season finale. But Mike is right on his heels, so Walt works a deal with Gus and comes up with an unsettling plan that might help guarantee both his and Jesse's safety.</p>"
        },
        {
          "id": 12225,
          "url": "https://www.tvmaze.com/episodes/12225/breaking-bad-4x01-box-cutter",
          "name": "Box Cutter",
          "season": 4,
          "number": 1,
          "type": "regular",
          "airdate": "2011-07-17",
          "airtime": "22:00",
          "airstamp": "2011-07-18T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012751.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012751.jpg"
          },
          "summary": "<p>In the Season 4 opener, Walt and Jesse are confronted by the life-threatening consequences of their actions. Meanwhile, Skyler contends with a puzzling disappearance, and Marie finds it difficult to help a recovering Hank.</p>"
        },
        {
          "id": 12226,
          "url": "https://www.tvmaze.com/episodes/12226/breaking-bad-4x02-thirty-eight-snub",
          "name": "Thirty-Eight Snub",
          "season": 4,
          "number": 2,
          "type": "regular",
          "airdate": "2011-07-24",
          "airtime": "22:00",
          "airstamp": "2011-07-25T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012752.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012752.jpg"
          },
          "summary": "<p>Walt tries to establish a new alliance as he plots his next move. Meanwhile, Skyler urges Walt to consider a business opportunity that could keep the family safe.</p>"
        },
        {
          "id": 12227,
          "url": "https://www.tvmaze.com/episodes/12227/breaking-bad-4x03-open-house",
          "name": "Open House",
          "season": 4,
          "number": 3,
          "type": "regular",
          "airdate": "2011-07-31",
          "airtime": "22:00",
          "airstamp": "2011-08-01T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.3
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012753.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012753.jpg"
          },
          "summary": "<p>Goings-on at Jesse's place start to get out of control; Skyler reluctantly turns to Saul for help; Marie settles back into an old habit; and Hank hears from an old friend who needs assistance.</p>"
        },
        {
          "id": 12228,
          "url": "https://www.tvmaze.com/episodes/12228/breaking-bad-4x04-bullet-points",
          "name": "Bullet Points",
          "season": 4,
          "number": 4,
          "type": "regular",
          "airdate": "2011-08-07",
          "airtime": "22:00",
          "airstamp": "2011-08-08T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012754.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012754.jpg"
          },
          "summary": "<p>The Cartel makes a power move; Skyler and Walt reveal something embarrassing to the family; and Jesse's misdeeds bring some unwanted attention.</p>"
        },
        {
          "id": 12229,
          "url": "https://www.tvmaze.com/episodes/12229/breaking-bad-4x05-shotgun",
          "name": "Shotgun",
          "season": 4,
          "number": 5,
          "type": "regular",
          "airdate": "2011-08-14",
          "airtime": "22:00",
          "airstamp": "2011-08-15T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.7
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012755.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012755.jpg"
          },
          "summary": "<p>Jesse's disappearance leaves Walt fearing the worst; Skyler has a surprising reunion; and Hank gives Det. Roberts bad news.</p>"
        },
        {
          "id": 12230,
          "url": "https://www.tvmaze.com/episodes/12230/breaking-bad-4x06-cornered",
          "name": "Cornered",
          "season": 4,
          "number": 6,
          "type": "regular",
          "airdate": "2011-08-21",
          "airtime": "22:00",
          "airstamp": "2011-08-22T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 7.8
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012756.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012756.jpg"
          },
          "summary": "<p>A shocking discovery unsettles Skyler; Walter Jr. leans on his father to make a special purchase; Mike gets surprise help from Jesse.</p>"
        },
        {
          "id": 12231,
          "url": "https://www.tvmaze.com/episodes/12231/breaking-bad-4x07-problem-dog",
          "name": "Problem Dog",
          "season": 4,
          "number": 7,
          "type": "regular",
          "airdate": "2011-08-28",
          "airtime": "22:00",
          "airstamp": "2011-08-29T02:00:00+00:00",
          "runtime": 60,
          "rating": {
            "average": 8.2
          },
          "image": {
            "medium": "https://static.tvmaze.com/uploads/images/medium_landscape/405/1012757.jpg",
            "original": "https://static.tvmaze.com/uploads/images/original_untouched/405/1012757.jpg"
          },
          "summary": "<p>A frustrated Walt takes on a risky gamble; Skyler encounters problems with her latest business venture; Hank requires Walter Jr.'s services for an unusual reason.</p>"
        }
      ],
      "images": [
        {
          "id": 2400,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/0/2400.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/0/2400.jpg"
            }
          }
        },
        {
          "id": 86959,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/35/87912.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/35/87912.jpg"
            }
          }
        },
        {
          "id": 86960,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/35/87913.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/35/87913.jpg"
            }
          }
        },
        {
          "id": 86962,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/35/87915.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/35/87915.jpg"
            }
          }
        },
        {
          "id": 86963,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/35/87916.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/35/87916.jpg"
            }
          }
        },
        {
          "id": 86964,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/35/87917.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/35/87917.jpg"
            }
          }
        },
        {
          "id": 86965,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/35/87918.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/35/87918.jpg"
            }
          }
        },
        {
          "id": 86966,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/35/87919.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/35/87919.jpg"
            }
          }
        },
        {
          "id": 86968,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/35/87921.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/35/87921.jpg"
            }
          }
        },
        {
          "id": 86969,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/35/87922.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/35/87922.jpg"
            }
          }
        },
        {
          "id": 86970,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/35/87923.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/35/87923.jpg"
            }
          }
        },
        {
          "id": 86971,
          "type": "poster",
          "resolutions": {
            "medium": {
              "url": "https://static.tvmaze.com/uploads/images/medium_portrait/35/87924.jpg"
            },
            "original": {
              "url": "https://static.tvmaze.com/uploads/images/original_untouched/35/87924.jpg"
            }
          }
        }
      ]
    }
  }
];

export const MOCK_SCHEDULE: TvmazeScheduleItem[] = [
  {
    "id": 900000,
    "url": "https://www.tvmaze.com/shows/82/game-of-thrones",
    "name": "Episode 1",
    "season": 2,
    "number": 1,
    "type": "regular",
    "airdate": "2026-11-27",
    "airtime": "20:00",
    "airstamp": null,
    "runtime": 60,
    "rating": {
      "average": null
    },
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/498/1245274.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/498/1245274.jpg"
    },
    "summary": null,
    "show": {
      "id": 82,
      "url": "https://www.tvmaze.com/shows/82/game-of-thrones",
      "name": "Game of Thrones",
      "type": "Scripted",
      "language": "English",
      "genres": [
        "Drama",
        "Adventure",
        "Fantasy"
      ],
      "status": "Ended",
      "runtime": 60,
      "averageRuntime": 61,
      "premiered": "2011-04-17",
      "ended": "2019-05-19",
      "officialSite": "http://www.hbo.com/game-of-thrones",
      "schedule": {
        "time": "21:00",
        "days": [
          "Sunday"
        ]
      },
      "rating": {
        "average": 8.9
      },
      "weight": 100,
      "network": {
        "id": 8,
        "name": "HBO",
        "country": {
          "name": "United States",
          "code": "US",
          "timezone": "America/New_York"
        }
      },
      "webChannel": null,
      "image": {
        "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/498/1245274.jpg",
        "original": "https://static.tvmaze.com/uploads/images/original_untouched/498/1245274.jpg"
      },
      "summary": "<p>Based on the bestselling book series <i>A Song of Ice and Fire</i> by George R.R. Martin, this sprawling new HBO drama is set in a world where summers span decades and winters can last a lifetime. From the scheming south and the savage eastern lands, to the frozen north and ancient Wall that protects the realm from the mysterious darkness beyond, the powerful families of the Seven Kingdoms are locked in a battle for the Iron Throne. This is a story of duplicity and treachery, nobility and honor, conquest and triumph. In the <b>Game of Thrones</b>, you either win or you die.</p>",
      "updated": 1787682562
    }
  },
  {
    "id": 900001,
    "url": "https://www.tvmaze.com/shows/169/breaking-bad",
    "name": "Episode 2",
    "season": 2,
    "number": 2,
    "type": "regular",
    "airdate": "2026-11-27",
    "airtime": "20:00",
    "airstamp": null,
    "runtime": 60,
    "rating": {
      "average": null
    },
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/501/1253519.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/501/1253519.jpg"
    },
    "summary": null,
    "show": {
      "id": 169,
      "url": "https://www.tvmaze.com/shows/169/breaking-bad",
      "name": "Breaking Bad",
      "type": "Scripted",
      "language": "English",
      "genres": [
        "Drama",
        "Crime",
        "Thriller"
      ],
      "status": "Ended",
      "runtime": 60,
      "averageRuntime": 60,
      "premiered": "2008-01-20",
      "ended": "2019-10-11",
      "officialSite": "http://www.amc.com/shows/breaking-bad",
      "schedule": {
        "time": "22:00",
        "days": [
          "Sunday"
        ]
      },
      "rating": {
        "average": 9.2
      },
      "weight": 100,
      "network": {
        "id": 20,
        "name": "AMC",
        "country": {
          "name": "United States",
          "code": "US",
          "timezone": "America/New_York"
        }
      },
      "webChannel": null,
      "image": {
        "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/501/1253519.jpg",
        "original": "https://static.tvmaze.com/uploads/images/original_untouched/501/1253519.jpg"
      },
      "summary": "<p><b>Breaking Bad</b> follows protagonist Walter White, a chemistry teacher who lives in New Mexico with his wife and teenage son who has cerebral palsy. White is diagnosed with Stage III cancer and given a prognosis of two years left to live. With a new sense of fearlessness based on his medical prognosis, and a desire to secure his family's financial security, White chooses to enter a dangerous world of drugs and crime and ascends to power in this world. The series explores how a fatal diagnosis such as White's releases a typical man from the daily concerns and constraints of normal society and follows his transformation from mild family man to a kingpin of the drug trade.</p>",
      "updated": 1792795009
    }
  },
  {
    "id": 900002,
    "url": "https://www.tvmaze.com/shows/318/community",
    "name": "Episode 3",
    "season": 1,
    "number": 3,
    "type": "regular",
    "airdate": "2026-11-27",
    "airtime": "20:00",
    "airstamp": null,
    "runtime": null,
    "rating": {
      "average": null
    },
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/2/5134.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/2/5134.jpg"
    },
    "summary": null,
    "show": {
      "id": 318,
      "url": "https://www.tvmaze.com/shows/318/community",
      "name": "Community",
      "type": "Scripted",
      "language": "English",
      "genres": [
        "Comedy"
      ],
      "status": "Ended",
      "runtime": null,
      "averageRuntime": 30,
      "premiered": "2009-09-17",
      "ended": "2015-06-02",
      "officialSite": "http://www.nbc.com/community",
      "schedule": {
        "time": "",
        "days": [
          "Tuesday"
        ]
      },
      "rating": {
        "average": 8.3
      },
      "weight": 99,
      "network": null,
      "webChannel": {
        "id": 5,
        "name": "Yahoo! View",
        "country": {
          "name": "United States",
          "code": "US",
          "timezone": "America/New_York"
        }
      },
      "image": {
        "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/2/5134.jpg",
        "original": "https://static.tvmaze.com/uploads/images/original_untouched/2/5134.jpg"
      },
      "summary": "<p><b>Community </b>is a smart, exuberant comedy that is consistently ranked as one of the most inventive and original half-hours on television. This ensemble comedy centers around a tight-knit group of friends who all met at what is possibly the world's worst educational institution - Greendale Community College.</p>",
      "updated": 1793611258
    }
  },
  {
    "id": 900003,
    "url": "https://www.tvmaze.com/shows/431/friends",
    "name": "Episode 4",
    "season": 3,
    "number": 4,
    "type": "regular",
    "airdate": "2026-11-27",
    "airtime": "20:00",
    "airstamp": null,
    "runtime": 30,
    "rating": {
      "average": null
    },
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/41/104565.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/41/104565.jpg"
    },
    "summary": null,
    "show": {
      "id": 431,
      "url": "https://www.tvmaze.com/shows/431/friends",
      "name": "Friends",
      "type": "Scripted",
      "language": "English",
      "genres": [
        "Comedy",
        "Romance"
      ],
      "status": "Ended",
      "runtime": 30,
      "averageRuntime": 30,
      "premiered": "1994-09-22",
      "ended": "2004-05-06",
      "officialSite": null,
      "schedule": {
        "time": "20:00",
        "days": [
          "Thursday"
        ]
      },
      "rating": {
        "average": 8.5
      },
      "weight": 99,
      "network": {
        "id": 1,
        "name": "NBC",
        "country": {
          "name": "United States",
          "code": "US",
          "timezone": "America/New_York"
        }
      },
      "webChannel": null,
      "image": {
        "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/41/104565.jpg",
        "original": "https://static.tvmaze.com/uploads/images/original_untouched/41/104565.jpg"
      },
      "summary": "<p>Six young (20-something) people from New York City (Manhattan), on their own and struggling to survive in the real world, find the companionship, comfort and support they get from each other to be the perfect antidote to the pressures of life.</p><p>This average group of buddies goes through massive mayhem, family trouble, past and future romances, fights, laughs, tears and surprises as they learn what it really means to be a friend.</p>",
      "updated": 1793469984
    }
  },
  {
    "id": 900004,
    "url": "https://www.tvmaze.com/shows/460/adventure-inc",
    "name": "Episode 5",
    "season": 2,
    "number": 5,
    "type": "regular",
    "airdate": "2026-11-27",
    "airtime": "20:00",
    "airstamp": null,
    "runtime": 60,
    "rating": {
      "average": null
    },
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/3/9193.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/3/9193.jpg"
    },
    "summary": null,
    "show": {
      "id": 460,
      "url": "https://www.tvmaze.com/shows/460/adventure-inc",
      "name": "Adventure Inc.",
      "type": "Scripted",
      "language": "English",
      "genres": [
        "Action",
        "Adventure"
      ],
      "status": "Ended",
      "runtime": 60,
      "averageRuntime": 60,
      "premiered": "2002-09-30",
      "ended": "2003-05-12",
      "officialSite": null,
      "schedule": {
        "time": "",
        "days": [
          "Monday"
        ]
      },
      "rating": {
        "average": 7.3
      },
      "weight": 68,
      "network": {
        "id": 72,
        "name": "Syndication",
        "country": {
          "name": "United States",
          "code": "US",
          "timezone": "America/New_York"
        }
      },
      "webChannel": null,
      "image": {
        "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/3/9193.jpg",
        "original": "https://static.tvmaze.com/uploads/images/original_untouched/3/9193.jpg"
      },
      "summary": "<p>When adventure calls... no place is too far, no risk is too high, and no task is too difficult for Adventure Inc. From his base in the Florida Keys, Judson Cross has assembled a team of young renegades - Mackenzie Previn and Gabriel Patterson, each with their own extraordinary skills and willing to risk it all for the love of adventure. Their methods may not be orthodox and they might risk their own safety, but they always get the job done.</p>",
      "updated": 1704793574
    }
  },
  {
    "id": 900005,
    "url": "https://www.tvmaze.com/shows/2/person-of-interest",
    "name": "Episode 6",
    "season": 3,
    "number": 6,
    "type": "regular",
    "airdate": "2026-11-27",
    "airtime": "20:00",
    "airstamp": null,
    "runtime": 60,
    "rating": {
      "average": null
    },
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/163/407679.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/163/407679.jpg"
    },
    "summary": null,
    "show": {
      "id": 2,
      "url": "https://www.tvmaze.com/shows/2/person-of-interest",
      "name": "Person of Interest",
      "type": "Scripted",
      "language": "English",
      "genres": [
        "Action",
        "Crime",
        "Science-Fiction"
      ],
      "status": "Ended",
      "runtime": 60,
      "averageRuntime": 60,
      "premiered": "2011-09-22",
      "ended": "2016-06-21",
      "officialSite": "http://www.cbs.com/shows/person_of_interest/",
      "schedule": {
        "time": "22:00",
        "days": [
          "Tuesday"
        ]
      },
      "rating": {
        "average": 8.8
      },
      "weight": 100,
      "network": {
        "id": 2,
        "name": "CBS",
        "country": {
          "name": "United States",
          "code": "US",
          "timezone": "America/New_York"
        }
      },
      "webChannel": null,
      "image": {
        "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/163/407679.jpg",
        "original": "https://static.tvmaze.com/uploads/images/original_untouched/163/407679.jpg"
      },
      "summary": "<p>You are being watched. The government has a secret system, a machine that spies on you every hour of every day. I know because I built it. I designed the Machine to detect acts of terror but it sees everything. Violent crimes involving ordinary people. People like you. Crimes the government considered \"irrelevant\". They wouldn't act so I decided I would. But I needed a partner. Someone with the skills to intervene. Hunted by the authorities, we work in secret. You'll never find us. But victim or perpetrator, if your number is up, we'll find you.</p>",
      "updated": 1795470488
    }
  },
  {
    "id": 900006,
    "url": "https://www.tvmaze.com/shows/5/true-detective",
    "name": "Episode 7",
    "season": 3,
    "number": 7,
    "type": "regular",
    "airdate": "2026-11-27",
    "airtime": "20:00",
    "airstamp": null,
    "runtime": 60,
    "rating": {
      "average": null
    },
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/490/1226764.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/490/1226764.jpg"
    },
    "summary": null,
    "show": {
      "id": 5,
      "url": "https://www.tvmaze.com/shows/5/true-detective",
      "name": "True Detective",
      "type": "Scripted",
      "language": "English",
      "genres": [
        "Drama",
        "Crime",
        "Thriller"
      ],
      "status": "Running",
      "runtime": 60,
      "averageRuntime": 63,
      "premiered": "2014-01-12",
      "ended": null,
      "officialSite": "https://www.max.com/shows/true-detective/9a4a3645-74e0-4e4d-9f35-31464b402357",
      "schedule": {
        "time": "21:00",
        "days": [
          "Sunday"
        ]
      },
      "rating": {
        "average": 8.1
      },
      "weight": 100,
      "network": {
        "id": 8,
        "name": "HBO",
        "country": {
          "name": "United States",
          "code": "US",
          "timezone": "America/New_York"
        }
      },
      "webChannel": null,
      "image": {
        "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/490/1226764.jpg",
        "original": "https://static.tvmaze.com/uploads/images/original_untouched/490/1226764.jpg"
      },
      "summary": "<p>Touch darkness and darkness touches you back. <b>True Detective</b> centers on troubled cops and the investigations that drive them to the edge. Each season features a new cast and a new case.</p><p><i><b>True Detective</b></i> is an American anthology crime drama television series created and written by Nic Pizzolatto. </p>",
      "updated": 1792219112
    }
  },
  {
    "id": 900007,
    "url": "https://www.tvmaze.com/shows/6/the-100",
    "name": "Episode 8",
    "season": 1,
    "number": 8,
    "type": "regular",
    "airdate": "2026-11-27",
    "airtime": "20:00",
    "airstamp": null,
    "runtime": 60,
    "rating": {
      "average": null
    },
    "image": {
      "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/477/1194981.jpg",
      "original": "https://static.tvmaze.com/uploads/images/original_untouched/477/1194981.jpg"
    },
    "summary": null,
    "show": {
      "id": 6,
      "url": "https://www.tvmaze.com/shows/6/the-100",
      "name": "The 100",
      "type": "Scripted",
      "language": "English",
      "genres": [
        "Action",
        "Adventure",
        "Science-Fiction"
      ],
      "status": "Ended",
      "runtime": 60,
      "averageRuntime": 60,
      "premiered": "2014-03-19",
      "ended": "2020-09-30",
      "officialSite": null,
      "schedule": {
        "time": "20:00",
        "days": [
          "Wednesday"
        ]
      },
      "rating": {
        "average": 7.7
      },
      "weight": 100,
      "network": {
        "id": 5,
        "name": "The CW",
        "country": {
          "name": "United States",
          "code": "US",
          "timezone": "America/New_York"
        }
      },
      "webChannel": null,
      "image": {
        "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/477/1194981.jpg",
        "original": "https://static.tvmaze.com/uploads/images/original_untouched/477/1194981.jpg"
      },
      "summary": "<p>Ninety-seven years ago, nuclear Armageddon decimated planet Earth, destroying civilization. The only survivors were the 400 inhabitants of 12 international space stations that were in orbit at the time. Three generations have been born in space, the survivors now number 4,000, and resources are running out on their dying \"Ark\" - the 12 stations now linked together and repurposed to keep the survivors alive. Draconian measures including capital punishment and population control are the order of the day, as the leaders of the Ark take ruthless steps to ensure their future, including secretly exiling a group of 100 juvenile prisoners to the Earth's surface to test whether it's habitable.</p>",
      "updated": 1767037139
    }
  }
];
