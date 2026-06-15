'use client';
import { create } from 'zustand';
import { Patient, generatePatients, mutateVitals } from './patientData';

export type AlertLevel = 'info' | 'warning' | 'critical' | 'emergency' | 'success';

export interface Alert {
  id: string;
  level: AlertLevel;
  title: string;
  message: string;
  patientId?: string;
  patientName?: string;
  timestamp: Date;
  read: boolean;
}

export interface Toast {
  id: string;
  level: AlertLevel;
  title: string;
  message: string;
  duration?: number;
}

interface CareSyncStore {
  // Patients
  patients: Patient[];
  setPatients: (p: Patient[]) => void;
  updatePatient: (id: string, data: Partial<Patient>) => void;
  mutateAllVitals: () => void;

  // Alerts
  alerts: Alert[];
  addAlert: (a: Omit<Alert, 'id' | 'timestamp' | 'read'>) => void;
  markAlertRead: (id: string) => void;
  clearAlerts: () => void;

  // Toasts
  toasts: Toast[];
  addToast: (t: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;

  // Settings
  soundEnabled: boolean;
  voiceEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  setVoiceEnabled: (v: boolean) => void;

  // Notification preferences
  emailAlerts: boolean;
  smsAlerts: boolean;
  pushAlerts: boolean;
  setEmailAlerts: (v: boolean) => void;
  setSmsAlerts: (v: boolean) => void;
  setPushAlerts: (v: boolean) => void;

  // Accessibility
  reducedMotion: boolean;
  highContrast: boolean;
  largeText: boolean;
  setReducedMotion: (v: boolean) => void;
  setHighContrast: (v: boolean) => void;
  setLargeText: (v: boolean) => void;

  // UI
  selectedPatientId: string | null;
  setSelectedPatientId: (id: string | null) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
}

export const useStore = create<CareSyncStore>((set, get) => ({
  patients: [],
  setPatients: (patients) => set({ patients }),
  updatePatient: (id, data) =>
    set((state) => ({
      patients: state.patients.map((p) => (p.id === id ? { ...p, ...data } : p)),
    })),
  mutateAllVitals: () => {
    const newPatients = get().patients.map((p) => mutateVitals(p));
    // Check for critical changes and auto-alert
    newPatients.forEach((p, i) => {
      const old = get().patients[i];
      if (old && old.classification !== 'critical' && p.classification === 'critical') {
        get().addAlert({
          level: 'critical',
          title: 'Patient Deteriorated to Critical',
          message: `${p.name} (${p.id}) vitals have deteriorated. Risk score: ${p.riskScore}`,
          patientId: p.id,
          patientName: p.name,
        });
        get().addToast({
          level: 'critical',
          title: '🚨 Critical Alert',
          message: `${p.name} requires immediate attention! Risk: ${p.riskScore}`,
          duration: 8000,
        });
      }
    });
    set({ patients: newPatients.sort((a, b) => b.riskScore - a.riskScore) });
  },

  alerts: [],
  addAlert: (a) =>
    set((state) => ({
      alerts: [
        {
          ...a,
          id: `alert-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          timestamp: new Date(),
          read: false,
        },
        ...state.alerts,
      ].slice(0, 100),
    })),
  markAlertRead: (id) =>
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)),
    })),
  clearAlerts: () => set({ alerts: [] }),

  toasts: [],
  addToast: (t) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    set((state) => ({ toasts: [...state.toasts, { ...t, id }] }));
  },
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  soundEnabled: true,
  voiceEnabled: true,
  setSoundEnabled: (v) => set({ soundEnabled: v }),
  setVoiceEnabled: (v) => set({ voiceEnabled: v }),

  emailAlerts: true,
  smsAlerts: false,
  pushAlerts: true,
  setEmailAlerts: (v) => set({ emailAlerts: v }),
  setSmsAlerts: (v) => set({ smsAlerts: v }),
  setPushAlerts: (v) => set({ pushAlerts: v }),

  reducedMotion: false,
  highContrast: false,
  largeText: false,
  setReducedMotion: (v) => set({ reducedMotion: v }),
  setHighContrast: (v) => set({ highContrast: v }),
  setLargeText: (v) => set({ largeText: v }),

  selectedPatientId: null,
  setSelectedPatientId: (id) => set({ selectedPatientId: id }),
  sidebarCollapsed: false,
  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
}));

// Initialize patients
export function initializeStore() {
  useStore.getState().setPatients(generatePatients(32));
}
