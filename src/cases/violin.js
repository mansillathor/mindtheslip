// Story gaps: {right|wrong|wrong::explanation}. In every question, the first option is the right one.
export default {
  id: "violin",
  level: "B1–B2",
  title: "The Silent Violin",
  intro: "A storm, a small hotel by the sea and a violin worth two million pounds. Everybody was at dinner when it disappeared.",
  people: [
    ["Clara Voss", "A famous violinist. The violin is hers."],
    ["Oscar Bell", "Clara's manager. He travels everywhere with her."],
    ["Martin Hale", "The owner of the hotel, which is losing money."],
    ["Dora Finch", "She sells antiques. One of her legs is in plaster."],
    ["Ivy Chen", "A music student. She has come to hear Clara play."],
  ],
  chapters: [
    {
      title: "A storm at the Lantern Inn",
      steps: [
        {
          story: [
            "It {was raining|has rained|rains::El fondo de la escena va en past continuous: was raining.} hard when Clara Voss got to the Lantern Inn, a small hotel by the sea. She was a famous violinist, and she {was going to|is going to|has gone to::Un plan visto desde el pasado: was going to.} play in the village church the next day. She was travelling with her manager, Oscar Bell, and with a violin that somebody {had made|has made|was making::Trescientos años antes de ese momento: past perfect, had made.} in Italy three hundred years before. It was worth two million pounds.",
            "There were only two other guests that night. Dora Finch, who sold antiques, {had broken|has broken|was breaking::A month before sitúa la acción antes de otro momento del pasado: past perfect.} her leg a month before and couldn't climb stairs. Ivy Chen was a music student. She {had never heard|has never heard|didn't never hear::Experiencia hasta un momento del pasado: past perfect. Y never ya es negativo.} Clara play, and she was very excited.",
            "At a quarter to eight, Clara put the violin in its case, closed the window of Room 7 and {locked|was locking|has locked::Acciones que se suceden en una historia: past simple.} the door. At eight o'clock everybody sat down to dinner. Ten minutes later, while they {were eating|have eaten|eat::Una acción en marcha cuando ocurre otra: past continuous.} their soup, all the lights went out.",
            "The lights {came|have come|come::Fifteen minutes later cuenta el siguiente hecho de la historia: past simple.} on again fifteen minutes later. At twenty to nine, Clara went up to her room to get her phone. Then everybody heard her scream. The violin {had disappeared|has disappeared|was disappearing::Desapareció antes de que ella llegara: past perfect.}.",
          ],
        },
        {
          read: [
            "The storm has put the only road under water, so no car can leave. But you live in the village, ten minutes away on foot over the hill. You are the detective.",
            "You put on your boots and pick up your notebook.",
          ],
        },
      ],
      clues: ["Clara locked Room 7 at 7:45.", "The lights were out from 8:10 to 8:25.", "Clara found that the violin was missing at 8:40."],
    },
    {
      title: "Room 7",
      steps: [
        {
          read: [
            "Clara is sitting on the stairs. “When I came up, the door was locked,” she says. “I opened it with my key, which had been in my bag all evening. The violin wasn't there. I locked the door again and called you. Nobody else has been in, and I haven't told anybody what I saw.”",
            "“Good,” you say. “Please keep it that way.”",
            "There are only two keys to Room 7: Clara's, and the hotel's own key, which hangs on hook number 7 behind the reception desk. The lock on the door isn't damaged.",
            "You go in. The violin case is lying on the bed, open and empty. The window is open, and there is a pool of water on the floor under it. But the windowsill is completely dry. On the table there are some fresh flowers in a vase. The vase is empty: there isn't a drop of water in it.",
            "You look out. Below the window, the garden is soft and wet, and there isn't a single footprint.",
            "On your way out, you stop at the reception desk. The key to Room 7 is hanging on hook number 8.",
          ],
          words: { hook: "gancho", lock: "cerradura", pool: "charco", windowsill: "alféizar", vase: "jarrón", footprint: "huella" },
        },
        {
          ask: "The door was locked and the lock isn't damaged. What does that tell you?",
          options: ["The thief must have had a key.", "The thief can't have had a key.", "The thief must have broken the door."],
          note: "Must have + participio: estás seguro de que algo pasó.",
        },
        {
          ask: "There isn't a single footprint in the garden.",
          options: [
            "The thief can't have climbed in through the window.",
            "The thief must have climbed in through the window.",
            "The thief might have walked across the garden.",
          ],
          note: "Can't have + participio: estás seguro de que algo no pasó. Se dice can't have, no «mustn't have».",
        },
        {
          ask: "The floor is wet, but the windowsill is dry and the vase is empty.",
          options: [
            "Somebody must have poured the water from the vase onto the floor.",
            "The rain must have come in through the window.",
            "The water can't have come from the vase.",
          ],
          note: "Si hubiera entrado la lluvia, el alféizar estaría mojado. El agua tiene que haber salido del jarrón: must have poured.",
        },
        {
          ask: "Why did the thief open the window and pour the water?",
          options: [
            "To make us think that someone had come in from outside.",
            "To make us to think that someone has come in from outside.",
            "For making us think that someone comes in from outside.",
          ],
          note: "Make + persona + infinitivo sin to: make us think. La finalidad va con to, no con «for» + -ing.",
        },
        {
          ask: "The key to Room 7 is on hook number 8.",
          options: [
            "Somebody must have used it and put it back in the dark.",
            "Nobody can have touched it tonight.",
            "Clara must have left her own key there.",
          ],
          note: "La llave de Clara estaba en su bolso. Alguien usó la otra y, a oscuras, se equivocó de gancho: must have used.",
        },
      ],
      clues: [
        "The thief used the hotel's key and hung it on the wrong hook.",
        "Nobody came in through the window. The water on the floor came from the vase.",
        "Only you and Clara have seen the room.",
      ],
    },
    {
      title: "Four stories",
      steps: [
        {
          read: [
            "You talk to everybody, one by one, in the dining room. “Where were you when the lights went out?”",
            "MARTIN HALE: “I went down to the cellar with Rosa, the cook. She held the torch while I repaired the electricity. When the lights came on, we went back up together.” Rosa agrees: “I was with him the whole time.”",
            "DORA FINCH: “I stayed at the table with Clara. She hates storms, and she held my hand until the lights came on. I can't go anywhere without the lift, and the lift doesn't work without electricity! But I'll tell you something. When the lights came on, Oscar wasn't in his chair. He came in a minute later, and he was out of breath.”",
            "IVY CHEN: “I'd just gone out to phone my mother. I stood outside the front door, under the little roof. As soon as the lights went out, Tom, the receptionist, came out with a torch, and he stood next to me until I finished.” Her phone shows the call: from 8:08 to 8:28.",
            "OSCAR BELL: “I was at the table the whole time. I didn't move. Poor Clara! What kind of thief takes a violin and then empties a vase on the floor?”",
          ],
          words: { cellar: "sótano", torch: "linterna", "out of breath": "sin aliento" },
        },
        {
          ask: "What do you think about Martin?",
          options: [
            "He can't have taken the violin, because Rosa was with him in the cellar.",
            "He must have taken the violin, because the hotel is losing money.",
            "He might have taken the violin while Rosa was holding the torch.",
          ],
          note: "Tiene un motivo, pero estaba acompañado todo el tiempo: can't have taken.",
        },
        {
          ask: "And Dora?",
          options: [
            "She can't have gone up to Room 7: the lift wasn't working.",
            "She must have gone up in the lift while it was dark.",
            "She might have run up the stairs while it was dark.",
          ],
          note: "Con la pierna escayolada y sin ascensor, es imposible: can't have gone.",
        },
        {
          ask: "And Ivy?",
          options: [
            "She can't have been in Room 7: Tom was next to her while the lights were out.",
            "She must have phoned her mother from Room 7.",
            "She can't have been outside, because it was raining.",
          ],
          note: "Había un testigo a su lado: can't have been.",
        },
        {
          ask: "Oscar and Dora tell different stories. What can you say about Oscar at this point?",
          options: [
            "He might have left the table in the dark, but you need more proof.",
            "He can't have left the table, because he says so himself.",
            "He must have been in the cellar with Martin and Rosa.",
          ],
          note: "Might have + participio: es posible, pero todavía no es seguro.",
        },
      ],
      clues: [
        "Martin was in the cellar with Rosa.",
        "Dora and Clara were at the table together.",
        "Ivy was outside with Tom.",
        "Dora says that Oscar left the table. Oscar says that he didn't.",
      ],
    },
    {
      title: "What happened first?",
      steps: [
        {
          order: [
            "Ivy played the piano.",
            "Clara locked her room.",
            "Ivy went outside to phone.",
            "The lights went out.",
            "Somebody hung the key on the wrong hook.",
            "The lights came on again.",
            "Clara went upstairs and screamed.",
          ],
          text: [
            "Sergeant Nair, who has come from the village to help you, reads you her notes: “Clara went upstairs a little after the lights had come on again. Somebody had hung the key on the wrong hook while it was still dark. When the lights went out, Ivy had just gone outside to phone. Clara had locked her room before dinner, after she had listened to Ivy playing the piano in the lounge.”",
          ],
          note: "Past perfect (had + participio) marca lo que ocurrió antes, aunque se cuente después.",
        },
        {
          ask: "The lights were out for fifteen minutes, the road is under water and nobody has left the hotel. Where is the violin?",
          options: ["It must still be in the hotel.", "It can't still be in the hotel.", "It must have left the hotel by car."],
          note: "Deducción sobre el presente: must + infinitivo (must be), sin have.",
        },
      ],
      clues: ["Ivy played the piano in the lounge before dinner.", "The violin must still be in the hotel."],
    },
    {
      title: "The wrong note",
      steps: [
        {
          story: [
            "That night nobody {slept|has slept|sleeps::Un hecho terminado en una noche del pasado: past simple.} well. The next morning, while Oscar {was reading|has read|reads::Una acción en marcha cuando ocurre otra: past continuous.} the newspaper in the lounge, Ivy sat down at the piano. She {had only played|has only played|only plays::Había tocado solo unas notas antes de parar: past perfect.} a few notes when she stopped.",
            "“That's strange,” she said. “Yesterday it {sounded|has sounded|was sounded::Yesterday pide past simple. Sound no va en pasiva.} beautiful. Now the low notes are terrible.”",
            "Oscar jumped up. “Please don't play now!” he said. “Clara is still asleep.”",
            "“No, I'm not,” said a voice. Clara {was standing|has stood|stands::Ya estaba allí cuando la vieron: past continuous.} at the door.",
          ],
        },
        {
          ask: "Where is the violin?",
          options: [
            "It must be inside the piano.",
            "It can't be inside the piano.",
            "It must have been in the newspaper.",
          ],
          note: "El piano sonaba bien antes del robo y ahora suena mal: tiene que haber algo dentro. Deducción sobre el presente: must be.",
        },
        {
          story: [
            "You walked towards the piano, but at that moment Sergeant Nair {handed|was handed|has handed::Ella entrega la carta, así que va en activa y en past simple.} you a letter from an insurance company. A month before, Oscar {had insured|has insured|was insured::Ocurrió un mes antes: past perfect.} the violin for two million pounds. If nobody {had found|has found|would find::Situación irreal en el pasado: if + past perfect, would have + participio.} it, the money would have gone to him.",
          ],
        },
        {
          ask: "Think about what Oscar said: “What kind of thief takes a violin and then empties a vase on the floor?” Why is that important?",
          options: [
            "Nobody had told him about the vase, so he must have been in the room.",
            "Clara must have told him about the vase during dinner.",
            "He can't have known about the vase, so he must be innocent.",
          ],
          note: "Solo Clara y tú habíais visto la habitación. Si Oscar sabía lo del jarrón, tiene que haber estado allí: must have been.",
        },
      ],
      clues: ["The piano sounded fine yesterday, but it sounds wrong today.", "Oscar insured the violin a month ago.", "Oscar knew about the vase."],
    },
    {
      title: "Your accusation",
      steps: [
        {
          accuse: "Everybody is in the lounge. Who took the violin?",
          culprit: "Oscar Bell",
          replies: {
            "Martin Hale": "Rosa shakes her head. “He was with me in the cellar.” Martin can't have done it.",
            "Dora Finch": "Dora laughs and points at her leg. She can't have climbed the stairs in the dark.",
            "Ivy Chen": "“She was outside with me,” says Tom. Ivy can't have done it.",
          },
          note: "Oscar no tiene coartada: Dora vio su silla vacía.",
        },
        {
          ask: "“That's ridiculous!” says Oscar. “You can't prove it.” What is your strongest proof?",
          options: [
            "“You knew about the vase, but nobody had told you about it.”",
            "“You are Clara's manager, so it must have been you.”",
            "“You were reading the newspaper this morning.”",
          ],
          note: "Solo podía saberlo quien había estado en la habitación.",
        },
        {
          read: [
            "You open the lid of the piano. There, wrapped in a hotel towel, is the violin.",
            "Oscar sits down slowly. “I needed the money,” he says. “When the lights went out, I saw my chance. I took the key and ran upstairs. I opened the window and threw the water on the floor so that you would look for a stranger. I was going to move the violin to my car in the morning, but the road was under water. And then that girl started playing...”",
            "That evening, the village church is full. Clara lifts the violin, and for a moment nobody breathes. In the front row, next to Dora, Ivy hears her play at last.",
            "Case closed.",
          ],
          words: { lid: "tapa", "wrapped in": "envuelto en" },
        },
      ],
      clues: [],
    },
  ],
};
