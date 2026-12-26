// A quick check of the player's text. It knows some mistakes that Spanish speakers often make:
// it is not a correction, and it says nothing about the rest of the text.

const NUMBER = "(?:two|three|four|five|six|seven|eight|nine|ten|\\d+|many|several|a few)";

const PATTERNS = [
  [/\bI(?:'m| am)(?: not)? agree\b/i, "Agree es un verbo: I agree, I don't agree."],
  [/\bpeople (?:is|was|has|does|doesn't|likes|thinks|wants|needs|says|lives|goes)\b/i, "People es plural: people are, people have, people think."],
  [/\b(?:informations|advices|furnitures|homeworks|equipments|luggages|knowledges|accommodations)\b/i, "Es incontable y no tiene plural. Para contar: a piece of..."],
  [/\b(?:childrens|childs|mans|womans|peoples)\b/i, "Plurales irregulares: children, men, women, people."],
  [/\bdepend(?:s|ed|ing)? of\b/i, "Depend va con on: it depends on."],
  [/\bthe most (?:of (?:the )?)?people\b/i, "«La mayoría de la gente» es most people, sin the."],
  [/\bexplain(?:ed|s)? (?:me|him|us|them|you)\b/i, "Explain something to somebody: explain it to me."],
  [/\bsa(?:y|ys|id) (?:me|him|us|them)\b/i, "Say something, pero tell somebody: he told me."],
  [/\b(?:in|by|for) the other hand\b/i, "«Por otro lado» es on the other hand."],
  [/\b(?:in|by|for) one hand\b/i, "«Por un lado» es on the one hand."],
  [/\bas (?:a )?conclusion\b/i, "«En conclusión» es in conclusion."],
  [/\bas result\b/i, "«Como resultado» es as a result."],
  [/\bfor to\b/i, "La finalidad va solo con to: to improve my English."],
  [/\bmore (?:better|worse|easier|cheaper|bigger|smaller|older|younger|faster|happier|earlier)\b/i, "El comparativo en -er no lleva more: better, easier."],
  [/\b(?:have|has|had) (?:\d+|[a-z]+(?:teen|ty)(?:-[a-z]+)?) years old\b/i, "La edad va con be: I am thirty years old."],
  [/\blisten(?:ed|s|ing)? (?:the|music|a|an|my)\b/i, "Listen lleva to: listen to music."],
  [/\barriv(?:e|es|ed|ing) to\b/i, "Arrive at (un lugar) o arrive in (una ciudad o país)."],
  [/\b(?:go|goes|went|going|come|came|arrived?) to home\b/i, "Con home no se usa to: go home."],
  [/\bdiscuss(?:ed|es|ing)? about\b/i, "Discuss va sin about: discuss the problem."],
  [/\baccording to me\b/i, "Para tu propia opinión: in my opinion o in my view."],
  [/\bin my point of view\b/i, "Se dice from my point of view."],
  [/\b(?:enjoy|avoid)(?:ed|s)? to\b/i, "Enjoy y avoid van con -ing: I enjoy reading."],
  [/\bsuggest(?:ed|s)? to (?!me|him|her|us|them|you|the|my|your|our|their|his)/i, "Suggest va con -ing o con that: I suggest going, I suggest that we go."],
  [/\blook(?:ing)? forward to (?:hear|see|meet|receive|know|visit|go|have|get|read)\b/i, "Look forward to va con -ing: I look forward to hearing from you."],
  [/\binterested on\b/i, "Interested va con in: interested in."],
  [/\bgood in (?:maths|english|spanish|french|german|languages|sports?|football|cooking|music|science|history|drawing|singing)\b/i, "«Bueno en algo» es good at: good at maths."],
  [/\bmarried with\b/i, "«Casado con» es married to."],
  [/\bdespite of\b/i, "Despite va sin of. Con of: in spite of."],
  [/\bin spite (?!of\b)/i, "In spite necesita of: in spite of."],
  [new RegExp(`\\bsince ${NUMBER} (?:years|months|weeks|days|hours)\\b(?! ago)`, "i"), "Con un periodo de tiempo se usa for: for three years."],
  [/\bin the last years\b(?! of)/i, "«En los últimos años» es in recent years o in the last few years."],
  [/\b(?:didn't|did not) (?!need\b|feed\b|succeed\b|proceed\b|exceed\b|embed\b|speed\b|bleed\b)\w+ed\b/i, "Después de did el verbo va en infinitivo: I didn't want."],
  [/\b(?:didn't|did not) (?:went|saw|had|came|took|gave|knew|thought|bought|found|got|made|said|told|was|were)\b/i, "Después de did el verbo va en infinitivo: I didn't go."],
  [/\b(?:can|could|should|must|might|would) to\b/i, "Los modales van sin to: I can go, I should go."],
  [/\b(?:want|wants|wanted|would like|'d like) that\b(?= (?:you|he|she|they|we|I|it)\b)/i, "Want + persona + to: I want you to come."],
  [/\bif I would\b/i, "Después de if no va would: if I had, if I were."],
  [/\bthere (?:is|was) (?:many|several|two|three|four|five|a lot of (?:people|things|places|problems))\b/i, "Con plural: there are, there were."],
  [/\ban (?:university|useful|european|uniform|one)\b/i, "Empieza por sonido de consonante: a university, a useful idea."],
  [/\ba (?:hour|honest|umbrella|idea|example|email|interesting|important|old|easy|english|opinion|advantage)\b/i, "Delante de sonido de vocal va an: an hour, an important thing."],
  [/\bis called like\b/i, "Call va sin like: it is called..."],
  [/\b(?:in|at) (?=(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b(?! (?:night|morning)'s))/i, "Con los días se usa on: on Monday."],
  [/\bwait(?:ed|s|ing)? (?:my|the bus|the train|your|him|her|you|them|me)\b/i, "Wait lleva for: wait for the bus."],
  [/\bask(?:ed|s|ing)? to (?:the|my|your|his|her|our|their)\b/i, "Ask va sin to: ask the teacher."],
  [/\benter(?:ed|s|ing)? (?:in|into|to) the\b/i, "Enter va sin preposición: enter the room."],
  [/\bbased in (?:a|the) (?:true|real|book|novel|story)\b/i, "«Basado en» es based on."],
  [/\bthinking in (?:chang|buy|go|mov|do|mak|tak|leav|start|visit|stud)\w*ing\b/i, "«Pensar en hacer algo» es thinking of + -ing."],
  [/\binsist(?:ed|s)? in\b/i, "Insist va con on: insist on paying."],
  [/\bresponsible of\b/i, "«Responsable de» es responsible for."],
  [/\bspen[dt]s? (?:\w+ ){1,4}in (?:clothes|food|books|games|shoes|travelling|going|buying)\b/i, "Spend money on something; spend time doing something."],
  [/\bwhat time you\b/i, "En las preguntas hace falta el auxiliar: what time do you...?"],
  [/\b(?:like|likes|liked|love|loves) (?:very much|a lot) (?!of\b|are\b|is\b|to\b|and\b|but\b|because\b|when\b|if\b|that\b|too\b|as\b|in\b|on\b|at\b|with\b|about\b)\w/i, "El complemento va pegado al verbo: I like football very much."],
  [/\b(?:go|goes|went|play|plays|eat|eats|do|does) always\b/i, "Always va delante del verbo principal: I always go."],
  [/\benough (?:old|big|good|tall|rich|strong|fast|small|cheap)\b(?! \w+s\b)/i, "Enough va detrás del adjetivo: old enough."],
  [/\b(?:house|car|city|town|room|film|book|man|woman|place|person) very (?:big|small|good|nice|old|beautiful|interesting|expensive|bad|friendly)\b/i, "El adjetivo va delante del sustantivo: a very big house."],
  [/\b(?:because|think) (?:is|was) (?:a|an|the|very|important|difficult|easy|impossible|necessary)\b/i, "Puede que falte el sujeto: because it is, I think it is."],
  [/\b(?:he|she|it) don't\b/i, "Con he, she, it: doesn't."],
  [/\b(?:we|you|they) was\b/i, "Con we, you, they: were."],
  [/(?:^|[.!?,;]\s+|\b(?:and|but|because|so) )(?:he|she) (?:work|live|like|want|think|play|study|speak|go|have|say|know)\b/im, "Con he, she, it el verbo lleva -s: she works."],
  [/\b(?:have|has) (?:\w+ )?(?:seen|been|gone|done|bought|met|had|visited|finished|made|eaten) (?:(?!since\b)[^.!?,]){0,25}\b(?:yesterday|last (?:week|month|year|night)|ago)\b/i, "Con yesterday, last week o ago se usa past simple: I saw her yesterday."],
  [/(?:^|[.!?]\s+|\b\w*(?:'ll|will) [^.!?,]{1,40} )when (?:I|you|we|they|he|she|it) will\b/im, "Después de when, hablando del futuro, se usa presente: when I get home."],
  [/(?:(?:^|[.!?]\s+|\b\w*(?:'ll|will) [^.!?,]{1,40} )if|\b(?:unless|until)) (?:I|we|they|he|she|it) will\b/im, "Después de if, unless y until se usa presente: if it rains."],
  [/\bfor (?:buy|learn|improve|get|see|visit|help|make|have|study|work on|find|speak)\b(?=\s+(?:a|the|my|your|some|more|better|english|bread|new|it|them|you)\b)/i, "La finalidad va con to: to buy bread."],
  [/\bwithout to\b/i, "Después de una preposición, -ing: without saying."],
  [/\b(?:let|lets|make|makes|made) (?:me|him|her|us|them) to\b/i, "Let y make van sin to: let me go, made me wait."],
  [/\b(?:mind|worth|finish|finished) to\b/i, "Va con -ing: worth visiting, would you mind opening."],
  [/\bcapable to\b/i, "Capable of + -ing, o able to + infinitivo."],
  [/\b(?:do|doing|did) (?:a|an|the) (?:phone call|call|effort|mistake|decision|photo|party|question|travel|favour to)\b/i, "Con esas palabras no se usa do: make a call, make an effort, make a mistake, take a photo, ask a question."],
  [/\bmak(?:e|es|ing) (?:me |you |us )?(?:a|an|the|my) (?:favour|photo|question|homework|exam|exercise|course|break)\b/i, "Con esas palabras no se usa make: do a favour, take a photo, ask a question, take an exam."],
  [/\b(?:have|has|had) (?:twelve|thirteen|\d+|ten|eleven|twenty|thirty|forty|fifty)(?:-\w+)? years(?! (?:of|to|left|before|and|ahead))\b/i, "La edad va con be: she is twelve."],
  [/\ban? (?:advice|information|furniture|homework|research|news|work|luggage|equipment|progress|weather)\b(?! (?:of|reading|project|centre|center|desk|agency|permit|channel|website|programme|session|book|colleague|day|team|paper|report|forecast|station|box|label))/i, "Es incontable y no lleva a: some advice, a piece of advice."],
  [/\bsuch an? (?:\w+ )?weather\b/i, "Weather es incontable: such terrible weather."],
  [/\bdifferents\b|\bimportants\b|\binterestings\b|\bothers (?:people|things|places|countries)\b/i, "Los adjetivos no tienen plural: different jobs, other people."],
  [/\bmuch (?:people|friends|things|places|books|problems|times|years|children|countries)\b/i, "Con contables en plural: many."],
  [/\bevery (?:days|weeks|years|students|people|persons|months)\b/i, "Every va con singular: every day, every student."],
  [/\bevery(?:body|one) (?:know|think|like|want|have|are|say|need|go|love)\b/i, "Everybody va con verbo en singular: everybody knows."],
  [/\ba friend of (?:me|him|us|them|you)\b/i, "«Un amigo mío» es a friend of mine."],
  [/\bone of (?:my|the|his|her|our|your|their) (?:friend|cousin|brother|sister|problem|thing|place|reason|student)\b/i, "One of my + plural: one of my cousins."],
  [/\b(?:don't|doesn't|didn't) (?:must|can|should|could)\b/i, "Los modales se niegan solos: can't, mustn't, shouldn't."],
  [/\b(?:mustn't|needn't|shouldn't|can't|couldn't|won't) to\b/i, "Los modales van sin to: you mustn't smoke."],
  [/\bi wish (?:I|he|she|we|they|you) (?:can|will|have|am|is|are)\b/i, "Wish va con un tiempo pasado: I wish I could."],
  [/\bthe (?:man|woman|person|girl|boy|people|friend|teacher) which\b/i, "Para personas: who o that."],
  [/\b(?:the (?:book|film|thing|place|only thing)|all|everything) what\b/i, "What no puede llevar delante el nombre al que se refiere: the book that, all that."],
  [/\bthe reason because\b/i, "«La razón por la que» es the reason why."],
  [/\b(?:was|were) happened\b/i, "Happen no va en pasiva: it happened."],
  [/\b(?:asked|wonder|know|tell) (?:me |him |her |us |you )?(?:where|when|what|why|how|if) (?:did|does) \w+ /i, "Las preguntas indirectas no llevan do ni did: he asked me where I lived."],
  [/\btold that\b/i, "Tell necesita a quién: told me that. Si no, said that."],
  [/\bsuggest(?:ed|s)? (?:me|him|us)\b/i, "Suggest something to somebody, o suggest that..."],
  [/\bthe last week\b (?=I|we|he|she|they)|\bthe next (?:week|month|year) (?:I|we|he|she|they)\b/i, "«La semana pasada, la próxima semana»: last week, next week, sin the."],
  [/\bassist(?:ed|s)? to\b/i, "«Asistir a» es attend: attend a class."],
  [/(?:^|[.!?]\s+)Is (?:important|necessary|difficult|easy|true|possible|better|good|very)\b[^.!?]*[.!]/m, "Falta el sujeto: It is important."],
  [/(?:^|[\s(“"])i(?=[\s,!?]|'(?:m|ve|ll|d)\b)/m, "El pronombre I va siempre en mayúscula."],
  [/\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|august|september|october|november|december|english|spanish|french|german|italian|spain|england|london|madrid)\b/, "Días, meses, idiomas y países van con mayúscula."],
];

const CONTRACTION = /\b\w+(?:n't|'re|'ve|'ll|'m)\b/i;
const INFORMAL = /\b(?:gonna|wanna|gotta|kids|loads of|cool|awesome|guys|stuff)\b/i;

export function countWords(text) {
  return (text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? []).length;
}

// Returns a list of { found, hint }.
export function proofread(text, formal) {
  const plain = text.replace(/[‘’´`]/g, "'");
  const patterns = formal
    ? [
        ...PATTERNS,
        [CONTRACTION, "En un texto formal se evitan las contracciones: do not, I am."],
        [INFORMAL, "Es una palabra informal para este tipo de texto."],
      ]
    : PATTERNS;
  const findings = patterns.flatMap(([pattern, hint]) => {
    const match = plain.match(pattern);
    return match ? [{ found: match[0].replace(/^[.!?\s(“"]+/, "").trim(), hint }] : [];
  });
  if (/\balthough\b[^.!?]*,\s*but\b/i.test(plain)) findings.push({ found: "although..., but", hint: "Although y but no van juntos en la misma frase: usa solo uno." });
  return findings;
}
