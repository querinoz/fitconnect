import { TRAINERS } from "@/lib/data";
import type { DashboardState } from "./types";

const tomas = TRAINERS.find((t) => t.id === "t-002")!;
const marina = TRAINERS.find((t) => t.id === "t-001")!;

export const DEMO_ATHLETE_ID = "a-ines";
export const DEMO_ATHLETE_MARINA_ID = "a-marina";
export const DEMO_COACH_TOMAS_ID = "t-002";
export const DEMO_COACH_MARINA_ID = "t-001";

export const initialDashboardState: DashboardState = {
  athletes: [
    {
      id: DEMO_ATHLETE_ID,
      name: "Inês M.",
      avatar: "https://i.pravatar.cc/200?img=32",
      sports: ["Strength", "Running"],
      coachId: DEMO_COACH_TOMAS_ID,
      readiness: null,
      hrv: null,
      sleepHours: null,
      sleepEfficiency: null,
      vo2max: null,
      recoveryStatus: "unknown",
      healthStatus: "NOT_CONNECTED",
      goalTitle: "Sub-1:35 half marathon",
      goalProgress: 68,
      streakWeeks: 5
    },
    {
      id: DEMO_ATHLETE_MARINA_ID,
      name: "Marina Costa",
      avatar: "https://i.pravatar.cc/200?img=5",
      sports: ["Yoga", "Climbing", "Running"],
      coachId: DEMO_COACH_MARINA_ID,
      readiness: null,
      hrv: null,
      sleepHours: null,
      sleepEfficiency: null,
      vo2max: null,
      recoveryStatus: "unknown",
      healthStatus: "NOT_CONNECTED",
      goalTitle: "Lead 6b+ · sub-50 10K · handstand press",
      goalProgress: 58,
      streakWeeks: 6
    },
    {
      id: "a-joao",
      name: "João R.",
      avatar: "https://i.pravatar.cc/200?img=12",
      sports: ["Running"],
      coachId: DEMO_COACH_MARINA_ID,
      readiness: null,
      hrv: null,
      sleepHours: null,
      sleepEfficiency: null,
      vo2max: null,
      recoveryStatus: "unknown",
      healthStatus: "NOT_CONNECTED",
      goalTitle: "First trail 30K",
      goalProgress: 42,
      streakWeeks: 2
    },
    {
      id: "a-sara",
      name: "Sara K.",
      avatar: "https://i.pravatar.cc/200?img=47",
      sports: ["Yoga", "Climbing"],
      coachId: DEMO_COACH_MARINA_ID,
      readiness: null,
      hrv: null,
      sleepHours: null,
      sleepEfficiency: null,
      vo2max: null,
      recoveryStatus: "unknown",
      healthStatus: "NOT_CONNECTED",
      goalTitle: "Lead 6b+ project",
      goalProgress: 55,
      streakWeeks: 8
    },
    {
      id: "a-miguel",
      name: "Miguel T.",
      avatar: "https://i.pravatar.cc/200?img=23",
      sports: ["Strength"],
      coachId: DEMO_COACH_MARINA_ID,
      readiness: null,
      hrv: null,
      sleepHours: null,
      sleepEfficiency: null,
      vo2max: null,
      recoveryStatus: "unknown",
      healthStatus: "NOT_CONNECTED",
      goalTitle: "2× bodyweight squat",
      goalProgress: 61,
      streakWeeks: 3
    }
  ],
  plans: [
    {
      id: "plan-ines-w20",
      athleteId: DEMO_ATHLETE_ID,
      coachId: DEMO_COACH_TOMAS_ID,
      weekLabel: "Week 20 · Strength block",
      aiSuggestion:
        "Readiness NOT_CONNECTED. This block is a schedule only — no HRV or sleep measurement is attached.",
      approvedLabel: `Approved by ${tomas.name.split(" ")[0]}`,
      updatedAt: new Date().toISOString(),
      blocks: [
        {
          id: "b1",
          day: "Mon",
          title: "Lower body strength",
          detail: "5×5 back squat @ 82.5 kg · 3×8 single-leg RDL",
          intensity: "RPE 7",
          completed: true
        },
        {
          id: "b2",
          day: "Wed",
          title: "Threshold intervals",
          detail: "4×8 min @ zone 4 · 2 min float recovery",
          intensity: "Zone 4",
          completed: false
        },
        {
          id: "b3",
          day: "Fri",
          title: "Mobility + core",
          detail: "30 min flow · anti-rotation plank series",
          intensity: "RPE 4",
          completed: false
        },
        {
          id: "b4",
          day: "Sat",
          title: "Long run",
          detail: "14 km easy · last 3 km marathon pace",
          intensity: "Z2 → MP",
          completed: false
        }
      ]
    },
    {
      id: "plan-marina-w20",
      athleteId: DEMO_ATHLETE_MARINA_ID,
      coachId: DEMO_COACH_MARINA_ID,
      weekLabel: "Week 20 · Multi-sport block",
      aiSuggestion:
        "Green readiness across yoga + climbing load. Keep Thursday intervals; swap Sunday long run to Z2 if sleep drops below 6.5h.",
      approvedLabel: `Approved by ${marina.name.split(" ")[0]}`,
      updatedAt: new Date().toISOString(),
      blocks: [
        {
          id: "m1",
          day: "Mon",
          title: "Vinyasa flow",
          detail: "45 min · hip openers + shoulder prep for climbing",
          intensity: "RPE 5",
          completed: true
        },
        {
          id: "m2",
          day: "Wed",
          title: "Boulder session",
          detail: "Project attempts · limit bouldering 4 problems",
          intensity: "RPE 8",
          completed: false
        },
        {
          id: "m3",
          day: "Fri",
          title: "Threshold intervals",
          detail: "5×3 min @ 10K pace · 90 s jog recovery",
          intensity: "Zone 4",
          completed: false
        },
        {
          id: "m4",
          day: "Sun",
          title: "Long run",
          detail: "12 km easy · last 2 km steady",
          intensity: "Z2",
          completed: false
        }
      ]
    },
    {
      id: "plan-joao-w20",
      athleteId: "a-joao",
      coachId: DEMO_COACH_MARINA_ID,
      weekLabel: "Week 20 · Aerobic base",
      aiSuggestion: "HRV suppressed — shift Thursday intervals to strides only.",
      approvedLabel: `Approved by ${marina.name.split(" ")[0]}`,
      updatedAt: new Date().toISOString(),
      blocks: [
        {
          id: "j1",
          day: "Tue",
          title: "Easy aerobic",
          detail: "45 min Z2 · nasal breathing focus",
          intensity: "Z2",
          completed: false
        },
        {
          id: "j2",
          day: "Thu",
          title: "Strides",
          detail: "6×20 s @ 5K pace · full recovery",
          intensity: "RPE 6",
          completed: false
        }
      ]
    }
  ],
  sessions: [
    {
      id: "s1",
      athleteId: DEMO_ATHLETE_ID,
      coachId: DEMO_COACH_TOMAS_ID,
      when: "Tomorrow · 07:30",
      type: "Lower body strength",
      mode: "Online",
      intensity: "RPE 7"
    },
    {
      id: "s2",
      athleteId: DEMO_ATHLETE_ID,
      coachId: "t-006",
      when: "Wed · 18:00",
      type: "Threshold intervals",
      mode: "Online",
      intensity: "Zone 4"
    },
    {
      id: "s3",
      athleteId: DEMO_ATHLETE_ID,
      coachId: "t-001",
      when: "Sat · 09:00",
      type: "Yoga · Recovery flow",
      mode: "In-person",
      intensity: "Z2"
    },
    {
      id: "s-past",
      athleteId: DEMO_ATHLETE_ID,
      coachId: DEMO_COACH_TOMAS_ID,
      when: "Last Mon · 07:30",
      type: "Tempo run",
      mode: "Online",
      intensity: "RPE 8",
      status: "completed"
    },
    {
      id: "s4",
      athleteId: "a-joao",
      coachId: DEMO_COACH_MARINA_ID,
      when: "Tomorrow · 07:30",
      type: "Easy aerobic check-in",
      mode: "Online",
      intensity: "Z2"
    },
    {
      id: "s5",
      athleteId: "a-sara",
      coachId: DEMO_COACH_MARINA_ID,
      when: "Wed · 18:00",
      type: "Climbing skills",
      mode: "In-person",
      intensity: "Technical"
    }
  ],
  messages: [
    {
      id: "m1",
      athleteId: DEMO_ATHLETE_ID,
      coachId: DEMO_COACH_TOMAS_ID,
      from: "coach",
      preview:
        "Great squat session yesterday — depth looked clean. For Thursday let's keep the 5×5 and add RDLs.",
      when: "12m",
      unread: true
    },
    {
      id: "m2",
      athleteId: DEMO_ATHLETE_ID,
      coachId: DEMO_COACH_TOMAS_ID,
      from: "athlete",
      preview: "No wearable reading this morning. Health data is NOT_CONNECTED.",
      when: "2h",
      unread: false
    },
    {
      id: "m3",
      athleteId: "a-joao",
      coachId: DEMO_COACH_MARINA_ID,
      from: "athlete",
      preview: "No HRV reading after travel — can we shift Thursday?",
      when: "18m",
      unread: true
    }
  ],
  habits: [
    {
      id: "h1",
      athleteId: DEMO_ATHLETE_ID,
      name: "Mobility · 10 min",
      done: true,
      streak: 24
    },
    {
      id: "h2",
      athleteId: DEMO_ATHLETE_ID,
      name: "Hydration · 2.5L",
      done: true,
      streak: 41
    },
    {
      id: "h3",
      athleteId: DEMO_ATHLETE_ID,
      name: "Sleep before 23:00",
      done: true,
      streak: 11
    },
    {
      id: "h4",
      athleteId: DEMO_ATHLETE_ID,
      name: "Mindfulness · 5 min",
      done: false,
      streak: 0
    }
  ],
  // Coach KPIs stay blank until a live billing/roster source reports them — never invent MRR/payouts.
  coachMetrics: [
    {
      coachId: DEMO_COACH_TOMAS_ID,
      activeAthletes: 0,
      revenueMtd: "—",
      sessionsWeek: 0,
      retention: 0
    },
    {
      coachId: DEMO_COACH_MARINA_ID,
      activeAthletes: 0,
      revenueMtd: "—",
      sessionsWeek: 0,
      retention: 0
    }
  ],
  weeklyVolume: [],
  monthlyTrend: [],
  sleepWeek: [],
  revenueWeekly: [
    { d: "Mon", rev: 420 },
    { d: "Tue", rev: 580 },
    { d: "Wed", rev: 510 },
    { d: "Thu", rev: 720 },
    { d: "Fri", rev: 680 },
    { d: "Sat", rev: 840 },
    { d: "Sun", rev: 530 }
  ],
  retentionTrend: [
    { m: "Dec", rate: 88 },
    { m: "Jan", rate: 90 },
    { m: "Feb", rate: 91 },
    { m: "Mar", rate: 92 },
    { m: "Apr", rate: 93 },
    { m: "May", rate: 94 }
  ],
  liveSessions: {},
  reactions: {},
  aiAlerts: []
};

export function getTrainerById(id: string) {
  return TRAINERS.find((t) => t.id === id);
}
