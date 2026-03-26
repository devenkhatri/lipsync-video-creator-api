'use client'
import { create } from 'zustand'
import type { Job } from '@/types'

interface AppState {
  currentJobId: string | null
  jobs: Job[]
  setCurrentJobId: (id: string | null) => void
  addJob: (job: Job) => void
  updateJob: (id: string, updates: Partial<Job>) => void
  setJobs: (jobs: Job[]) => void
}

export const useAppStore = create<AppState>((set) => ({
  currentJobId: null,
  jobs: [],
  setCurrentJobId: (id) => set({ currentJobId: id }),
  addJob: (job) => set((state) => ({ jobs: [job, ...state.jobs] })),
  updateJob: (id, updates) =>
    set((state) => ({
      jobs: state.jobs.map((j) => (j.id === id ? { ...j, ...updates } : j)),
    })),
  setJobs: (jobs) => set({ jobs }),
}))
