import enquiryOptions from './enquiryOptions.json';
// Academy admissions contact on WhatsApp.
export const WHATSAPP_CONTACT_URL = 'https://wa.me/919016546909';

export type PageView = 'home' | 'about' | 'contact';

export type FacultyDept = 'all' | 'math' | 'science' | 'commerce';

export interface ProgramItem {
  id: string;
  tier: string;
  title: string;
  subtitle: string;
  classesLabel: string;
  defaultEnquiryClass: string;
  summary: string;
  schedule: string;
  batchCap: string;
  assessmentCadence: string;
  subjects: string[];
  syllabusDesc: string;
  syllabusItems: string[];
  outcomes: string[];
}

export interface FacultyMember {
  id: string;
  dept: Exclude<FacultyDept, 'all'>;
  deptLabel: string;
  name: string;
  role: string;
  qualification: string;
  experience: string;
  classes: string;
  defaultEnquiryClass: string;
  photo: string;
  bio: string;
  specialties: string[];
  highlights: string[];
}

export interface YearlyResult {
  photo?: string;
  year: number;
  passRate: number;
  topScore: string;
  topperName: string;
  initials: string;
  distinctionCount: string;
  highlightSubject: string;
}

export interface BoardTopper {
  photo?: string;
  id: string;
  cls: '10' | '12';
  year: number;
  name: string;
  initials: string;
  score: string;
  distinction: string;
  personalReview?: string;
  schoolRank?: string;
  accentTone: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  outcome: string;
}

export interface MethodStep {
  number: string;
  title: string;
  summary: string;
  detail: string;
  cadence: string;
}

export type FaqCategory = 'all' | 'schedules' | 'fees' | 'enrollment';

export interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'all'>;
  categoryLabel: string;
  question: string;
  answer: string;
  highlight?: string;
}

export const IMAGES = {
  heroClassroom: '/src/assets/images/hero_akshar_classroom_1795082720652.jpg',
  campusCollaboration: '/src/assets/images/campus_study_collaboration_1795082734430.jpg',
  rajesh: '/src/assets/images/faculty_rajesh_sharma_1795082718951.jpg',
  sneha: '/src/assets/images/faculty_sneha_kulkarni_1795082720774.jpg',
  amitabh: '/src/assets/images/faculty_amitabh_desai_1795082717365.jpg',
  kavita: '/src/assets/images/faculty_kavita_joshi_1795082718563.jpg',
};

export const COURSE_OFFERINGS = [
  {classes: '5th to 12th Science', medium: 'English Medium', boards: 'GSEB & CBSE'},
  {classes: '5th to 10th', medium: 'Gujarati Medium', boards: 'GSEB'},
];

export const HERO_METRICS = [
  { value: '5–12', label: 'Core Academic Classes', sub: 'English & Gujarati Medium Batches' },
  { value: '15 Yrs', label: 'Founder’s Teaching Experience', sub: 'Arun Sir · Mathematics & Science' },
  { value: '98.0%', label: 'Class 10 Board Pass Rate', sub: '2026 Academic Session' },
  { value: '18 Max', label: 'Students per Batch', sub: 'Guaranteed 1:1 doubt attention' },
];

export const BENTO_PILLARS = [
  {
    index: '01',
    title: 'Concept-First Classroom Teaching',
    lead: 'First-principles understanding replaces rote memorization.',
    description:
      'Every chapter begins with visual derivations, geometric intuition, and real-world applications so students can solve unfamiliar exam questions calmly.',
    metric: 'GSEB & CBSE Curriculum Coverage',
    span: 'lg:col-span-7',
  },
  {
    index: '02',
    title: 'Small-Batch Personal Attention',
    lead: 'Capped at 18 learners per mentor.',
    description:
      'Faculty know how every student thinks, spots conceptual gaps early, and runs dedicated weekly 1-on-1 doubt clinics before small misunderstandings compound.',
    metric: 'Weekly 1:1 Doubt Clinics',
    span: 'lg:col-span-5',
  },
  {
    index: '03',
    title: 'Structured Assessment Loop',
    lead: 'Board readiness built week by week.',
    description:
      'Chapter-wise diagnostic quizzes, timed board-pattern mock papers, and detailed answer-sheet markup train speed, presentation, and step-marking discipline.',
    metric: '24+ Full & Chapter Tests / Year',
    span: 'lg:col-span-5',
  },
  {
    index: '04',
    title: 'Transparent Parent Partnership',
    lead: 'Clear visibility without micromanagement.',
    description:
      'Parents receive structured attendance logs, chapter test scores, and monthly mentor review summaries so families and faculty stay aligned all year.',
    metric: 'Monthly 1:1 Parent Reviews',
    span: 'lg:col-span-7',
  },
];

export const PROGRAMS: ProgramItem[] = [
  {
    id: 'foundation',
    tier: 'Foundation Track',
    title: 'Classes 5–8 Foundation',
    subtitle: 'English Medium: 5–8 · Gujarati Medium: 7–8',
    classesLabel: 'Classes 5–8',
    defaultEnquiryClass: 'Class 8',
    summary:
      'English-medium coaching for Classes 5–8 (GSEB & CBSE) and Gujarati-medium coaching for Classes 7–8 (GSEB), with strong foundations in Mathematics, Science, and English.',
    schedule: 'Mon–Fri · 2 hrs / day',
    batchCap: 'Max 24 students',
    assessmentCadence: 'Weekly Concept Checks',
    subjects: ['Mathematics', 'General Science', 'English Grammar & Writing'],
    syllabusDesc:
      'Designed to spark curiosity, eliminate early math and science gaps, and build strong analytical habits before high school.',
    syllabusItems: [
      'Board-aligned Mathematics, Science, and English practice for the selected medium and curriculum',
      'Weekly concept-check quizzes and visual science demonstrations',
      'Guided homework discipline with dedicated doubt-clearing hours',
      'Monthly written progress summaries shared directly with parents',
    ],
    outcomes: [
      'Zero foundational backlog entering Class 9',
      'Confident step-by-step written expression in exams',
    ],
  },
  {
    id: 'board-prep',
    tier: 'Board Preparation',
    title: 'Classes 9–10 Board Mastery',
    subtitle: 'English & Gujarati Medium · Board exam preparation',
    classesLabel: 'Classes 9 & 10',
    defaultEnquiryClass: 'Class 10 (Board Batch)',
    summary:
      'English-medium coaching for GSEB & CBSE and Gujarati-medium coaching for GSEB, with structured revision, board-aligned problem solving, and timed mock exams for Classes 9–10.',
    schedule: 'Mon–Sat · 2.5 hrs / day',
    batchCap: 'Max 24 students',
    assessmentCadence: 'Bi-Weekly Timed Papers',
    subjects: ['Mathematics', 'Physics & Chemistry', 'Biology', 'English'],
    syllabusDesc:
      'Comprehensive board exam readiness built through structured revision cycles, exemplar practice, and individual answer-sheet coaching.',
    syllabusItems: [
      'GSEB textbook practice or CBSE NCERT and Exemplar preparation, with past board papers',
      'Bi-weekly full-length timed mock exams with line-by-line answer-sheet feedback',
      'Dedicated formula handbooks and chapter-end mind maps for rapid revision',
      'Individual parent-teacher progress reviews every month',
    ],
    outcomes: [
      'Calm time management across 3-hour board papers',
      'Consistent 90%+ mastery in Mathematics and Science',
    ],
  },
  {
    id: 'higher-secondary',
    tier: 'Higher Secondary',
    title: 'Classes 11–12 Science',
    subtitle: 'English Medium · Board + GUJCET + JEE + NEET',
    classesLabel: 'Classes 11 & 12',
    defaultEnquiryClass: 'Class 12 (Board Batch)',
    summary:
      'English-medium Science coaching for Classes 11–12 under GSEB & CBSE, with conceptual teaching, numerical problem-solving workshops, and Board, GUJCET, JEE and NEET preparation.',
    schedule: 'Mon–Sat · 3 hrs / day',
    batchCap: 'Max 24 students',
    assessmentCadence: 'Pre-Board Test Series',
    subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology'],
    syllabusDesc:
      'Concept-focused Science preparation for GSEB & CBSE higher secondary students in English medium.',
    syllabusItems: [
      'Focused Science batches covering Physics, Chemistry, Mathematics, and Biology',
      'Numerical problem-solving workshops, derivations clinics & formula handbooks',
      'Board-aligned theory, diagrams, and numerical practice for GSEB & CBSE Science learners',
      'Pre-board test series simulating official board marking schemes',
    ],
    outcomes: [
      'High-scoring numerical accuracy and structured derivations',
      'Complete syllabus revision finished 60 days ahead of finals',
    ],
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'aarav',
    quote:
      'The teachers broke down tough calculus and geometry chapters step by step. Regular Sunday chapter tests and 1-on-1 doubt sessions helped me walk into my board exams calm and prepared.',
    author: 'Aarav S.',
    role: 'Class 10 Board Student · Batch 2025–26',
    outcome: 'Improved Maths mock scores from 74% to 95% in two terms',
  },
  {
    id: 'patel-parent',
    quote:
      'What stood out for our family was the focus on strong fundamentals and honest monthly progress reviews. We never had to guess how our child was performing before finals.',
    author: 'Mrs. N. Patel',
    role: 'Parent of Class 10 Student · Gujarat',
    outcome: 'Consistent 90%+ scores across all three school term exams',
  },
  {
    id: 'diya',
    quote:
      'Structured revision timetables and personal attention made the entire Class 12 syllabus feel completely manageable without last-minute exam panic.',
    author: 'Diya M.',
    role: 'Class 12 Science Student · Batch 2025–26',
    outcome: 'Completed 10 full-length pre-board papers prior to board finals',
  },
];

export const CORE_VALUES = [
  {
    number: '01',
    title: 'Clarity',
    description:
      'We simplify dense chapters using visual intuition, concrete examples, and logical step-by-step problem solving so concepts stick permanently.',
  },
  {
    number: '02',
    title: 'Consistency',
    description:
      'Steady weekly practice sheets and predictable chapter assessments cultivate quiet discipline and eliminate last-minute exam anxiety.',
  },
  {
    number: '03',
    title: 'Care',
    description:
      'Every student thinks and learns at their own rhythm. Our mentors stay approachable, patient, and invested in every learner’s confidence.',
  },
];

export const METHOD_STEPS: MethodStep[] = [
  {
    number: '01',
    title: 'Assess',
    summary: 'Pinpoint baseline strengths and hidden gaps.',
    detail:
      'Every new student begins with a calm diagnostic check across core fundamentals so faculty know exactly where to reinforce and where to accelerate.',
    cadence: 'Week 1 Onboarding',
  },
  {
    number: '02',
    title: 'Explain',
    summary: 'Teach from first principles with live interaction.',
    detail:
      'Small classes allow mentors to derive concepts visually on the board, ask checking questions in real time, and ensure every learner follows before moving ahead.',
    cadence: 'Daily Classroom Sessions',
  },
  {
    number: '03',
    title: 'Practice',
    summary: 'Reinforce fluency through curated worksheets.',
    detail:
      'Students work through structured daily practice problems (DPPs), NCERT Exemplar sets, and timed past-year board questions with clear step-marking guidance.',
    cadence: 'Weekly Chapter Sheets',
  },
  {
    number: '04',
    title: 'Improve',
    summary: 'Close gaps with 1-on-1 reviews and parent updates.',
    detail:
      'Every graded test is followed by error analysis, targeted doubt-clearing clinics, and transparent monthly updates shared directly with parents.',
    cadence: 'Monthly Mastery Loop',
  },
];

export const ACADEMY_PILLARS = [
  { num: '01', text: 'Clear concepts taught from first principles' },
  { num: '02', text: 'Structured weekly practice with clear purpose' },
  { num: '03', text: 'Track every chapter milestone and mock paper' },
  { num: '04', text: 'Celebrate steady, measurable student progress' },
];

export const DEMO_SLOTS = enquiryOptions.demoSlots;
export const CLASS_OPTIONS = enquiryOptions.classes;

export const FAQS: FaqItem[] = [
  {
    id: 'batch-schedules',
    category: 'schedules',
    categoryLabel: 'Class Schedules',
    question: 'What are the weekly class schedules and batch timings for Classes 5–12?',
    answer:
      'Foundation batches (Classes 5–8) run Monday to Friday for 2 hours daily. Board Mastery batches (Classes 9–10) run Monday to Saturday for 2.5 hours daily, and Higher Secondary Science batches (Classes 11–12) run Monday to Saturday for 3 hours daily. English-medium batches cover Classes 5–12 Science for GSEB & CBSE; Gujarati-medium batches cover Classes 7–10 for GSEB. Multiple after-school evening slots (4:00 PM – 7:00 PM) and Saturday morning clinics are available to fit school schedules.',
    highlight: 'Mon–Fri (Classes 5–8) · Mon–Sat (Classes 9–12)',
  },
  {
    id: 'batch-size',
    category: 'schedules',
    categoryLabel: 'Class Schedules',
    question: 'How many students are in each batch, and what if my child misses a class?',
    answer:
      'Foundation batches are capped at 16 students and Board batches at 18 students so mentors monitor every notebook personally. If a student misses a session due to illness or school exams, they receive concise chapter notes and a scheduled 1-on-1 backup clinic with their subject faculty the same week.',
    highlight: 'Max 16–18 learners per batch · Weekly backup clinics',
  },
  {
    id: 'assessments-schedule',
    category: 'schedules',
    categoryLabel: 'Class Schedules',
    question: 'When are chapter tests and parent progress reviews scheduled?',
    answer:
      'Short concept-check quizzes run every Friday or Saturday, while full-length timed mock papers take place every alternate weekend for Classes 9–12. Graded answer sheets with step-marking feedback are shared within 48 hours, followed by monthly parent-mentor reviews.',
    highlight: 'Weekly quizzes · Bi-weekly timed board mocks',
  },
  {
    id: 'fee-structure',
    category: 'fees',
    categoryLabel: 'Fee Structures',
    question: 'How is the fee structure organized, and are installment plans available?',
    answer:
      'Tuition fees are structured transparently by class tier (Foundation 5–8, Board Prep 9–10, Higher Secondary 11–12) and subject stream. Families can choose between annual payment or convenient quarterly / term-wise installment schedules with zero hidden charges.',
    highlight: 'Quarterly & term-wise installments · Zero hidden fees',
  },
  {
    id: 'study-material-included',
    category: 'fees',
    categoryLabel: 'Fee Structures',
    question: 'Are printed notes, worksheets, and mock test series included in the fee?',
    answer:
      'Yes. Every enrolled student receives printed chapter workbooks, NCERT Exemplar practice sheets, formula handbooks, and full-length pre-board test series papers as part of the standard academic fee—no separate material fees are billed later.',
    highlight: 'Workbooks, formula handbooks & pre-board mocks included',
  },
  {
    id: 'scholarships-concessions',
    category: 'fees',
    categoryLabel: 'Fee Structures',
    question: 'Do you offer sibling concessions or merit-based scholarships?',
    answer:
      'Yes. Families enrolling two or more children receive a sibling tuition concession. Students who demonstrate strong academic performance in their prior school exams or our onboarding diagnostic assessment are also eligible for merit-based fee support.',
    highlight: 'Sibling concessions & academic merit support available',
  },
  {
    id: 'enrollment-steps',
    category: 'enrollment',
    categoryLabel: 'Enrollment Process',
    question: 'What is the step-by-step admission and enrollment process?',
    answer:
      'Enrollment takes four simple steps: (1) Reserve a complimentary 45-minute demo class online or by phone, (2) attend the live classroom session with your child, (3) complete a calm 20-minute baseline diagnostic and 1-on-1 counselling chat to select the ideal batch slot, and (4) confirm admission by submitting the registration form and initial term installment.',
    highlight: 'Free demo class -> Baseline check -> Batch match -> Confirm seat',
  },
  {
    id: 'mid-term-joining',
    category: 'enrollment',
    categoryLabel: 'Enrollment Process',
    question: 'Can a student enroll mid-term or switch batch timings later?',
    answer:
      'Yes, subject to seat availability within our 18-student batch cap. Students joining mid-term receive a structured 2-week bridge plan with extra doubt clinics to cover earlier chapters smoothly, and batch timing switches can be requested whenever school timetables change.',
    highlight: 'Structured bridge support for mid-term admissions',
  },
  {
    id: 'demo-cost',
    category: 'enrollment',
    categoryLabel: 'Enrollment Process',
    question: 'Is there any fee or obligation for booking a demo class?',
    answer:
      'Not at all. Our demo class and academic counselling conversation are completely free and carry zero obligation—giving both parents and students a clear feel for our teaching clarity before making a decision.',
    highlight: '100% complimentary demo class & parent counselling',
  },
];
