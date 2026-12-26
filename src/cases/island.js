// Story gaps: {right|wrong|wrong::explanation}. In every question, the first option is the right one.
export default {
  id: "island",
  level: "B2–C1",
  title: "The Keeper of Skerra",
  intro: "In 1998 a woman vanished from a Scottish island, and everybody believed that she had drowned. Then somebody found a tin under a floor.",
  people: [
    ["Ruth Calder", "She ran the weather station at the lighthouse. She disappeared in November 1998, aged 34."],
    ["Hamish Calder", "Ruth's brother, a fisherman. He died this spring."],
    ["Dr Ewan Lyle", "The only doctor on the island at the time."],
    ["Moira Baird", "She ran the post office. She still lives on Skerra."],
    ["Alan Reid", "The owner of the island's only factory. He lived on the mainland."],
  ],
  chapters: [
    {
      title: "A tin under the floor",
      steps: [
        {
          story: [
            "For more than twenty-five years, everybody on the island of Skerra {had believed|was believing|believes::Algo que duraba hasta un momento del pasado: past perfect. Además, believe no suele ir en continuo.} the same story. One night in November 1998, Ruth Calder, who ran the weather station at the lighthouse, took her boat out alone and fell into the sea. Her body {was never found|never found|has never finding::En pasiva: nadie encontró el cuerpo, was never found.}.",
            "The case {would have stayed|will have stayed|had stayed::Consecuencia irreal en el pasado: would have + participio.} closed for ever if her brother Hamish hadn't died this spring. While the new owners {were repairing|have repaired|had been repaired::Una acción en marcha cuando ocurrió otra: past continuous.} the floor of his house, they found an old biscuit tin. Somebody {had hidden|has hidden|was hidden::Many years earlier: antes de ese momento del pasado, past perfect. Y en activa.} it there many years earlier.",
            "Inside there were two things: a photograph and a one-way ferry ticket. Water had got into the tin. The photograph was covered in black mould, and the name on the ticket could no longer {be read|read|have read::Pasiva con modal: could be + participio.}. But the date was clear: the morning of 15 November 1998, only a few hours after Ruth {was supposed to have died|supposed to have died|has supposed to die::«Se suponía que había muerto»: be supposed to + have + participio.}.",
            "And so the tin has ended up on your desk. You {have been working|are working|work::Lleva seis años y sigue: present perfect continuous + for.} on unsolved cases for six years, and you have never seen one like this.",
          ],
        },
      ],
      clues: ["A one-way ferry ticket for 15 November 1998 was hidden in Hamish's house. The name can't be read.", "There was a photograph in the same tin, but it was too dirty to see."],
    },
    {
      title: "The empty boat",
      steps: [
        {
          read: [
            "The 1998 file is thin. Ruth's boat, the Petrel, was found at seven in the morning, drifting five miles south of the lighthouse. There was nobody on board. Her old blue coat was lying on the seat. “Went out alone at night and fell in,” the officer wrote. “An accident.”",
            "But the file also mentions several details that nobody seems to have thought about.",
            "The Petrel had an engine, and its tank was completely full. The oars were still on the jetty.",
            "The coastguard explained that the current had run north until two in the morning, and south after that. Any boat that left the lighthouse before two would have ended up on the northern rocks.",
            "Ruth had to send a weather reading to the mainland every three hours. The midnight reading arrived, and so did the three o'clock one. When the six o'clock reading didn't come, the alarm was raised.",
            "Finally, Ruth's winter coat and her walking boots were missing from her house.",
          ],
          words: { "to drift": "ir a la deriva", oars: "remos", jetty: "embarcadero", current: "corriente", reading: "medición", "to raise the alarm": "dar la alarma" },
        },
        {
          ask: "The tank was full and the oars were on the jetty. How did the boat get five miles south?",
          options: [
            "It must have drifted there: nobody can have been using the engine or the oars.",
            "Ruth must have been using the engine for hours before she fell in.",
            "Ruth might have rowed south and then taken the oars back to the jetty.",
          ],
          note: "Must have + participio para lo seguro, y can have en frase negativa (nobody can have been) para lo imposible.",
        },
        {
          ask: "The current ran north until two o'clock. When did the boat leave the lighthouse?",
          options: ["It can't have left before two.", "It must have left before two.", "It might have left at midnight."],
          note: "Si hubiera salido antes, habría acabado en las rocas del norte: can't have left.",
        },
        {
          ask: "The three o'clock reading reached the mainland. What does that mean?",
          options: [
            "There must still have been somebody at the lighthouse at three.",
            "The lighthouse must have been empty since midnight.",
            "Ruth can't have sent the midnight reading.",
          ],
          note: "Lo más natural es poner still delante de have: must still have been.",
        },
        {
          ask: "Her winter coat and her walking boots were missing. What can you say?",
          options: [
            "She might have been planning to walk somewhere.",
            "She must have been wearing the blue coat when she fell in.",
            "She can't have owned more than one coat.",
          ],
          note: "Es solo una posibilidad: might have been + -ing.",
        },
      ],
      clues: [
        "The boat drifted. Nobody was driving it, and it left after two o'clock.",
        "There was somebody at the lighthouse at three.",
        "Ruth's winter coat and walking boots were missing.",
      ],
    },
    {
      title: "The logbook",
      steps: [
        {
          read: [
            "Every reading had to be written in the logbook before it was typed into the machine and sent. The logbook is still in the evidence room, so you ask for it.",
            "The midnight entry is in Ruth's small, neat handwriting. The three o'clock entry is different. The numbers are bigger, and there is a short line through the middle of every seven. You look back through three years of entries: Ruth never wrote her sevens like that.",
            "On the first page, there is a rule in red letters: “If a reading does not arrive, the coastguard will start a search immediately.”",
          ],
          words: { logbook: "libro de registro", entry: "anotación", neat: "pulcro", search: "búsqueda" },
        },
        {
          ask: "What do the sevens tell you about the three o'clock entry?",
          options: [
            "It must have been written by somebody else.",
            "It must have written by somebody else.",
            "It can't have been written at the lighthouse.",
          ],
          note: "Deducción en pasiva: must have been + participio.",
        },
        {
          ask: "What if nobody had sent the three o'clock reading?",
          options: [
            "The coastguard would have started looking for Ruth three hours earlier.",
            "The coastguard will have started looking for Ruth three hours earlier.",
            "The coastguard would have started looking for Ruth three hours later.",
          ],
          note: "Situación irreal en el pasado: if + past perfect, would have + participio.",
        },
        {
          ask: "So why did that person write the entry?",
          options: [
            "They must have been trying to delay the search.",
            "They must have been trying to help the coastguard find Ruth.",
            "They can't have known that Ruth had gone.",
          ],
          note: "Must have been + -ing: deducción sobre algo que estaba en marcha. They sirve para una persona cuando no sabemos quién es.",
        },
      ],
      clues: ["Somebody else wrote the three o'clock entry, and put a line through every seven.", "That entry delayed the search by three hours."],
    },
    {
      title: "Four alibis",
      steps: [
        {
          read: [
            "Who was at the lighthouse at three o'clock? The file contains statements from the four people who knew Ruth best.",
            "HAMISH CALDER: “I was out fishing all night with three other men.” The harbour register confirms it: his boat came back at ten past six.",
            "DR EWAN LYLE: “I was at the Murrays' farm. Their baby was born at twenty past three.” The Murrays say that he never left the room.",
            "ALAN REID: “I was at home, on the mainland. I rang Ruth at about one, about some business.” The phone company confirms the call. There were no ferries between ten at night and half past five in the morning, and no other boat crossed that night.",
            "MOIRA BAIRD: “I went to bed at ten and slept until seven. I live alone, so I'm afraid nobody can confirm it.”",
            "There is one more statement, with a coffee stain on it. MR MURRAY, the baby's father: “I went outside for some air at about half past two, and I saw the post office van on the lighthouse road. Its lights were off.” Under it, an officer has written: “Tired. Probably dreamt it.”",
            "At the bottom of the file, you find a receipt for some stamps, signed by Moira Baird: 77 pence. There is a short line through each seven.",
          ],
          words: { statement: "declaración", stain: "mancha", receipt: "recibo", stamps: "sellos" },
        },
        {
          ask: "What do you conclude about Hamish?",
          options: [
            "He can't have been at the lighthouse at three: his boat was still at sea.",
            "He might have been at the lighthouse at three, since he was Ruth's brother.",
            "He must have written the entry before he went out fishing.",
          ],
          note: "Tres testigos y el registro del puerto: can't have been.",
        },
        {
          ask: "And Alan Reid?",
          options: [
            "He couldn't have reached the island in time, even if he had wanted to.",
            "He could have caught a ferry at two o'clock.",
            "He must have phoned Ruth from the post office.",
          ],
          note: "Couldn't have + participio: le habría sido imposible.",
        },
        {
          ask: "And Dr Lyle?",
          options: [
            "He can't have been writing in the logbook while he was delivering a baby.",
            "He must have left the farm before the baby was born.",
            "He may have written the entry, because nobody saw him that night.",
          ],
          note: "Can't have been + -ing: es imposible que estuviera haciendo eso en ese momento.",
        },
        {
          ask: "And Moira Baird?",
          options: [
            "If Mr Murray was right, she may not have been telling the truth.",
            "If Mr Murray was right, she must have been asleep.",
            "If Mr Murray was right, she can't have owned a van.",
          ],
          note: "May not have been + -ing: es posible que no estuviera diciendo la verdad.",
        },
      ],
      clues: [
        "Hamish was at sea, Dr Lyle was at the farm and Reid was on the mainland.",
        "Mr Murray saw the post office van on the lighthouse road at half past two.",
        "There are lines through the sevens on Moira's receipt.",
      ],
    },
    {
      title: "The envelope",
      steps: [
        {
          story: [
            "You still don't know why. So you search the newspapers from that winter, and there it is. In January 1999, a journalist {was sent|sent|has sent::El periodista recibió el sobre, no lo envió: pasiva, was sent.} an envelope by somebody who didn't give a name. It was full of photographs and notes, and they proved that Alan Reid's factory {had been pouring|has been pouring|was poured::Una actividad que duraba desde hacía años en ese momento: past perfect continuous.} chemicals into the sea for years.",
            "The notes {must have been made|must have made|must be made::Deducción sobre el pasado y en pasiva: must have been + participio.} by somebody who watched the sea every day. Reid {went|has gone|was gone::In 2003 es un momento terminado: past simple. Y go no va en pasiva.} to prison in 2003, and he never returned to Skerra.",
            "You read the old statements again. “I rang Ruth, about some business.” What business? Perhaps he {had discovered|has discovered|was discovered::Lo descubrió antes de llamarla: past perfect, y en activa.} what she knew. If she {had told|told|would have told::Situación irreal en el pasado: if + past perfect, nunca if + would.} the police, he would have lost everything.",
          ],
        },
        {
          order: [
            "Ruth sent the midnight reading.",
            "Alan Reid rang the lighthouse.",
            "The post office van went up the lighthouse road.",
            "Somebody wrote the three o'clock entry.",
            "The ferry left with an unknown passenger.",
            "The alarm was raised.",
            "Hamish found the empty boat.",
          ],
          text: [
            "You write a new report: “When Hamish found the empty boat, his sister had already been missing for hours. The alarm had been raised soon after the ferry left with an unknown passenger. By the time it left, somebody had written a false entry in the logbook. That person had driven up the lighthouse road in the post office van, more than an hour after Alan Reid had rung Ruth. She had answered his call about an hour after sending the midnight reading.”",
          ],
          note: "El informe va hacia atrás: cada past perfect (had + participio) cuenta algo anterior a lo que acabas de leer.",
        },
      ],
      clues: ["Ruth had proof against Alan Reid, and he rang her that night.", "In January 1999 the proof reached a newspaper."],
    },
    {
      title: "The photograph",
      steps: [
        {
          read: [
            "At last, the laboratory has cleaned the photograph from the tin, and you can see it clearly. A woman of about forty is laughing in front of a row of coloured wooden houses. You compare her face with the picture in the file. It is the same woman.",
            "On the wall behind her there is a poster for a music festival: “Bergen, 2004”.",
            "On the back, in small, neat handwriting, somebody has written: “Every November I think of that night. Thank you both for keeping my secret.”",
          ],
          words: { row: "hilera", poster: "cartel" },
        },
        {
          ask: "What does the photograph prove?",
          options: [
            "Ruth can't have drowned in 1998.",
            "Ruth must have drowned after the photograph was taken.",
            "The photograph must have been taken before 1998.",
          ],
          note: "Seguía viva en 2004: can't have drowned.",
        },
        {
          ask: "The photograph was hidden in Hamish's house. What does that tell you about him?",
          options: [
            "He must have found out that his sister was alive.",
            "He can't have known that his sister was alive.",
            "He should have found out that his sister was alive.",
          ],
          note: "Must have found out: lo deduces. Should have found out sería un reproche: «debería haberse enterado».",
        },
        {
          accuse: "“Thank you both for keeping my secret.” Hamish was one of them. Who was at the lighthouse at three o'clock that night?",
          culprit: "Moira Baird",
          replies: {
            "Hamish Calder": "His boat was at sea until ten past six. He can't have been at the lighthouse, although he learnt the truth later.",
            "Dr Ewan Lyle": "He was delivering a baby. The Murrays named their son after him.",
            "Alan Reid": "He was on the mainland, and he was the last person who would have helped Ruth.",
          },
          note: "Moira no tenía coartada, y su furgoneta estaba en la carretera del faro.",
        },
        {
          ask: "What is your strongest proof against Moira?",
          options: [
            "The sevens in the logbook are written like the ones on her receipt.",
            "She must have had a lot of stamps in the post office.",
            "She was the only person on the island who lived alone.",
          ],
          note: "La furgoneta la podría haber conducido otra persona. La letra, no.",
        },
        {
          read: [
            "Before you leave for Skerra, the laboratory rings. They have managed to read the name on the ticket: “R. Baird”.",
            "Moira is eighty-one now. She looks at your card and puts the kettle on. “I was wondering when somebody would come,” she says.",
            "“He told her on the phone that accidents happen at sea. So we gave him an accident. She walked to the harbour along the cliffs, with the hood of her winter coat over her face. I pushed the boat out, wrote those numbers and sent them. I was so frightened that I forgot to write like her.”",
            "“And Hamish?”",
            "“We couldn't tell him until Reid was in prison. He didn't speak to me for a year. Then the photograph came, with her old ferry ticket, and he brought me a fish every Friday until he died.”",
            "She writes a phone number on a piece of paper. There is a short line through the seven. “Ring her,” she says. “She's been waiting to come home.”",
            "On the last page of the file, you write: “No crime. No accident. Case closed.”",
          ],
          words: { kettle: "hervidor de agua", cliffs: "acantilados", hood: "capucha" },
        },
      ],
      clues: [],
    },
  ],
};
