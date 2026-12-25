import 'dotenv/config';
import mongoose from 'mongoose';
import * as bcrypt from 'bcrypt';
import { Profile, ProfileSchema } from '../profile/profile.schema.js';
import { Skill, SkillSchema } from '../skills/skill.schema.js';
import { Experience, ExperienceSchema } from '../experience/experience.schema.js';
import { Project, ProjectSchema } from '../projects/project.schema.js';
import { Education, EducationSchema } from '../education/education.schema.js';
import { User, UserSchema } from '../auth/user.schema.js';

const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/portfolio-book';
const ADMIN_EMAIL = process.env.ADMIN_SEED_EMAIL ?? 'nigmanand.dev@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_SEED_PASSWORD;

async function seed() {
  if (!ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_SEED_PASSWORD in your .env before seeding.');
  }

  await mongoose.connect(MONGODB_URI);
  console.log(`Connected to ${MONGODB_URI}`);

  const ProfileModel = mongoose.model(Profile.name, ProfileSchema);
  const SkillModel = mongoose.model(Skill.name, SkillSchema);
  const ExperienceModel = mongoose.model(Experience.name, ExperienceSchema);
  const ProjectModel = mongoose.model(Project.name, ProjectSchema);
  const EducationModel = mongoose.model(Education.name, EducationSchema);
  const UserModel = mongoose.model(User.name, UserSchema);

  await ProfileModel.deleteMany({});
  await SkillModel.deleteMany({});
  await ExperienceModel.deleteMany({});
  await ProjectModel.deleteMany({});
  await EducationModel.deleteMany({});

  await ProfileModel.create({
    name: 'Nigmanand Das',
    title: 'AI/LLM Engineer | Backend Engineer',
    location: 'Noida, India',
    email: 'nigmanand.dev@gmail.com',
    phone: '+91 85957 01049',
    linkedinUrl: '',
    githubUrl: '',
    summary:
      'AI/LLM-focused Software Engineer with 3+ years of experience building Python backend applications, LLM-powered systems, and production integrations. Built the RAG architecture, embedding pipeline, and Pinecone retrieval layer for NavGurukul\u2019s AI Interviewer, used by approximately 900 learners. Designed and ran an event-driven voice-agent system for automated parent outreach, tested across approximately 22,000 calls with prompt A/B testing. Led backend architecture for TAP Buddy, supporting communication workflows across 2,700+ schools. Strong background in multi-provider LLM integration, retrieval systems, asynchronous processing, and cost-aware AI application design.',
  });

  const skills: { name: string; category: string }[] = [
    { name: 'Python', category: 'Programming Languages' },
    { name: 'JavaScript', category: 'Programming Languages' },
    { name: 'TypeScript', category: 'Programming Languages' },
    { name: 'SQL', category: 'Programming Languages' },
    { name: 'RAG', category: 'AI/LLM Engineering' },
    { name: 'Embeddings', category: 'AI/LLM Engineering' },
    { name: 'Prompt Engineering', category: 'AI/LLM Engineering' },
    { name: 'Context Management', category: 'AI/LLM Engineering' },
    { name: 'LLM Output Evaluation', category: 'AI/LLM Engineering' },
    { name: 'OpenAI', category: 'AI/LLM Engineering' },
    { name: 'Anthropic', category: 'AI/LLM Engineering' },
    { name: 'Google Gemini', category: 'AI/LLM Engineering' },
    { name: 'DeepSeek', category: 'AI/LLM Engineering' },
    { name: 'LangChain', category: 'AI/LLM Engineering' },
    { name: 'Pinecone', category: 'AI/LLM Engineering' },
    { name: 'FastAPI', category: 'Backend Development' },
    { name: 'Frappe', category: 'Backend Development' },
    { name: 'Node.js', category: 'Backend Development' },
    { name: 'Express.js', category: 'Backend Development' },
    { name: 'NestJS', category: 'Backend Development' },
    { name: 'REST APIs', category: 'Backend Development' },
    { name: 'Webhook Integration', category: 'Backend Development' },
    { name: 'WhatsApp APIs', category: 'Backend Development' },
    { name: 'Glific', category: 'Backend Development' },
    { name: 'PostgreSQL', category: 'Databases and Data Systems' },
    { name: 'MariaDB', category: 'Databases and Data Systems' },
    { name: 'Redis', category: 'Databases and Data Systems' },
    { name: 'MongoDB', category: 'Databases and Data Systems' },
    { name: 'Google BigQuery', category: 'Databases and Data Systems' },
    { name: 'AWS Amplify', category: 'Cloud and Engineering' },
    { name: 'Docker', category: 'Cloud and Engineering' },
    { name: 'GitHub Actions', category: 'Cloud and Engineering' },
    { name: 'CI/CD', category: 'Cloud and Engineering' },
    { name: 'Unit Testing', category: 'Cloud and Engineering' },
    { name: 'Integration Testing', category: 'Cloud and Engineering' },
    { name: 'Logging', category: 'Cloud and Engineering' },
    { name: 'Monitoring', category: 'Cloud and Engineering' },
    { name: 'React', category: 'Frontend' },
    { name: 'Next.js', category: 'Frontend' },
    { name: 'Vite', category: 'Frontend' },
    { name: 'Tailwind CSS', category: 'Frontend' },
    { name: 'CSS', category: 'Frontend' },
  ];
  await SkillModel.insertMany(skills.map((s, i) => ({ ...s, order: i })));

  await ExperienceModel.insertMany([
    {
      role: 'AI Engineer \u2013 Backend & Integrations (Consultant)',
      organization: 'MentorMe Foundation (The Apprentice Project)',
      location: 'Remote | Consulting Engagement',
      startDate: 'Apr 2026',
      endDate: 'Oct 2026',
      isCurrent: false,
      order: 0,
      bullets: [
        'Led backend architecture and data modeling for TAP Buddy, translating product requirements into backend services and Frappe application structures.',
        'Engineered asynchronous message-processing workflows with queue-based dispatch, webhook handling, retries, idempotency, and duplicate-dispatch prevention; tracked delivery status via WhatsApp callbacks to catch silent failures, and batched status updates hourly to reduce per-request server costs at scale.',
        'Designed and built the voice-calling feature: an event-driven system that monitored student task completion in Google BigQuery, triggered two-way Vocal Labs calls to parents, and ran two rounds of prompt A/B testing across approximately 22,000 calls to optimise response clarity and reduce call length from 7\u20138 minutes to 1\u20132 minutes through prompt design.',
        'Integrated LLM APIs including OpenAI, Google Gemini, and Anthropic into application workflows.',
      ],
    },
    {
      role: 'Software Engineer \u2013 Full-Stack & AI Applications',
      organization: 'NavGurukul Foundation for Social Welfare',
      location: 'India',
      startDate: 'Apr 2023',
      endDate: null,
      isCurrent: true,
      order: 1,
      bullets: [
        'Built and maintained web applications and learning products spanning backend services, APIs, databases, frontend interfaces, and AI integrations.',
        'Built the RAG architecture, embedding pipeline, and Pinecone and LangChain retrieval layer for the AI Interviewer; designed an LLM-based completeness gate that checks student projects against mandatory curriculum topics before the interview begins, avoiding wasted tokens on incomplete submissions.',
        'Built the Flowchart Learner AI tutor with multi-provider LLM routing, a model-scored gate to enforce answer depth across 6 learning stages, and usage tracking via Mixpanel; identified and fixed session-merge bugs through data-driven iteration on real learner behaviour.',
        'Mentored 250+ students in software development, full-stack engineering, and applied AI through project-based learning.',
      ],
    },
  ]);

  await ProjectModel.insertMany([
    {
      slug: 'flowchart-learner',
      title: 'Flowchart Learner',
      subtitle: 'Context-Augmented LLM Tutoring Platform (NavGurukul)',
      order: 0,
      published: true,
      bullets: [
        'Built a Socratic AI tutor injecting problem description, I/O schema, test cases, and live canvas state into prompts across 6 learning stages; includes a two-tier solution checker where DeepSeek validates flowchart logic and executes a generated solve() function in a sandboxed Web Worker; used by approximately 800\u2013900 learners across NavGurukul campuses.',
        'Engineered multi-provider LLM routing (DeepSeek for tutoring and code gen, Gemini for sketch-to-flowchart) with dynamic fallback, 3-tier JSON parsing for malformed responses, and prompt optimization to reduce token usage.',
        'Tracked learner progress via Mixpanel; identified from usage data that students gave shallow answers and advanced too easily, then added a model-scored gate where the LLM evaluates answer depth before unlocking the next stage; also resolved session-merge bugs causing errors on return visits.',
        'Tested the tutor against a set of test cases and iterated prompts after reviewing real outputs.',
      ],
      technologies: ['React 19', 'TypeScript', 'Vite', 'Google Gemini API', 'DeepSeek', 'AWS Amplify', 'ReactFlow', 'Jest', 'Tailwind CSS', 'Web Workers'],
    },
    {
      slug: 'tap-buddy',
      title: 'TAP Buddy',
      subtitle: 'WhatsApp Messaging and Backend Infrastructure',
      order: 1,
      published: true,
      bullets: [
        'Led backend architecture and Frappe data modeling for a large-scale WhatsApp communication platform spanning 2,700+ schools and approximately 6,000\u20138,000 WhatsApp groups, handling around 50,000 messages per week.',
        'Engineered delivery tracking via WhatsApp status callbacks, failure logging, and an hourly batched update queue to reduce server costs at scale.',
      ],
      technologies: ['Python', 'Frappe', 'Redis', 'PostgreSQL', 'MariaDB', 'Glific', 'WhatsApp APIs', 'Google BigQuery'],
    },
    {
      slug: 'voice-calling-workflow',
      title: 'Voice-Calling Workflow',
      subtitle: 'Automated Parent Outreach',
      order: 2,
      published: true,
      bullets: [
        'Built an event-driven voice-agent system that monitored student task completion in Google BigQuery and triggered automated two-way calls to parents when weekly tasks were skipped; handled edge cases such as callback requests; conversation data stored back in BigQuery after each call.',
        'Designed personalised prompts using Vocal Labs, injecting student-specific data and implementing a name-confirmation fallback when parent names were absent in the database.',
        'Ran two rounds of A/B testing across prompt styles and languages over approximately 22,000 calls; used clarity of parent responses to judge prompt quality; after round one, updated prompts to keep conversations within 1\u20132 minutes through prompt design, cutting calls that had run 7\u20138 minutes in early testing.',
      ],
      technologies: ['Python', 'Frappe', 'Vocal Labs', 'Google BigQuery'],
    },
    {
      slug: 'ai-interviewer',
      title: 'AI Interviewer',
      subtitle: 'RAG-Based Interview Practice Platform',
      order: 3,
      published: true,
      bullets: [
        'Built the embedding pipeline and retrieval layer: students converted their project code into a text summary, embedded and stored in Pinecone alongside the NavGurukul curriculum for the session, then deleted on session end; interview questions retrieved from both sources on each turn.',
        'Designed an LLM-based completeness gate: before the interview begins, the model checks the student\u2019s project text against mandatory curriculum topics and blocks incomplete submissions, avoiding wasted tokens on incomplete projects.',
        'Used by approximately 900 learners across NavGurukul campuses.',
      ],
      technologies: ['Python', 'FastAPI', 'OpenAI', 'Google Gemini', 'DeepSeek', 'LangChain', 'Pinecone', 'React', 'TypeScript'],
    },
    {
      slug: 'garud-hub',
      title: 'Garud Hub',
      subtitle: 'Drone Marketplace Platform',
      order: 4,
      published: true,
      bullets: [
        'Built the full backend for Garud Hub, a drone marketplace platform: REST APIs, order management, product listings, marketplace logic, and role-based access for four user types (buyers, vendors, admins, and government); pending client-side launch.',
        'Built an AI-powered product search using embeddings and Pinecone vector retrieval, enabling buyers to find drones by natural-language query across vendor listings.',
      ],
      technologies: ['NestJS', 'Next.js', 'PostgreSQL', 'Pinecone', 'TypeScript'],
    },
  ]);

  await EducationModel.insertMany([
    {
      institution: 'Indira Gandhi National Open University (IGNOU)',
      degree: 'Bachelor of Computer Applications (BCA)',
      location: '',
      startDate: '2023',
      endDate: 'Expected 2027',
      order: 0,
    },
    {
      institution: 'NavGurukul Foundation',
      degree: 'Certificate in Software Programming',
      location: 'India',
      startDate: '2022',
      endDate: '2023',
      order: 1,
    },
  ]);

  const existingUser = await UserModel.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (!existingUser) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await UserModel.create({ email: ADMIN_EMAIL.toLowerCase(), passwordHash, role: 'admin' });
    console.log(`Created admin user ${ADMIN_EMAIL}`);
  } else {
    console.log(`Admin user ${ADMIN_EMAIL} already exists, skipping.`);
  }

  console.log('Seed complete.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
