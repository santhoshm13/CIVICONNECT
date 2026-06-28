export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  bio?: string;
  avatarUrl: string;
  role: "citizen" | "department" | "collector" | "admin";
  points: number;
  badges: string[];
  isVerified: boolean;
  createdAt: string;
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
  department?: string; // department ID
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
