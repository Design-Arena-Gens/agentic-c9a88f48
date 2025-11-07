import { z } from 'zod';
import { SectionKey } from '@/types/autobiography';

export const sectionSchemas = {
  personalInformation: z.object({
    fullName: z.string().min(2, 'Name is required'),
    dateOfBirth: z.string().min(4, 'Date of birth is required'),
    birthplace: z.string().min(2, 'Birthplace is required'),
    background: z.string().min(10, 'Share a bit about your background'),
  }),
  childhoodMemories: z.object({
    favoriteActivities: z.string().min(10),
    formativeExperiences: z.string().min(10),
    earlyInfluences: z.string().min(10),
  }),
  educationJourney: z.object({
    schoolsAttended: z.string().min(10),
    favoriteSubjects: z.string().min(5),
    pivotalMoments: z.string().min(10),
    mentors: z.string().min(5),
  }),
  careerAchievements: z.object({
    careerPath: z.string().min(10),
    majorAchievements: z.string().min(10),
    proudProjects: z.string().min(10),
    lessonsLearned: z.string().min(10),
  }),
  familyRelationships: z.object({
    familyStructure: z.string().min(5),
    importantRelationships: z.string().min(10),
    traditions: z.string().min(5),
    memorableStories: z.string().min(10),
  }),
  lifeChallengesLessons: z.object({
    challengesFaced: z.string().min(10),
    resilienceMoments: z.string().min(10),
    keyLessons: z.string().min(10),
    turningPoints: z.string().min(10),
  }),
  dreamsBeliefsGoals: z.object({
    personalBeliefs: z.string().min(5),
    futureGoals: z.string().min(5),
    legacyAspirations: z.string().min(5),
    messageToFutureSelf: z.string().min(5),
  }),
} satisfies Record<SectionKey, z.AnyZodObject>;

export type SectionSchemas = typeof sectionSchemas;
export type SectionFormValues = {
  [Key in SectionKey]: z.infer<SectionSchemas[Key]>;
};

type FieldInputType = 'text' | 'textarea' | 'date';

interface SectionField {
  name: string;
  label: string;
  placeholder: string;
  type: FieldInputType;
}

export interface SectionDefinition {
  id: SectionKey;
  title: string;
  description: string;
  fields: SectionField[];
}

export const sectionDefinitions: SectionDefinition[] = [
  {
    id: 'personalInformation',
    title: 'Personal Information',
    description: 'Capture the essential introductory details about your life.',
    fields: [
      {
        name: 'fullName',
        label: 'Full Name',
        placeholder: 'Enter your full name',
        type: 'text',
      },
      {
        name: 'dateOfBirth',
        label: 'Date of Birth',
        placeholder: 'YYYY-MM-DD',
        type: 'date',
      },
      {
        name: 'birthplace',
        label: 'Birthplace',
        placeholder: 'Where were you born?',
        type: 'text',
      },
      {
        name: 'background',
        label: 'Background',
        placeholder: 'Share your cultural, family, or personal background.',
        type: 'textarea',
      },
    ],
  },
  {
    id: 'childhoodMemories',
    title: 'Childhood Memories',
    description: 'Uncover the stories and moments that shaped your early years.',
    fields: [
      {
        name: 'favoriteActivities',
        label: 'Favorite Activities',
        placeholder: 'What did you love doing as a child?',
        type: 'textarea',
      },
      {
        name: 'formativeExperiences',
        label: 'Formative Experiences',
        placeholder: 'Share the experiences that influenced who you became.',
        type: 'textarea',
      },
      {
        name: 'earlyInfluences',
        label: 'Early Influences',
        placeholder: 'Who or what influenced you during your childhood?',
        type: 'textarea',
      },
    ],
  },
  {
    id: 'educationJourney',
    title: 'Education Journey',
    description: 'Reflect on your years of learning, growth, and discovery.',
    fields: [
      {
        name: 'schoolsAttended',
        label: 'Schools Attended',
        placeholder: 'List the schools, programs, or workshops that shaped you.',
        type: 'textarea',
      },
      {
        name: 'favoriteSubjects',
        label: 'Favorite Subjects',
        placeholder: 'Which subjects or topics lit you up?',
        type: 'textarea',
      },
      {
        name: 'pivotalMoments',
        label: 'Pivotal Moments',
        placeholder: 'Share defining moments from your academic journey.',
        type: 'textarea',
      },
      {
        name: 'mentors',
        label: 'Mentors and Guides',
        placeholder: 'Who supported or inspired you academically?',
        type: 'textarea',
      },
    ],
  },
  {
    id: 'careerAchievements',
    title: 'Career & Achievements',
    description: 'Document your professional path and defining accomplishments.',
    fields: [
      {
        name: 'careerPath',
        label: 'Career Path',
        placeholder: 'Summarize your professional journey.',
        type: 'textarea',
      },
      {
        name: 'majorAchievements',
        label: 'Major Achievements',
        placeholder: 'List the milestones you are proud of.',
        type: 'textarea',
      },
      {
        name: 'proudProjects',
        label: 'Proud Projects',
        placeholder: 'Describe your most meaningful work.',
        type: 'textarea',
      },
      {
        name: 'lessonsLearned',
        label: 'Lessons Learned',
        placeholder: 'What did your career teach you?',
        type: 'textarea',
      },
    ],
  },
  {
    id: 'familyRelationships',
    title: 'Family & Relationships',
    description: 'Celebrate the people who make your life meaningful.',
    fields: [
      {
        name: 'familyStructure',
        label: 'Family Structure',
        placeholder: 'Describe your family.',
        type: 'textarea',
      },
      {
        name: 'importantRelationships',
        label: 'Important Relationships',
        placeholder: 'Who are the key people in your life?',
        type: 'textarea',
      },
      {
        name: 'traditions',
        label: 'Traditions',
        placeholder: 'What traditions or rituals define your family?',
        type: 'textarea',
      },
      {
        name: 'memorableStories',
        label: 'Memorable Stories',
        placeholder: 'Share stories that capture your relationships.',
        type: 'textarea',
      },
    ],
  },
  {
    id: 'lifeChallengesLessons',
    title: 'Life Challenges & Lessons',
    description: 'Reflect on the challenges you faced and what you learned.',
    fields: [
      {
        name: 'challengesFaced',
        label: 'Challenges Faced',
        placeholder: 'Which obstacles shaped your resilience?',
        type: 'textarea',
      },
      {
        name: 'resilienceMoments',
        label: 'Resilience Moments',
        placeholder: 'Describe moments when you persevered.',
        type: 'textarea',
      },
      {
        name: 'keyLessons',
        label: 'Key Lessons',
        placeholder: 'What wisdom did you gain?',
        type: 'textarea',
      },
      {
        name: 'turningPoints',
        label: 'Turning Points',
        placeholder: 'Highlight pivotal turning points.',
        type: 'textarea',
      },
    ],
  },
  {
    id: 'dreamsBeliefsGoals',
    title: 'Dreams, Beliefs & Future Goals',
    description: 'Imagine the future and articulate your guiding beliefs.',
    fields: [
      {
        name: 'personalBeliefs',
        label: 'Personal Beliefs',
        placeholder: 'What values anchor your life?',
        type: 'textarea',
      },
      {
        name: 'futureGoals',
        label: 'Future Goals',
        placeholder: 'What dreams are you reaching for?',
        type: 'textarea',
      },
      {
        name: 'legacyAspirations',
        label: 'Legacy Aspirations',
        placeholder: 'How do you hope to be remembered?',
        type: 'textarea',
      },
      {
        name: 'messageToFutureSelf',
        label: 'Message to Future Self',
        placeholder: 'Write a note to your future self.',
        type: 'textarea',
      },
    ],
  },
];
