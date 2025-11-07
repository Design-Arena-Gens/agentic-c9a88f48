export type WritingStyle = 'emotional' | 'professional' | 'simple' | 'poetic';

export interface PersonalInformation {
  fullName: string;
  dateOfBirth: string;
  birthplace: string;
  background: string;
}

export interface ChildhoodMemories {
  favoriteActivities: string;
  formativeExperiences: string;
  earlyInfluences: string;
}

export interface EducationJourney {
  schoolsAttended: string;
  favoriteSubjects: string;
  pivotalMoments: string;
  mentors: string;
}

export interface CareerAchievements {
  careerPath: string;
  majorAchievements: string;
  proudProjects: string;
  lessonsLearned: string;
}

export interface FamilyRelationships {
  familyStructure: string;
  importantRelationships: string;
  traditions: string;
  memorableStories: string;
}

export interface LifeChallengesLessons {
  challengesFaced: string;
  resilienceMoments: string;
  keyLessons: string;
  turningPoints: string;
}

export interface DreamsBeliefsGoals {
  personalBeliefs: string;
  futureGoals: string;
  legacyAspirations: string;
  messageToFutureSelf: string;
}

export interface TimelineEvent {
  id: string;
  title: string;
  date: string;
  description: string;
  imageUrl?: string;
  tags?: string[];
}

export type SectionKey =
  | 'personalInformation'
  | 'childhoodMemories'
  | 'educationJourney'
  | 'careerAchievements'
  | 'familyRelationships'
  | 'lifeChallengesLessons'
  | 'dreamsBeliefsGoals';

export interface AutobiographySections {
  personalInformation: PersonalInformation;
  childhoodMemories: ChildhoodMemories;
  educationJourney: EducationJourney;
  careerAchievements: CareerAchievements;
  familyRelationships: FamilyRelationships;
  lifeChallengesLessons: LifeChallengesLessons;
  dreamsBeliefsGoals: DreamsBeliefsGoals;
}

export interface CustomizationPreferences {
  title: string;
  subtitle?: string;
  coverImageUrl?: string;
  primaryFont: string;
  accentColor: string;
  inspirationalQuote?: string;
  quoteAuthor?: string;
}

export interface StoryDraft {
  id: string;
  style: WritingStyle;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShareLink {
  id: string;
  createdAt: string;
  expiresAt?: string;
  isActive: boolean;
}

export interface AutobiographyDocument {
  userId: string;
  sections: AutobiographySections;
  timeline: TimelineEvent[];
  drafts: StoryDraft[];
  selectedDraftId?: string;
  customization: CustomizationPreferences;
  shareLinks: ShareLink[];
  updatedAt: string;
  createdAt: string;
  roles?: string[];
}

export interface UpsertTimelinePayload extends Partial<TimelineEvent> {
  id?: string;
}
