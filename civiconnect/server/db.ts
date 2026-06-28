import fs from "fs";
import path from "path";

// Define TypeScript interfaces for our Database Models
export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  phone: string;
  city: string;
  bio: string;
  avatarUrl: string;
  role: "citizen" | "department" | "collector" | "admin";
  points: number;
  badges: string[];
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: "Roads" | "Water" | "Electricity" | "Sanitation" | "PublicSafety" | "Parks" | "Transport" | "Other";
  status: "Reported" | "InProgress" | "Verified" | "Resolved" | "Rejected";
  priority: "Low" | "Medium" | "High" | "Critical";
  location: string;
  coordinates: { lat: number; lng: number };
  images: string[];
  votes: string[]; // array of user IDs
  verifications: string[]; // array of user IDs
  verificationCount: number;
  reportedBy: string; // user ID
  assignedTo?: string; // user ID (collector)
  department?: string; // department ID or name
  isAnonymous: boolean;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  issueId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: "IssueUpdate" | "CommunityVote" | "StatusChange" | "Assignment" | "System";
  title: string;
  message: string;
  isRead: boolean;
  issueId?: string;
  createdAt: string;
}

export interface Department {
  id: string;
  name: string;
  category: string;
  headName: string;
  headEmail: string;
  phone: string;
  description: string;
  assignedIssuesCount: number;
  resolvedIssuesCount: number;
  createdAt: string;
}

export interface Session {
  id: string;
  userId: string;
  deviceName: string;
  deviceType: "mobile" | "tablet" | "desktop";
  browser: string;
  operatingSystem: string;
  ipAddress: string;
  country: string;
  city: string;
  isCurrent: boolean;
  lastActive: string; // ISO String
  createdAt: string; // ISO String
  isRevoked: boolean;
}

export interface TokenBlacklist {
  id: string;
  token: string;
  userId: string;
  expiresAt: string; // ISO String
}

// In-Memory & File Store Fallback database
class JSONDatabase {
  private filePath: string;
  public users: User[] = [];
  public issues: Issue[] = [];
  public comments: Comment[] = [];
  public notifications: Notification[] = [];
  public departments: Department[] = [];
  public sessions: Session[] = [];
  public tokenBlacklist: TokenBlacklist[] = [];

  constructor() {
    this.filePath = path.join(process.cwd(), "server", "data", "db.json");
    this.ensureDirectoryAndFile();
    this.load();
  }

  private ensureDirectoryAndFile() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  private load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const data = fs.readFileSync(this.filePath, "utf-8");
        const parsed = JSON.parse(data);
        this.users = parsed.users || [];
        this.issues = parsed.issues || [];
        this.comments = parsed.comments || [];
        this.notifications = parsed.notifications || [];
        this.departments = parsed.departments || [];
        this.sessions = parsed.sessions || [];
        this.tokenBlacklist = parsed.tokenBlacklist || [];
        console.log("Database loaded successfully with local file fallback.");
      } else {
        this.seed();
        this.save();
      }
    } catch (err) {
      console.error("Failed to load local database, initializing fresh seed...", err);
      this.seed();
      this.save();
    }
  }

  public save() {
    try {
      this.ensureDirectoryAndFile();
      const payload = {
        users: this.users,
        issues: this.issues,
        comments: this.comments,
        notifications: this.notifications,
        departments: this.departments,
        sessions: this.sessions,
        tokenBlacklist: this.tokenBlacklist,
      };
      fs.writeFileSync(this.filePath, JSON.stringify(payload, null, 2), "utf-8");
    } catch (err) {
      console.error("Failed to save database to disk:", err);
    }
  }

  private seed() {
    // Seed Departments
    this.departments = [
      {
        id: "dept-roads",
        name: "Public Works & Roads Department",
        category: "Roads",
        headName: "Sarah Jenkins",
        headEmail: "sjenkins@civiconnect.gov",
        phone: "+1 (555) 019-2831",
        description: "Responsible for paving, pothole repair, lane markings, and road safety.",
        assignedIssuesCount: 2,
        resolvedIssuesCount: 15,
        createdAt: new Date().toISOString(),
      },
      {
        id: "dept-electricity",
        name: "Municipal Power & Grid",
        category: "Electricity",
        headName: "Marcus Sterling",
        headEmail: "msterling@civiconnect.gov",
        phone: "+1 (555) 019-4822",
        description: "Manages municipal power grids, street lighting, and traffic signals.",
        assignedIssuesCount: 1,
        resolvedIssuesCount: 12,
        createdAt: new Date().toISOString(),
      },
      {
        id: "dept-water",
        name: "Water Supply & Sewage Board",
        category: "Water",
        headName: "David Vance",
        headEmail: "dvance@civiconnect.gov",
        phone: "+1 (555) 019-9432",
        description: "Maintains fresh water supply, drainage, sewer pipelines, and resolving water bursts.",
        assignedIssuesCount: 1,
        resolvedIssuesCount: 24,
        createdAt: new Date().toISOString(),
      },
      {
        id: "dept-sanitation",
        name: "Sanitation & Waste Management",
        category: "Sanitation",
        headName: "Linda Gomez",
        headEmail: "lgomez@civiconnect.gov",
        phone: "+1 (555) 019-8122",
        description: "Handles garbage collections, public bin monitoring, and environmental cleanliness.",
        assignedIssuesCount: 0,
        resolvedIssuesCount: 42,
        createdAt: new Date().toISOString(),
      },
    ];

    // Seed Users with default passwords: password123 (hashed using bcrypt style placeholder or plain check)
    // For convenience, since bcrypt will hash/verify, we can store pre-computed bcrypt hash of "password123":
    // "password123" hash: $2a$10$X8f14vWunL6yGq6P6p4fH.U7A6iC3K7K17tM15Fepv3WJ0eF/q/V. (Standard for bcryptjs)
    const defaultPasswordHash = "$2a$10$Xo9.tA5vD8lB5L5T/b6pYeZ3g9.S8mUqG/k3u.Cym93XoN9u13Nqy"; // Hash for "password123"
    
    this.users = [
      {
        id: "user-citizen",
        name: "Alex Rivera",
        email: "citizen@civiconnect.org",
        passwordHash: defaultPasswordHash,
        phone: "+1 (555) 014-9923",
        city: "San Francisco",
        bio: "Civic-minded engineer passionate about building clean neighborhoods and improving city infrastructure.",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        role: "citizen",
        points: 420,
        badges: ["Pioneer Reporter", "Eagle Eye", "Community Pillar"],
        isVerified: true,
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "user-dept",
        name: "Sarah Jenkins (Roads Dept Head)",
        email: "dept@civiconnect.org",
        passwordHash: defaultPasswordHash,
        phone: "+1 (555) 019-2831",
        city: "San Francisco",
        bio: "Director of Public Works and Roads Department. Dedicated to fast civic resolution and smooth streets.",
        avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
        role: "department",
        points: 150,
        badges: ["City Guardian"],
        isVerified: true,
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "user-collector",
        name: "Carlos Mendez",
        email: "collector@civiconnect.org",
        passwordHash: defaultPasswordHash,
        phone: "+1 (555) 012-7321",
        city: "San Francisco",
        bio: "Senior Field Engineer and First Responder for road and sidewalk civic resolution.",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        role: "collector",
        points: 380,
        badges: ["Action Hero", "Swift Fixer"],
        isVerified: true,
        createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "user-admin",
        name: "Eleanor Vance",
        email: "admin@civiconnect.org",
        passwordHash: defaultPasswordHash,
        phone: "+1 (555) 019-0000",
        city: "San Francisco",
        bio: "Super Administrator of the CiviConnect Unified Platform. Managing civic services and citizen engagement.",
        avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
        role: "admin",
        points: 1000,
        badges: ["Platform Overseer", "Founding Father"],
        isVerified: true,
        createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    // Seed Issues
    this.issues = [
      {
        id: "issue-1",
        title: "Deep Pothole on Connaught Place Circle Road",
        description: "There is an extremely deep pothole on the inner circle road of Connaught Place. It is causing cars to swerve dangerously and poses an extreme hazard to cyclists, especially at night.",
        category: "Roads",
        status: "Verified",
        priority: "High",
        location: "Connaught Place, New Delhi, Delhi 110001",
        coordinates: { lat: 28.6304, lng: 77.2177 },
        images: ["https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=800&auto=format&fit=crop&q=80"],
        votes: ["user-citizen", "user-collector"],
        verifications: ["user-citizen", "user-collector", "user-admin"],
        verificationCount: 3,
        reportedBy: "user-citizen",
        department: "dept-roads",
        isAnonymous: false,
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "issue-2",
        title: "Main Water Pipe Burst - Sidewalk Flooded",
        description: "Fresh water is gushing out of a cracked pavement pipe near the entrance of MG Road Metro Station. It has been running continuously for 12 hours, creating a massive puddle and wasting valuable clean water.",
        category: "Water",
        status: "InProgress",
        priority: "Critical",
        location: "MG Road, Bengaluru, Karnataka 560001",
        coordinates: { lat: 12.9756, lng: 77.6067 },
        images: ["https://images.unsplash.com/photo-1517646287270-a5a9ca602e5c?w=800&auto=format&fit=crop&q=80"],
        votes: ["user-citizen"],
        verifications: ["user-citizen"],
        verificationCount: 1,
        reportedBy: "user-citizen",
        assignedTo: "user-collector",
        department: "dept-water",
        isAnonymous: false,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "issue-3",
        title: "Entire Block of Streetlights Broken/Dark on Marine Drive",
        description: "All streetlights along 2 blocks near Marine Drive are completely dark. This has made the street unsafe for walking at night. Two safety incidents were reported here last night.",
        category: "Electricity",
        status: "Reported",
        priority: "Critical",
        location: "Marine Drive, Mumbai, Maharashtra 400021",
        coordinates: { lat: 18.9432, lng: 72.8230 },
        images: ["https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800&auto=format&fit=crop&q=80"],
        votes: ["user-citizen", "user-admin"],
        verifications: [],
        verificationCount: 0,
        reportedBy: "user-citizen",
        department: "dept-electricity",
        isAnonymous: false,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "issue-4",
        title: "Garbage Bin Overflowing near Salt Lake Sector V",
        description: "The main public dumpster at the public park near Salt Lake Sector V is overflowing with food waste and plastics. Raccoons and stray animals are spreading trash everywhere, creating a terrible smell and health hazard.",
        category: "Sanitation",
        status: "Resolved",
        priority: "Medium",
        location: "Sector V, Salt Lake, Kolkata, West Bengal 700091",
        coordinates: { lat: 22.5735, lng: 88.4331 },
        images: ["https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=800&auto=format&fit=crop&q=80"],
        votes: ["user-citizen", "user-admin"],
        verifications: ["user-admin", "user-citizen", "user-collector"],
        verificationCount: 3,
        reportedBy: "user-admin",
        isAnonymous: true,
        resolvedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    // Seed Comments
    this.comments = [
      {
        id: "comment-1",
        issueId: "issue-1",
        userId: "user-admin",
        userName: "Eleanor Vance",
        userAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
        content: "I ran over this pothole yesterday. Thank you for reporting! I have assigned this to the Roads Department for immediate filling.",
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "comment-2",
        issueId: "issue-1",
        userId: "user-collector",
        userName: "Carlos Mendez",
        userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        content: "I will be heading to 16th Street tomorrow morning with asphalt patch supplies. Will update the progress timeline here.",
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "comment-3",
        issueId: "issue-2",
        userId: "user-collector",
        userName: "Carlos Mendez",
        userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        content: "On site now. Shutting off the main valve temporarily to locate the crack and perform the welding. Pavement repair will follow.",
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    // Seed Notifications
    this.notifications = [
      {
        id: "notif-1",
        userId: "user-citizen",
        type: "Assignment",
        title: "Collector Assigned",
        message: "Your reported water leak on Stanyan St has been assigned to Carlos Mendez (Field Collector).",
        isRead: false,
        issueId: "issue-2",
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "notif-2",
        userId: "user-citizen",
        type: "CommunityVote",
        title: "Issue Verified",
        message: "Your pothole report on 16th Street has reached 3 community verifications and is now prioritized!",
        isRead: false,
        issueId: "issue-1",
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "notif-3",
        userId: "user-citizen",
        type: "StatusChange",
        title: "Issue Resolved",
        message: "Trash overflowing near Dolores Park Playground has been resolved. Thank you for making our playground clean!",
        isRead: true,
        issueId: "issue-4",
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];
  }
}

export const db = new JSONDatabase();
