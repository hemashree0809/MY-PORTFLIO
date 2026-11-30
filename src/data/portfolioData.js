/**
 * Portfolio Data File — Hema Shree K
 * -----------------------------------
 * Sourced directly from official Resume.
 */

// Resolves the resume file relative to the app base URL in all deployment environments (Vercel, Netlify, GitHub Pages, custom domain)
const rawBase = import.meta.env.BASE_URL || './'
const basePrefix = rawBase.endsWith('/') ? rawBase : `${rawBase}/`
export const RESUME_URL = `${basePrefix}Hema_Shree_K_Resume_Updated.pdf`

export const P = {
  name: 'Hema Shree K',
  role: 'B.E. CSE (AI & ML) | Rajalakshmi Institute of Technology, Chennai',
  phone: '9159472190',
  location: 'Chennai, Tamil Nadu',
  email: 'hemakothand07@gmail.com',
  hero: 'CSE (AI & ML) undergraduate with hands-on internship experience in web development and applied machine learning. Exploring modern full-stack architectures, AI-assisted workflows, and robust software engineering.',
  story: 'A CSE (AI & ML) student at Rajalakshmi Institute of Technology with big dreams, a laptop, and an insatiable curiosity. From classroom fundamentals to late-night coding sessions, practical internships, and regional hackathons — it’s been an empowering journey of building, learning, and engineering solutions.',

  education: [
    {
      id: 'edu-be',
      degree: 'B.E. — Artificial Intelligence & Machine Learning',
      institution: 'Rajalakshmi Institute of Technology, Chennai',
      period: '2024–Present',
      status: 'PURSUING',
      score: 'CGPA: 8.2 / 10',
      details: 'Expected Graduation: 2028',
      coursework: [
        'Data Structures & Algorithms',
        'Object-Oriented Programming',
        'Database Management Systems',
        'Operating Systems',
        'Machine Learning'
      ]
    },
    {
      id: 'edu-hsc',
      degree: 'Higher Secondary Certificate (HSC)',
      institution: 'Thiruvallur District Model School, Thiruvallur',
      period: '2023–2024',
      score: 'Percentage: 89.83%',
      details: 'Computer Science & Mathematics · Tamil Nadu State Board'
    },
    {
      id: 'edu-sslc',
      degree: 'Secondary School Leaving Certificate (SSLC)',
      institution: 'R.M.J. Government Girls Higher Secondary School, Thiruvallur',
      period: '2021–2022',
      score: 'Percentage: 83.8%',
      details: 'Tamil Nadu State Board'
    }
  ],

  skills: [
    ['Programming Languages', ['Python', 'Java', 'C', 'JavaScript', 'SQL']],
    ['Frontend Development', ['HTML5', 'CSS3', 'React.js', 'Responsive Web Design']],
    ['Backend & APIs', ['Node.js', 'Express.js', 'Flask', 'REST APIs', 'JWT Authentication']],
    ['Databases & ORM', ['PostgreSQL', 'SQLite', 'Supabase', 'Prisma ORM']],
    ['AI & Machine Learning', ['NumPy', 'Pandas', 'Scikit-learn', 'Machine Learning Fundamentals', 'IBM Granite']],
    ['Mobile Development', ['Flutter', 'Dart']],
    ['Developer Tools', ['Git', 'GitHub', 'VS Code', 'Postman']],
    ['Computer Science Fundamentals', ['Data Structures & Algorithms', 'Object-Oriented Programming', 'Database Management Systems', 'Operating Systems']]
  ],

  learning: [
    'React.js',
    'Full-Stack Development',
    'Data Structures & Algorithms',
    'Machine Learning'
  ],

  experiences: [
    {
      id: 'e3',
      role: 'AI & Cloud Computing Intern',
      company: 'Edunet Foundation, AICTE & IBM SkillsBuild',
      period: '10/2026 – 11/2026',
      description: 'Developed an AI-powered Travel Planner Agent integrating artificial intelligence, cloud technologies, and personalized travel recommendations. Gained practical exposure to emerging technologies, including Agentic AI, Cyber Security, and Quantum Computing.',
      responsibilities: [
        'Developed an AI-powered Travel Planner Agent using IBM Granite.',
        'Integrated REST APIs for itinerary planning, budget estimation, transportation, accommodation, and personalized recommendations.',
        'Gained practical exposure to Agentic AI, IBM Cloud, IBM BoB, Cyber Security, and Quantum Computing.',
        'Successfully completed the four-week internship conducted from 12 October 2026 to 13 November 2026.'
      ],
      tags: ['Agentic AI', 'IBM Cloud', 'IBM Granite', 'REST API', 'Node.js', 'Express.js', 'IBM SkillsBuild']
    },
    {
      id: 'e1',
      role: 'Web Development Intern',
      company: 'RD Infotechnology (Virtual)',
      period: '06/2025 – 07/2025',
      description: 'Worked on responsive web pages using HTML, CSS, and JavaScript as part of internship tasks. Practised implementing layouts for different screen sizes and translating requirements into front-end components. Completed assigned development tasks and mini-projects within the internship workflow.',
      tags: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Web', 'UI Development']
    },
    {
      id: 'e2',
      role: 'AI Intern (Shell-Edunet Skills4Future Program)',
      company: 'Edunet Foundation, AICTE & Shell',
      period: '07/2025 – 08/2025',
      description: 'Worked on a deforestation detection classification project, exploring data preprocessing, feature extraction, model training, and evaluation. Reviewed model results and made improvements with mentor feedback. Presented the project’s approach and results at a regional showcase.',
      tags: ['Machine Learning', 'Python', 'Feature Extraction', 'Model Evaluation', 'AICTE & Shell']
    }
  ],

  hackathons: [],

  conferences: [
    {
      id: 'conf-aiaia-2026',
      title: 'ICGETEI 2026 (AIAIA) — Paper Presentation',
      organization: 'Amity University Rajasthan, Jaipur',
      eventDate: '19–21 Aug 2026',
      role: 'Participant',
      paperTitle: 'Energy-Aware Cluster-Based Routing Protocol for Underwater Communication Networks',
      image_url: `${basePrefix}certificates/aiaia-icgetei-2026-jaipur-conference.webp`
    }
  ],

  achievements: [
    'Participant – Saveetha Hackathon',
    'Participant – AIAIA 2026, Amity University Conference, Jaipur'
  ],

  links: [
    ['Resume', RESUME_URL],
    ['LinkedIn', 'https://www.linkedin.com/in/hema-shree-k-23a7a432b/'],
    ['GitHub', 'https://github.com/hemashree0809']
  ]
};

export const defaults = [
  {
    id: 'p1',
    kind: 'project',
    title: 'ISMO',
    subtitle: 'Full-Stack Project Management Platform',
    tech: 'React, Node.js, Express, PostgreSQL, Prisma ORM, JWT',
    description: 'A full-stack application for organizing projects and managing tasks, featuring JWT-based authentication, RESTful APIs and persistent data storage.',
    sourceUrl: 'https://github.com/hemashree0809/Project-Management-System',
    demoUrl: 'https://lnkd.in/p/gH7ZXjHV',
    image_url: `${basePrefix}images/ismo.png`
  },
  {
    id: 'p2',
    kind: 'project',
    title: 'TripMate AI',
    subtitle: 'AI-Powered Travel Planning Agent',
    tech: 'IBM Granite, Node.js, Express',
    description: 'An intelligent travel assistant that generates personalized itineraries, budget guidance, accommodation suggestions, transportation options and destination recommendations.',
    sourceUrl: 'https://github.com/hemashree0809/TRIP-PLANNER-AGENT',
    image_url: `${basePrefix}images/tripmate.png`
  },
  {
    id: 'p3',
    kind: 'project',
    title: 'CSS Parser',
    subtitle: 'CSS Parsing & Analysis Tool',
    tech: 'Python',
    description: 'A developer tool designed to parse and analyze CSS code, demonstrating structured parsing, programming logic and software testing.',
    sourceUrl: 'https://github.com/hemashree0809/skillfirst-labs-assessment',
    demoUrl: 'https://lnkd.in/p/gzMfSpzA',
    image_url: `${basePrefix}images/css-parser.png`
  },
  {
    id: 'p4',
    kind: 'project',
    title: 'ToDo App',
    subtitle: 'Mobile Task Management Application',
    tech: 'Flutter, Dart, Hive',
    description: 'A mobile application for creating, organizing and managing daily tasks with local data persistence.',
    demoUrl: 'https://lnkd.in/p/gsH44f_4',
    image_url: `${basePrefix}images/todo.png`
  },
  {
    id: 'c1',
    kind: 'certificate',
    title: 'Java Course - Mastering the Fundamentals',
    subtitle: 'Scaler Topics',
    year: '08 July 2025',
    category: 'Programming & DSA',
    image_url: `${basePrefix}certificates/scaler-java-fundamentals.webp`,
    isFeatured: true,
    featuredOrder: 2,
    isPublished: true
  },
  {
    id: 'c2',
    kind: 'certificate',
    title: 'Python for Data Science',
    subtitle: 'IBM Skills Network',
    year: '',
    category: 'AI & Machine Learning',
    image_url: `${basePrefix}certificates/ibm-python-for-data-science.webp`,
    isFeatured: true,
    featuredOrder: 3,
    isPublished: true
  },
  {
    id: 'c3',
    kind: 'certificate',
    title: 'Supervised Machine Learning: Regression and Classification',
    subtitle: 'DeepLearning.AI & Stanford University (Coursera)',
    year: 'Jul 12, 2026',
    category: 'AI & Machine Learning',
    credentialId: 'HMAXOOAG02V5',
    verifyUrl: 'https://coursera.org/verify/HMAXOOAG02V5',
    image_url: `${basePrefix}certificates/coursera-supervised-ml.webp`,
    pdfUrl: `${basePrefix}certificates/coursera-supervised-ml.pdf`,
    isFeatured: true,
    featuredOrder: 4,
    isPublished: true
  },
  {
    id: 'c4',
    kind: 'certificate',
    title: 'Introduction to Artificial Intelligence (AI)',
    subtitle: 'IBM, Coursera',
    year: 'Oct 21, 2025',
    category: 'AI & Machine Learning',
    credentialId: '0PCUJD4KERNK',
    verifyUrl: 'https://coursera.org/verify/0PCUJD4KERNK',
    image_url: `${basePrefix}certificates/coursera-ibm-intro-to-ai.webp`,
    isFeatured: false,
    isPublished: true
  },
  {
    id: 'c5',
    kind: 'certificate',
    title: 'Introduction to Software Engineering',
    subtitle: 'IBM, Coursera',
    year: 'Aug 14, 2025',
    category: 'Programming & DSA',
    credentialId: '25RKKNBMT2FX',
    verifyUrl: 'https://coursera.org/verify/25RKKNBMT2FX',
    image_url: `${basePrefix}certificates/coursera-ibm-intro-software-engineering.webp`,
    pdfUrl: `${basePrefix}certificates/coursera-ibm-intro-software-engineering.pdf`,
    isFeatured: false,
    isPublished: true
  },
  {
    id: 'c6',
    kind: 'certificate',
    title: 'HTML Tutorial',
    subtitle: 'W3Schools',
    year: 'Jul 31, 2025',
    category: 'Web Development',
    credentialId: '9I5M7YDJ43IG',
    verifyUrl: 'https://coursera.org/verify/9I5M7YDJ43IG',
    image_url: `${basePrefix}certificates/coursera-w3schools-html-tutorial.webp`,
    pdfUrl: `${basePrefix}certificates/coursera-w3schools-html-tutorial.pdf`,
    isFeatured: false,
    isPublished: true
  },
  {
    id: 'c7',
    kind: 'certificate',
    title: 'Python 101 for Data Science',
    subtitle: 'Cognitive Class (IBM)',
    year: 'March 30, 2025',
    category: 'AI & Machine Learning',
    credentialId: 'a3dc6a3917dc494e875c6e141c095478',
    verifyUrl: 'https://courses.cognitiveclass.ai/certificates/a3dc6a3917dc494e875c6e141c095478',
    image_url: `${basePrefix}certificates/cognitiveclass-python-101-data-science.webp`,
    isFeatured: false,
    isPublished: true
  },
  {
    id: 'c8',
    kind: 'certificate',
    title: 'Data Analysis Using Python',
    subtitle: 'IBM Skills Network',
    year: '',
    category: 'AI & Machine Learning',
    image_url: `${basePrefix}certificates/ibm-data-analysis-using-python.webp`,
    isFeatured: false,
    isPublished: true
  },
  {
    id: 'c9',
    kind: 'certificate',
    title: 'Python (Basic)',
    subtitle: 'HackerRank',
    year: '08 Jul, 2025',
    category: 'Programming & DSA',
    credentialId: '538B94682A18',
    image_url: `${basePrefix}certificates/hackerrank-python-basic.webp`,
    isFeatured: false,
    isPublished: true
  },
  {
    id: 'c10',
    kind: 'certificate',
    title: 'SQL for Beginners',
    subtitle: 'Scaler Topics',
    year: '17 July 2025',
    category: 'Programming & DSA',
    image_url: `${basePrefix}certificates/scaler-sql-for-beginners.webp`,
    isFeatured: false,
    isPublished: true
  },
  {
    id: 'c11',
    kind: 'certificate',
    title: 'Data Analytics Job Simulation',
    subtitle: 'Deloitte, Forage',
    year: 'October 28, 2026',
    category: 'AI & Machine Learning',
    credentialId: 'eZnBbR2y2W9asoFc4',
    image_url: `${basePrefix}certificates/deloitte-data-analytics-simulation.webp`,
    isFeatured: false,
    isPublished: true
  },
  {
    id: 'c12',
    kind: 'certificate',
    title: 'Design Thinking – A Primer',
    subtitle: 'NPTEL',
    year: 'Jan-Feb 2026',
    category: 'Other',
    credentialId: 'NPTEL26MG51S353413004',
    image_url: `${basePrefix}certificates/nptel-design-thinking-primer.webp`,
    pdfUrl: `${basePrefix}certificates/nptel-design-thinking-primer.pdf`,
    isFeatured: false,
    isPublished: true
  },
  {
    id: 'c13',
    kind: 'certificate',
    title: 'B1X',
    subtitle: 'AI Tools Workshop',
    year: 'October 31, 2026',
    category: 'AI & Machine Learning',
    image_url: `${basePrefix}certificates/b1x-ai-tools.webp`,
    isFeatured: true,
    featuredOrder: 1,
    isPublished: true
  },
  {
    id: 'c14',
    kind: 'certificate',
    title: 'TCS iON Career Edge – Young Professional',
    subtitle: 'TCS iON (Soft Skills, Communication Skills, Presentation Skills and Group Discussion)',
    year: '03 Aug 2025',
    category: 'Other',
    credentialId: '240640-28631569-1016',
    image_url: `${basePrefix}certificates/tcs-ion-career-edge-young-professional.webp`,
    isFeatured: false,
    isPublished: true
  },
  {
    id: 'c15',
    kind: 'certificate',
    title: 'SQL Basic Problem Solving Test',
    subtitle: 'SkillRack',
    year: '16-Jul-2025',
    category: 'Programming & DSA',
    credentialId: '579902/QKU',
    verifyUrl: 'https://www.SkillRack.com/cert/579902/QKU',
    image_url: `${basePrefix}certificates/skillrack-sql-basics.webp`,
    isFeatured: false,
    isPublished: true
  },
  {
    id: 'c16',
    kind: 'certificate',
    title: 'Python – 50 Problems',
    subtitle: 'SkillRack',
    year: '22-Feb-2025',
    category: 'Programming & DSA',
    credentialId: '554733/FTQ',
    verifyUrl: 'https://www.SkillRack.com/cert/554733/FTQ',
    image_url: `${basePrefix}certificates/skillrack-python-50-challenges.webp`,
    isFeatured: false,
    isPublished: true
  },
  {
    id: 'c17',
    kind: 'certificate',
    title: 'C – If-Else Problem Solving',
    subtitle: 'SkillRack',
    year: '18-Feb-2025',
    category: 'Programming & DSA',
    credentialId: '553987/DXV',
    verifyUrl: 'https://www.SkillRack.com/cert/553987/DXV',
    image_url: `${basePrefix}certificates/skillrack-c-if-else.webp`,
    isFeatured: false,
    isPublished: true
  },
  {
    id: 'c18',
    kind: 'certificate',
    title: 'ICGETEI 2026 — Paper Presentation (AIAIA)',
    subtitle: 'Amity University Rajasthan, Jaipur',
    year: '19–21 Aug 2026',
    category: 'Other',
    image_url: `${basePrefix}certificates/aiaia-icgetei-2026-jaipur-conference.webp`,
    isFeatured: false,
    isPublished: true
  }
];
