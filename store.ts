
import { User, Goal, CheckIn, Cohort, WeeklyEvaluation, Session } from './types';

// Initial Mock Data
const INITIAL_USERS: User[] = [
  { 
    userId: '1', 
    firstName: 'Admin', 
    lastName: 'Sanctuary', 
    email: 'admin@image.community', 
    role: 'admin', 
    emailVerified: true, 
    cohortId: null, 
    lastLoginAt: new Date().toISOString(), 
    createdAt: new Date().toISOString() 
  },
  { 
    userId: '2', 
    firstName: 'Sarah', 
    lastName: 'Chen', 
    email: 'sarah@example.com', 
    role: 'user', 
    emailVerified: true, 
    cohortId: 'c1', 
    lastLoginAt: new Date().toISOString(), 
    createdAt: new Date().toISOString() 
  }
];

const INITIAL_COHORTS: Cohort[] = [
  { id: 'c1', name: 'Autumn 2024 Cycle', startDate: '2024-09-01', endDate: '2024-11-30', members: ['2'] }
];

interface OTPRecord {
  code: string;
  expiry: number;
  attempts: number;
  lastSent: number;
}

export class StorageService {
  private static PREFIX = 'image_app_v3_';
  private static MAX_ATTEMPTS = 3;
  private static RESEND_COOLDOWN = 60000; // 60 seconds
  private static SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

  private static get<T>(key: string): T | null {
    const data = localStorage.getItem(this.PREFIX + key);
    return data ? JSON.parse(data) : null;
  }

  private static set(key: string, value: any) {
    localStorage.setItem(this.PREFIX + key, JSON.stringify(value));
  }

  static initialize() {
    if (!this.get('users')) this.set('users', INITIAL_USERS);
    if (!this.get('cohorts')) this.set('cohorts', INITIAL_COHORTS);
    if (!this.get('goals')) this.set('goals', []);
    if (!this.get('checkins')) this.set('checkins', []);
    if (!this.get('evaluations')) this.set('evaluations', []);
    if (!this.get('sessions')) this.set('sessions', []);
  }

  // Auth & Session
  static getCurrentUser(): User | null {
    const activeToken = this.get<string>('active_session_token');
    if (!activeToken) return null;

    const sessions = this.get<Session[]>('sessions') || [];
    const session = sessions.find(s => s.token === activeToken);

    if (!session) {
      this.clearSession();
      return null;
    }

    // Check expiry
    if (new Date(session.expiresAt).getTime() < Date.now()) {
      this.clearSession();
      return null;
    }

    const users = this.getUsers();
    return users.find(u => u.userId === session.userId) || null;
  }

  static setCurrentUser(user: User | null) {
    if (!user) {
      this.clearSession();
      return;
    }

    // Create a new session
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const expiresAt = new Date(Date.now() + this.SESSION_DURATION).toISOString();
    
    const newSession: Session = {
      token,
      userId: user.userId,
      expiresAt
    };

    const sessions = this.get<Session[]>('sessions') || [];
    this.set('sessions', [...sessions, newSession]);
    this.set('active_session_token', token);

    // Update user in the master list to persist last login
    user.lastLoginAt = new Date().toISOString();
    const users = this.getUsers();
    const idx = users.findIndex(u => u.userId === user.userId);
    if (idx !== -1) {
      users[idx] = user;
      this.set('users', users);
    }
  }

  private static clearSession() {
    const activeToken = this.get<string>('active_session_token');
    if (activeToken) {
      const sessions = this.get<Session[]>('sessions') || [];
      this.set('sessions', sessions.filter(s => s.token !== activeToken));
    }
    localStorage.removeItem(this.PREFIX + 'active_session_token');
  }

  // OTP Logic
  private static activeOTPs: Record<string, OTPRecord> = {};

  static generateOTP(email: string): { success: boolean; error?: string } {
    const emailKey = email.toLowerCase();
    const existing = this.activeOTPs[emailKey];

    if (existing && Date.now() - existing.lastSent < this.RESEND_COOLDOWN) {
      const remaining = Math.ceil((this.RESEND_COOLDOWN - (Date.now() - existing.lastSent)) / 1000);
      return { success: false, error: `Please wait ${remaining}s before requesting another code.` };
    }

    const code = Math.floor(1000 + Math.random() * 9000).toString();
    this.activeOTPs[emailKey] = {
      code,
      expiry: Date.now() + 60000,
      attempts: 0,
      lastSent: Date.now()
    };

    console.log(`%c[I.M.A.G.E. Security] Code for ${email}: ${code}`, "color: #f59e0b; font-weight: bold; font-size: 14px;");
    return { success: true };
  }

  static verifyOTP(email: string, code: string): { success: boolean; error?: string } {
    const emailKey = email.toLowerCase();
    const record = this.activeOTPs[emailKey];

    if (!record) {
      return { success: false, error: "Invalid verification session. Please request a new code." };
    }

    if (Date.now() > record.expiry) {
      delete this.activeOTPs[emailKey];
      return { success: false, error: "Code has expired. Please request a new one." };
    }

    if (record.attempts >= this.MAX_ATTEMPTS) {
      delete this.activeOTPs[emailKey];
      return { success: false, error: "Too many failed attempts. For your security, please request a new code." };
    }

    if (record.code === code) {
      delete this.activeOTPs[emailKey];
      return { success: true };
    } else {
      record.attempts += 1;
      return { success: false, error: "Incorrect code. Please try again." };
    }
  }

  // Users
  static getUsers(): User[] { return this.get<User[]>('users') || []; }
  
  static findUserByEmail(email: string): User | undefined {
    return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  static addUser(user: User) {
    const users = this.getUsers();
    this.set('users', [...users, user]);
  }

  static updateUserCohort(userId: string, cohortId: string | null) {
    const users = this.getUsers();
    const userIndex = users.findIndex(u => u.userId === userId);
    if (userIndex !== -1) {
      // Remove from old cohort if any
      const oldCohortId = users[userIndex].cohortId;
      if (oldCohortId) {
        this.removeMemberFromCohort(userId, oldCohortId);
      }

      users[userIndex].cohortId = cohortId;
      this.set('users', users);

      // Add to new cohort
      if (cohortId) {
        this.addMemberToCohort(userId, cohortId);
      }
    }
  }

  static registerUser(firstName: string, lastName: string, email: string): User {
    const existing = this.findUserByEmail(email);
    if (existing) return existing;

    const newUser: User = {
      userId: Math.random().toString(36).substr(2, 9),
      firstName,
      lastName,
      email: email.toLowerCase(),
      emailVerified: true,
      cohortId: null,
      role: 'user',
      lastLoginAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };
    
    this.addUser(newUser);
    return newUser;
  }

  // Cohorts
  static getCohorts(): Cohort[] { return this.get<Cohort[]>('cohorts') || []; }
  
  static createCohort(name: string, startDate: string, endDate: string) {
    const cohorts = this.getCohorts();
    const newCohort: Cohort = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      startDate,
      endDate,
      members: []
    };
    this.set('cohorts', [...cohorts, newCohort]);
    return newCohort;
  }

  static addMemberToCohort(userId: string, cohortId: string) {
    const cohorts = this.getCohorts();
    const index = cohorts.findIndex(c => c.id === cohortId);
    if (index !== -1 && !cohorts[index].members.includes(userId)) {
      cohorts[index].members.push(userId);
      this.set('cohorts', cohorts);
    }
  }

  static removeMemberFromCohort(userId: string, cohortId: string) {
    const cohorts = this.getCohorts();
    const index = cohorts.findIndex(c => c.id === cohortId);
    if (index !== -1) {
      cohorts[index].members = cohorts[index].members.filter(id => id !== userId);
      this.set('cohorts', cohorts);
    }
  }

  // Goals, Check-ins, Evaluations
  static getGoals(userId: string): Goal[] {
    return (this.get<Goal[]>('goals') || []).filter(g => g.userId === userId);
  }
  static saveGoal(goal: Goal) {
    const goals = this.get<Goal[]>('goals') || [];
    this.set('goals', [...goals, goal]);
  }
  static getCheckinsForGoal(goalId: string): CheckIn[] {
    return (this.get<CheckIn[]>('checkins') || []).filter(c => c.goalId === goalId);
  }
  static getAllUserCheckins(userId: string): CheckIn[] {
    return (this.get<CheckIn[]>('checkins') || []).filter(c => c.userId === userId);
  }
  static saveCheckIn(checkin: CheckIn) {
    const checkins = this.get<CheckIn[]>('checkins') || [];
    this.set('checkins', [...checkins, checkin]);
  }
  static getEvaluations(userId: string): WeeklyEvaluation[] {
    return (this.get<WeeklyEvaluation[]>('evaluations') || []).filter(e => e.userId === userId);
  }
  static saveEvaluation(evalData: WeeklyEvaluation) {
    const evaluations = this.get<WeeklyEvaluation[]>('evaluations') || [];
    this.set('evaluations', [evalData, ...evaluations]);
  }
}
