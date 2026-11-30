/**
 * Centralized dialogue library for Dart (D'Artagnan) — Dustin's pet Demodog.
 * Short, punchy lines organized by interaction & page context.
 */

export const DART_DIALOGUES = {
  adoption: {
    landing: ['OW! Who delivered me?!'],
    approached: ["Psst... I'm in here!"],
    ignored: ['Hello?! Open the box!'],
    hover: ['Adopt me. Mostly harmless.'],
    clicked: ["Finally, I'm free!"]
  },

  introduction: [
    "I'm Dart! Got chocolate?",
    "I'm Dart. No refunds."
  ],

  returning: [
    'Back again? Got snacks?',
    'Welcome back, human.',
    'Missed me? Obviously.'
  ],

  cursorProximity: [
    'Personal space, human.',
    'Careful. I nibble.',
    'Oh. A floating arrow.'
  ],

  cursorFollowing: [
    'Where to? Snacks?',
    'Lead the way, human.',
    'Exploring? Count me in.'
  ],

  cursorStartled: [
    'WHY ARE YOU RUNNING?!',
    'WHOA! Slow down!',
    'Mind Flayer?! Where?!'
  ],

  cursorStopped: [
    'Did you just buffer?',
    'Hello? Earth to human?',
    'Staring contest. You lose.'
  ],

  cursorAvoidance: [
    'Wow. Abandoned again.',
    'Fine. Click without me.',
    'Leaving already?'
  ],

  hover: [
    'Take a picture.',
    'Pointy cursor. Watch it.',
    'Yes, I am adorable.'
  ],

  cursorCircling: [
    'Summoning a portal?',
    'Stop! Getting dizzy!',
    'Trying to trap me?'
  ],

  repeatedClicking: [
    'Excuse me?',
    'Did you poke me?',
    "That's my face!",
    'NOT A KEYBOARD!',
    'DUSTIN WAS NICER!',
    'Deleting your CSS.',
    'OPENING A PORTAL!',
    'Fine. Give me chocolate.'
  ],

  dragging: {
    pickup: ['PUT ME DOWN!'],
    slow: ['Is this kidnapping?'],
    fast: ['NOT A CURSOR TOY!'],
    heldLong: ['Going somewhere or what?']
  },

  falling: {
    smallDrop: ['Perfect landing.'],
    mediumDrop: ['Nobody saw that.'],
    largeFall: ['AAAAAAAAAA!'],
    afterLargeFall: ['HOW DARE YOU?!'],
    repeatedDrops: ['Calling Monster HR.'],
    recovering: ['Gravity. My enemy.']
  },

  walking: [
    'Daily patrol.',
    'Patrolling the DOM.',
    'Just strolling around.'
  ],

  running: ['ZOOMIES!', 'Monster coming through!'],

  climbing: [
    'Who needs stairs?',
    'Gravity is optional.',
    'Monster parkour!',
    'Responsive design.'
  ],

  jumping: ['Totally intentional.', 'Parkour!', 'Hup!'],

  cardPerched: [
    'KING OF THIS DIV!',
    'Mine now.',
    'Nice view up here.'
  ],

  sleeping: ['*demodog snores*', 'Zzz... chocolate...'],

  waking: ['*big petal yawn*', 'Snack time yet?'],

  hunger: [
    'Three Musketeers? Anyone?',
    'Got any chocolate?',
    'Will work for nougat.'
  ],

  idle: [
    'Human.exe stopped.',
    'Even Dustin paid attention.',
    'Wake me when hired.',
    'Got a job offer yet?',
    'Chocolate? Anyone?'
  ],

  recruiterInteractions: [
    'Hire her. Need bigger crate.',
    'She codes. I supervise.',
    'Hire her for snacks.'
  ],

  resumeInteractions: [
    'YES! The resume!',
    'Tell me you like it!'
  ],

  connectInteractions: {
    linkedin: ['Networking time!'],
    github: ["Don't check my commits."],
    email: ['Marketing strategy works!']
  },

  pageCommentary: {
    home: [
      "Welcome! I'm clearly the best feature.",
      'Her portfolio. My territory.',
      'She codes. I supervise.',
      'Oh, another human!',
      "Welcome to my website. Apparently, it's hers."
    ],
    story: [
      "Ah, the main character's backstory.",
      'Every hero needs an origin story.',
      'Character development unlocked!',
      "Look at her progress. I still can't open doors.",
      'Previously, on her life...'
    ],
    records: [
      'She has experience. I have emotional damage.',
      'She studies algorithms. I study snacks.',
      'Engineering? Sounds exhausting.',
      'She earns credits. I cause chaos.',
      'All that studying, and she adopted me?'
    ],
    projects: [
      'Hey, recruiters! This is the good stuff.',
      'She built these. I supervised.',
      'She fixes bugs. I eat them.',
      'Recruiters, take notes!',
      'My contribution? Emotional support.',
      'Surprisingly, nothing exploded.',
      "Look at these projects. You're welcome."
    ],
    skills: [
      'She speaks Python. I speak screaming.',
      'Even monsters fear CSS.',
      'She solves problems. I create them.',
      "Python? Where's the snake?",
      'My only technical skill is climbing.',
      "JavaScript? That's a different kind of monster."
    ],
    certs: [
      'All these certificates, and none for me?',
      "Apparently, screaming isn't a qualification.",
      'She collects certificates. I collect snacks.',
      "Where's my certificate for being adorable?",
      'Certified monster. No paperwork needed.',
      'Another certificate? Show-off.'
    ],
    connect: [
      "Go on, contact her. I'm tired of networking.",
      'Her resume is right there, human.',
      'Hire her. I need more chocolate.',
      "Please contact her. I'm not getting paid for this.",
      'My networking skills end here.',
      'LinkedIn exists for a reason, human.'
    ],
    contact: [
      "That's it? I haven't even been paid!",
      'Next season? I better get a raise.',
      'Wait, nobody told me we were ending!',
      'To be continued? What about my snacks?',
      'Finally, my shift is over.',
      'See you next season, human!'
    ]
  },

  projectCommentary: {
    ismo: ['Organize my chaos!', 'Fewer tasks, please.'],
    tripmate: ['Trips outside Upside Down?', 'One ticket to Hawkins.'],
    'css-parser': ['CSS? Pure sorcery.', 'Fix my positioning!'],
    todo: ['Todo: Eat. Sleep. Chaos.', 'Task 1: Existing. Done.']
  },

  portalFarewell: {
    notice: 'Wait... looks familiar.',
    approach: "That's my ride home!",
    turn: 'Before I go... hire her!',
    peek: 'Bring chocolate next season!',
    reappear: 'Missed me? Obviously.'
  }
}

/**
 * Picks a line while avoiding recently spoken lines.
 */
export function pickFreshLine(pool, recentHistory = []) {
  if (!Array.isArray(pool) || pool.length === 0) return ''
  const fresh = pool.filter((line) => !recentHistory.includes(line))
  const candidates = fresh.length > 0 ? fresh : pool
  return candidates[(Math.random() * candidates.length) | 0]
}

/**
 * Independent per-page shuffled dialogue selector without replacement.
 * Reshuffles a page's pool only after all lines for that page are used,
 * avoiding repeating the immediately preceding line across reshuffles.
 */
export function createPageDialogueSelector() {
  const bags = new Map()
  const lastByPage = new Map()

  const shuffle = (arr) => {
    const copy = arr.slice()
    for (let i = copy.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy
  }

  return {
    next(pageId) {
      const pool = DART_DIALOGUES.pageCommentary[pageId]
      if (!Array.isArray(pool) || pool.length === 0) return ''

      let bag = bags.get(pageId)
      if (!bag || bag.length === 0) {
        bag = shuffle(pool)
        const prev = lastByPage.get(pageId)
        if (prev && bag.length > 1 && bag[0] === prev) {
          ;[bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]]
        }
        bags.set(pageId, bag)
      }

      const line = bag.shift()
      lastByPage.set(pageId, line)
      return line
    }
  }
}
