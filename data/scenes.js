/* Hand-made part of the site: which clip, which words, which "real thing" link.
   Keyed by "date | stop title" from the plan, so times, costs and cutoffs always come from the plan itself.
   spot: exact = filmed right there · area = same city or island · stand = stand-in footage */
window.SCENES = {
  "Jan 1|Leave the GTA": { clip: "leave", quiet: 1, cost: "", spot: "stand", night: 1, say: "Still dark out. Coffee, passports, playlist." },
  "Jan 1|Drive to DTW": { clip: "bridge", cost: "", name: "Blue Water Bridge", spot: "stand", say: "Canada in the mirror, Michigan in the windshield.", watch: ["POE9MlPHXJw", 228, "Bad Drivers of York Region"] },
  "Jan 1|At DTW, Evans Terminal": { clip: "dtw", cost: "", spot: "stand", say: "Hoodies off. Last cold building for ten days.", watch: ["9F3APoHr2CQ", 33, "Jet Lag Pros"] },
  "Jan 1|Fly to Fort Lauderdale": { clip: "fly", cost: "Flight, not in the total", spot: "stand", night: 1, say: "Wheels up in winter. Wheels down in palm trees.", watch: ["PYRHwQWdw1U", 588, "RVA Aviation and Travel"] },
  "Jan 1|Halal dinner": { clip: "icon", cost: "Food, not in the total", spot: "stand", night: 1, say: "Dinner under a mural that says EAT SHAWARMA. So you do.", watch: ["gVf1tKhtQe4", 10, "City of Miami Gov"] },
  "Jan 1|Wynwood murals": { clip: "murals1", spot: "stand", night: 1, say: "Every wall is somebody's best work. Shoot it under the streetlights.", watch: ["zqO8NDuE8Ik", 28, "305 Spot"] },

  "Jan 2|Sunrise": { clip: "sunrise", spot: "stand", say: "Grey, then pink, then gold behind the lifeguard towers. Shoes off.", watch: ["Ds-Yq6UJgCc", 1495, "Digital Walker"] },
  "Jan 2|Design District": { clip: "dome", tall: 1, spot: "exact", say: "A giant bug's eye you can walk around, standing in its own pool.", watch: ["btJBmNIfWl0", 15, "Wander World 4K"] },
  "Jan 2|Boarding slot": { clip: "board", cost: "Cruise, not in the total", name: "PortMiami", spot: "area", say: "You'll see the ship before you see the sign.", watch: ["LdZPWJlnr8A", 900, "kaimanson"] },
  "Jan 2|First meal": { clip: "buffet", cost: "Included", spot: "stand", say: "Bags down, plates up. Beat the crowd to it.", watch: ["ED0WpnXytAM", 186, "Manu & Talen"] },
  "Jan 2|Sailaway": { clip: "sailaway", cost: "Included", spot: "exact", say: "The horn goes. The skyline shrinks. South Beach slides by on the left.", watch: ["1F1I3w3WV8Y", 262, "Dan on the Go"] },

  "Jan 3|Ropes course": { clip: "ropes", cost: "Included", spot: "stand", say: "Plank, rope, wind, ocean. Clip in and don't look down.", watch: ["ApyomiRSnLI", 8, "Cruise Critic"] },
  "Jan 3|Aquapark slides": { clip: "slides", cost: "Included", tall: 1, spot: "stand", say: "Clear sky, fast tube, cold splash. Race for it.", watch: ["zFEGECEQpFE", 12, "In The Loop"] },
  "Jan 3|Latin dance class": { clip: "latin", cost: "Included", tall: 1, spot: "stand", say: "Eight beginners and nobody watching. Everybody's watching.", watch: ["4lxaupy-ClU", 0, "Joseph Saffaye"] },
  "Jan 3|Sportplex": { clip: "sportplex", cost: "Included", spot: "stand", say: "Eight of you. Four on four. No subs.", watch: ["g_-kElbmy9c", 8, "Findingyourwaytravel"] },
  "Jan 3|Teppanyaki for 8": { clip: "teppan", tall: 1, spot: "stand", night: 1, say: "Fire first. Dinner second.", watch: ["hKfJQ7In69U", 195, "Guga and Rob"] },
  "Jan 3|Theatre show": { clip: "theatre", cost: "Included", spot: "stand", night: 1, say: "A full stage production, included with the cruise.", watch: ["lab5JdkViww", 118, "Traveling With Jennifer Sparks Savoy"] },
  "Jan 3|Karaoke or Galleria": { clip: "karaoke", cost: "Included", spot: "stand", night: 1, say: "One of you is secretly good. Tonight you find out who.", watch: ["KAq535ch124", 0, "Benoit Simonet", "the Galleria"] },

  "Jan 4|F1 or flight sim": { clip: "f1", spot: "stand", night: 1, say: "Hands at nine and three. Beat the other seven.", watch: ["G32b7t6uUCk", 55, "South Africa Travel Online"] },
  "Jan 4|Bowling": { clip: "bowling", spot: "stand", say: "The lane is level. The ocean isn't. Aim accordingly.", watch: ["33ok2_vnZ7Y", 4, "TravelshareTravel"] },
  "Jan 4|Carousel show": { clip: "carousel", spot: "stand", night: 1, say: "Acrobats right overhead, close enough to feel the air move.", watch: ["y3zCUQqEr5U", 14, "Cruise Addicts"] },
  "Jan 4|White Party": { clip: "whiteparty", cost: "Included", spot: "stand", night: 1, say: "Pack something white. The whole deck will.", watch: ["Cn9nm1o232E", 25, "J-Hen Travel and Life"] },

  "Jan 5|Drive to Pic Paradis": { clip: "jeeps", cost: "Covered by the Jeep hire", spot: "stand", say: "Roof down. Two Jeeps, eight of you, one island.", watch: ["hNFMithgM7Y", 136, "Professional Weekenders"] },
  "Jan 5|Pic Paradis hike": { clip: "paradis", spot: "stand", say: "424 metres up, highest point on the island. Then it all goes quiet.", watch: ["t9Fq7ivXcrI", 600, "Star Living"] },
  "Jan 5|Grand Case lunch": { clip: "lolos", cost: "Food, not in the total", spot: "stand", say: "Smoke, salt air, a plastic chair by the sea. Best table on the island.", watch: ["VlCdopRVL6o", 28, "J&L Ventures"] },
  "Jan 5|Cupecoy Beach": { clip: "cupecoy", spot: "stand", say: "Honey-coloured cliffs, caves at the bottom, sand in between. Most people drive right past.", watch: ["5cpEOLWl4II", 25, "Fit & Away with Ray"] },
  "Jan 5|Maho Beach": { clip: "maho", spot: "exact", say: "You hear it before you see it. Then a jet goes over the sand and the whole beach yells.", watch: ["ZsbBxLLSqqE", 293, "LedKod"] },
  "Jan 5|Town walk": { clip: "philipsburg", name: "Philipsburg", spot: "area", say: "Shops on Front Street, sea on the Boardwalk. Salt in your hair.", watch: ["_jx-DF93FFQ", 165, "Brian 360"] },
  "Jan 5|Istanbul Kebab": { clip: "kebab", cost: "Food, not in the total", tall: 1, spot: "stand", say: "You drove, hiked and got jet-blasted. Eat." },

  "Jan 6|Pick up the cars": { clip: "cars", spot: "stand", say: "Keep left. Say it out loud. Keep left.", watch: ["8ES3aEcEDdQ", 115, "Living in St. Kitts and Nevis"] },
  "Jan 6|Start the hike": { clip: "liamuiga", cost: "Covered by the guide fee", name: "Mount Liamuiga", spot: "stand", say: "Vines, roots, mud. Halfway up, the trail stops being polite.", watch: ["DL4LC3OBDEg", 333, "Explorcation"] },
  "Jan 6|Crater rim": { clip: "crater", cost: "Covered by the guide fee", spot: "stand", say: "The trees stop. The ground drops. You're looking into a volcano.", watch: ["DL4LC3OBDEg", 463, "Explorcation"] },
  "Jan 6|Black Rocks": { clip: "blackrocks", spot: "stand", say: "Old lava, black as tar, with the Atlantic hitting it.", watch: ["HiJHYYm2Dyo", 138, "Manfromrock TV"] },
  "Jan 6|Timothy Hill": { clip: "timothy", spot: "stand", say: "Two seas in one frame. Rough Atlantic on one side, calm Caribbean on the other.", watch: ["2atQcFewiKY", 8, "IrixGuy's Adventure Channel"] },
  "Jan 6|Peninsula drive": { clip: "peninsula", tall: 1, spot: "stand", say: "Windows down, hills rolling past, water on both sides.", watch: ["S0Pi0BehfRw", 125, "Althea"] },

  "Jan 7|Taxi to the dive shop": { clip: "taxi", spot: "area", say: "First ones off the ship. The island is still waking up.", watch: ["2Ov478lU_Mo", 118, "SulkierLeader6", "an open-air taxi ride"] },
  "Jan 7|Scuba dive": { clip: "scuba", spot: "stand", say: "First breath underwater. Then the reef. Then, with luck, a turtle.", watch: ["i_2qPeNjEkk", 300, "Triton's Realm"] },
  "Jan 7|Magens Bay Beach": { clip: "magens", spot: "exact", say: "One long white curve of sand in a bay shaped like a heart.", watch: ["Z6XEednm_3Q", 525, "HRH Travel Adventures"] },

  "Jan 8|Off the ship": { clip: "ambercove", name: "Amber Cove", spot: "area", say: "Green mountains one side, your ship on the other. Wallets stay shut.", watch: ["16yox2nkPxc", 55, "Adventures Ahead"] },
  "Jan 8|Pool and lazy river": { clip: "pool", spot: "stand", say: "Get in. Lie back. Let the river do the work.", watch: ["16yox2nkPxc", 195, "Adventures Ahead"] },
  "Jan 8|27 Charcos on your own": { clip: "charcos", name: "27 Charcos", spot: "stand", say: "Climb up through the falls. Jump your way back down.", watch: ["Ka7r5YkNMEc", 360, "Replicate the Magic"] },

  "Jan 9|Thermal area": { clip: "thermal", tall: 1, spot: "stand", say: "Heat, steam, ice, repeat. Yesterday leaves your legs.", watch: ["a7mD0mK4mJc", 45, "The Newlywed Way"] },
  "Jan 9|Content hour": { clip: "content", cost: "Included", spot: "stand", say: "Crystal under your shoes, a sky made of screens overhead.", watch: ["RxtPU2Fqpa4", 35, "J-Hen Travel and Life"] },
  "Jan 9|Sky Lounge": { clip: "sky", cost: "Included", spot: "stand", say: "Nothing to do, and a whole ocean to do it in front of.", watch: ["GKdPuqnYyQk", 14, "Vacations By Di"] },
  "Jan 9|Horizon Bar": { clip: "horizon", cost: "Included", tall: 1, spot: "stand", night: 1, say: "Last night. The wake runs out behind you, all the way back.", watch: ["ekRDoaTZ8JU", 35, "TravelshareTravel"] },

  "Jan 10|Wynwood": { clip: "wynwood", cost: "Free murals. Wynwood Walls +{x}", spot: "area", say: "Same walls, daylight now. Eight of you, eight favourites.", watch: ["upaX-Im_yFo", 145, "UrbanPOV 4K"] },
  "Jan 10|Russian & Turkish Baths": { clip: "baths", spot: "stand", say: "Roast. Plunge. Gasp. Go again.", watch: ["P-Dc6u441DY", 295, "Russian Turkish Baths"] },
  "Jan 10|South Beach": { clip: "southbeach", spot: "exact", say: "Walk the sand till the light goes. Stay till the neon comes on.", watch: ["CT1TQSL9MmM", 1195, "MIami Walking Tours"] },
  "Jan 10|Little Havana": { clip: "havana", cost: "Food, not in the total", spot: "stand", night: 1, say: "Murals, coffee windows, music out of every door.", watch: ["I9yMxEpT_AQ", 5, "305 Spot"] },
  "Jan 10|Ball & Chain salsa": { clip: "salsa", tall: 1, cost: "Free class", spot: "stand", say: "Somebody will pull you onto the floor. Say yes.", watch: ["RxJhf_D9Nw4", 10, "Visually Blessed"] },
  "Jan 11|Fly home": { clip: "home", quiet: 1, cost: "Flight, not in the total", spot: "stand", night: 1, say: "The city goes small in the window. Case closed." }
};
/* polaroids on each folder cover */
window.COVERS = {
  "Jan 1": ["leave", "fly"], "Jan 2": ["sunrise", "sailaway"], "Jan 3": ["slides", "teppan"], "Jan 4": ["bowling", "carousel"],
  "Jan 5": ["maho", "cupecoy"], "Jan 6": ["liamuiga", "timothy"], "Jan 7": ["scuba", "magens"], "Jan 8": ["pool", "ambercove"],
  "Jan 9": ["sky", "horizon"], "Jan 10": ["southbeach", "havana"], "Jan 11": ["home", "horizon"]
};
