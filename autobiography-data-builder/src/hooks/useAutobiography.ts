'use client';

import { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AutobiographyDocument,
  AutobiographySections,
  CustomizationPreferences,
  SectionKey,
  StoryDraft,
  TimelineEvent,
  UpsertTimelinePayload,
  WritingStyle,
} from '@/types/autobiography';
import { Timestamp, collection, doc, onSnapshot, serverTimestamp, setDoc, updateDoc, deleteField } from 'firebase/firestore';
import { v4 as uuid } from 'uuid';
import { getFirestoreDb } from '@/lib/firebase';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/components/providers/AuthProvider';

const DEFAULT_SECTIONS: AutobiographySections = {
  personalInformation: {
    fullName: '',
    dateOfBirth: '',
    birthplace: '',
    background: '',
  },
  childhoodMemories: {
    favoriteActivities: '',
    formativeExperiences: '',
    earlyInfluences: '',
  },
  educationJourney: {
    schoolsAttended: '',
    favoriteSubjects: '',
    pivotalMoments: '',
    mentors: '',
  },
  careerAchievements: {
    careerPath: '',
    majorAchievements: '',
    proudProjects: '',
    lessonsLearned: '',
  },
  familyRelationships: {
    familyStructure: '',
    importantRelationships: '',
    traditions: '',
    memorableStories: '',
  },
  lifeChallengesLessons: {
    challengesFaced: '',
    resilienceMoments: '',
    keyLessons: '',
    turningPoints: '',
  },
  dreamsBeliefsGoals: {
    personalBeliefs: '',
    futureGoals: '',
    legacyAspirations: '',
    messageToFutureSelf: '',
  },
};

const DEFAULT_CUSTOMIZATION: CustomizationPreferences = {
  title: 'My Autobiography',
  subtitle: 'A Journey of Life and Legacy',
  primaryFont: 'font-sans',
  accentColor: '#1d4ed8',
  inspirationalQuote: '',
  quoteAuthor: '',
};

export function useAutobiography() {
  const { user } = useAuth();
  const [docSnapshot, setDocSnapshot] = useState<AutobiographyDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const db = useMemo(() => getFirestoreDb(), []);

  useEffect(() => {
    if (!db) {
      setLoading(false);
      toast.error('Firestore is not configured. Please add your Firebase environment variables.');
      return;
    }

    if (!user) {
      startTransition(() => {
        setDocSnapshot(null);
        setLoading(false);
      });
      return;
    }

    startTransition(() => {
      setLoading(true);
    });

    const ref = doc(collection(db, 'autobiographies'), user.uid);
    const unsub = onSnapshot(
      ref,
      (snapshot) => {
        if (snapshot.exists()) {
          const raw = snapshot.data() as AutobiographyDocument & {
            updatedAt?: string | Timestamp;
            createdAt?: string | Timestamp;
          };
          const normalizeDate = (value: string | Timestamp | undefined) => {
            if (!value) return new Date().toISOString();
            if (value instanceof Timestamp) {
              return value.toDate().toISOString();
            }
            return value;
          };
          const normalized: AutobiographyDocument = {
            ...raw,
            updatedAt: normalizeDate(raw.updatedAt),
            createdAt: normalizeDate(raw.createdAt),
            sections: raw.sections ?? DEFAULT_SECTIONS,
            timeline: raw.timeline ?? [],
            drafts: raw.drafts ?? [],
            customization: raw.customization ?? DEFAULT_CUSTOMIZATION,
            shareLinks: raw.shareLinks ?? [],
          };
          startTransition(() => {
            setDocSnapshot(normalized);
            setLoading(false);
          });
        } else {
          const initialDoc: AutobiographyDocument = {
            userId: user.uid,
            sections: DEFAULT_SECTIONS,
            timeline: [],
            drafts: [],
            customization: DEFAULT_CUSTOMIZATION,
            shareLinks: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            roles: ['author'],
          };
          void setDoc(ref, initialDoc);
          startTransition(() => {
            setDocSnapshot(initialDoc);
            setLoading(false);
          });
        }
      },
      (error) => {
        console.error('Failed to subscribe to autobiography document', error);
        toast.error('Unable to load your autobiography. Please refresh.');
        startTransition(() => {
          setLoading(false);
        });
      },
    );

    return () => unsub();
  }, [db, user]);

  const sections = docSnapshot?.sections ?? DEFAULT_SECTIONS;

  const upsertSection = useCallback(
    async (section: SectionKey, values: Partial<AutobiographySections[SectionKey]>) => {
      if (!user || !db) return;
      const ref = doc(collection(db, 'autobiographies'), user.uid);
      try {
        await setDoc(
          ref,
          {
            sections: {
              ...sections,
              [section]: {
                ...(sections[section] ?? {}),
                ...values,
              },
            },
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
        toast.success('Section saved');
      } catch (error) {
        console.error('Failed to update section', error);
        toast.error('Could not save section');
      }
    },
    [db, sections, user],
  );

  const upsertTimeline = useCallback(
    async (payload: UpsertTimelinePayload) => {
      if (!user || !db) return;
      const ref = doc(collection(db, 'autobiographies'), user.uid);
      const existing = docSnapshot?.timeline ?? [];
      const id = payload.id ?? uuid();
      const updatedTimeline: TimelineEvent[] = existing.map((event) =>
        event.id === id ? { ...event, ...payload, id } : event,
      );
      if (!existing.some((event) => event.id === id)) {
        updatedTimeline.push({
          id,
          title: payload.title ?? 'Untitled Event',
          date: payload.date ?? new Date().toISOString(),
          description: payload.description ?? '',
          imageUrl: payload.imageUrl,
          tags: payload.tags ?? [],
        });
      }

      try {
        await updateDoc(ref, {
          timeline: updatedTimeline,
          updatedAt: serverTimestamp(),
        });
        toast.success('Timeline updated');
      } catch (error) {
        console.error('Failed to update timeline', error);
        toast.error('Could not update timeline');
      }
    },
    [db, docSnapshot, user],
  );

  const deleteTimelineEvent = useCallback(
    async (timelineId: string) => {
      if (!user || !db) return;
      const ref = doc(collection(db, 'autobiographies'), user.uid);
      const filtered = (docSnapshot?.timeline ?? []).filter((event) => event.id !== timelineId);
      try {
        await updateDoc(ref, {
          timeline: filtered,
          updatedAt: serverTimestamp(),
        });
        toast.success('Timeline event removed');
      } catch (error) {
        console.error('Failed to delete timeline event', error);
        toast.error('Could not remove timeline event');
      }
    },
    [db, docSnapshot, user],
  );

  const upsertCustomization = useCallback(
    async (prefs: Partial<CustomizationPreferences>) => {
      if (!user || !db) return;
      const ref = doc(collection(db, 'autobiographies'), user.uid);
      try {
        await setDoc(
          ref,
          {
            customization: {
              ...DEFAULT_CUSTOMIZATION,
              ...(docSnapshot?.customization ?? {}),
              ...prefs,
            },
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
        toast.success('Customization updated');
      } catch (error) {
        console.error('Failed to update customization', error);
        toast.error('Could not update customization');
      }
    },
    [db, docSnapshot, user],
  );

  const upsertDraft = useCallback(
    async (draft: { content: string; style: WritingStyle; id?: string }) => {
      if (!user || !db) return;
      const ref = doc(collection(db, 'autobiographies'), user.uid);
      const id = draft.id ?? uuid();
      const now = new Date().toISOString();
      const existingDrafts = docSnapshot?.drafts ?? [];
      const updatedDrafts: StoryDraft[] = existingDrafts.some((d) => d.id === id)
        ? existingDrafts.map((d) =>
            d.id === id
              ? {
                  ...d,
                  content: draft.content,
                  style: draft.style,
                  updatedAt: now,
                }
              : d,
          )
        : [
            ...existingDrafts,
            {
              id,
              content: draft.content,
              style: draft.style,
              createdAt: now,
              updatedAt: now,
            },
          ];

      try {
        await updateDoc(ref, {
          drafts: updatedDrafts,
          selectedDraftId: id,
          updatedAt: serverTimestamp(),
        });
        toast.success('Draft saved');
      } catch (error) {
        console.error('Failed to upsert draft', error);
        toast.error('Could not save draft');
      }
    },
    [db, docSnapshot, user],
  );

  const selectDraft = useCallback(
    async (draftId: string) => {
      if (!user || !db) return;
      const ref = doc(collection(db, 'autobiographies'), user.uid);
      try {
        await updateDoc(ref, {
          selectedDraftId: draftId,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.error('Failed to select draft', error);
        toast.error('Could not select draft');
      }
    },
    [db, user],
  );

  const deleteDraft = useCallback(
    async (draftId: string) => {
      if (!user || !db) return;
      const ref = doc(collection(db, 'autobiographies'), user.uid);
      const filtered = (docSnapshot?.drafts ?? []).filter((draft) => draft.id !== draftId);
      const newSelected =
        docSnapshot?.selectedDraftId === draftId ? filtered.at(-1)?.id : docSnapshot?.selectedDraftId;

      try {
        await updateDoc(ref, {
          drafts: filtered,
          selectedDraftId: newSelected ?? deleteField(),
          updatedAt: serverTimestamp(),
        });
        toast.success('Draft removed');
      } catch (error) {
        console.error('Failed to delete draft', error);
        toast.error('Could not delete draft');
      }
    },
    [db, docSnapshot, user],
  );

  const createShareLink = useCallback(
    async (expiresAt?: string) => {
      if (!user || !db) return null;
      const ref = doc(collection(db, 'autobiographies'), user.uid);
      const id = uuid();
      const newLink = {
        id,
        createdAt: new Date().toISOString(),
        expiresAt,
        isActive: true,
      };

      try {
        const updatedLinks = [...(docSnapshot?.shareLinks ?? []), newLink];
        await updateDoc(ref, {
          shareLinks: updatedLinks,
          updatedAt: serverTimestamp(),
        });
        const shareRef = doc(collection(db, 'sharedStories'), id);
        const selectedDraft =
          (docSnapshot?.drafts ?? []).find((draft) => draft.id === docSnapshot?.selectedDraftId) ??
          docSnapshot?.drafts.at(-1);
        await setDoc(shareRef, {
          userId: user.uid,
          sections: docSnapshot?.sections ?? DEFAULT_SECTIONS,
          customization: docSnapshot?.customization ?? DEFAULT_CUSTOMIZATION,
          draft: selectedDraft ?? null,
          timeline: docSnapshot?.timeline ?? [],
          createdAt: new Date().toISOString(),
          expiresAt: expiresAt ?? null,
          isActive: true,
        });
        toast.success('Shareable link created');
        return id;
      } catch (error) {
        console.error('Failed to create share link', error);
        toast.error('Could not create share link');
        return null;
      }
    },
    [db, docSnapshot, user],
  );

  const deactivateShareLink = useCallback(
    async (linkId: string) => {
      if (!user || !db) return;
      const ref = doc(collection(db, 'autobiographies'), user.uid);
      const updatedLinks = (docSnapshot?.shareLinks ?? []).map((link) =>
        link.id === linkId ? { ...link, isActive: false } : link,
      );
      try {
        await updateDoc(ref, {
          shareLinks: updatedLinks,
          updatedAt: serverTimestamp(),
        });
        const shareRef = doc(collection(db, 'sharedStories'), linkId);
        await updateDoc(shareRef, {
          isActive: false,
        });
        toast.success('Share link deactivated');
      } catch (error) {
        console.error('Failed to deactivate share link', error);
        toast.error('Could not deactivate share link');
      }
    },
    [db, docSnapshot, user],
  );

  const value = useMemo(
    () => ({
      loading,
      document: docSnapshot,
      sections,
      upsertSection,
      upsertTimeline,
      deleteTimelineEvent,
      upsertCustomization,
      upsertDraft,
      deleteDraft,
      selectDraft,
      createShareLink,
      deactivateShareLink,
    }),
    [
      loading,
      docSnapshot,
      sections,
      upsertSection,
      upsertTimeline,
      deleteTimelineEvent,
      upsertCustomization,
      upsertDraft,
      deleteDraft,
      selectDraft,
      createShareLink,
      deactivateShareLink,
    ],
  );

  return value;
}
