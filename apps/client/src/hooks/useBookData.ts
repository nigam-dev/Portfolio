import { useEffect, useState } from 'react';
import type { Education, Experience, Profile, Project, Skill } from 'shared';
import { fetchEducation, fetchExperience, fetchProfile, fetchProjects, fetchSkills } from '../api/client';

export interface BookData {
  profile: Profile;
  skills: Skill[];
  experience: Experience[];
  projects: Project[];
  education: Education[];
}

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: BookData };

export function useBookData(): State {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;

    Promise.all([fetchProfile(), fetchSkills(), fetchExperience(), fetchProjects(), fetchEducation()])
      .then(([profile, skills, experience, projects, education]) => {
        if (cancelled) return;
        setState({ status: 'ready', data: { profile, skills, experience, projects, education } });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({ status: 'error', message: err instanceof Error ? err.message : 'Failed to load the book.' });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
