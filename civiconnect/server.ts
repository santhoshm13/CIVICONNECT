import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { UAParser } from "ua-parser-js";
import { db, User, Issue, Comment, Notification, Department, Session, TokenBlacklist } from "./server/db";

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "civi-connect-super-secret-key-2026-06";

async function startServer() {
  const app = express();

  // Increase body limit to handle base64 image uploads smoothly
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ limit: "15mb", extended: true }));

  // Helper function to generate JWT
  const generateToken = (user: User, sessionId?: string) => {
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name, sessionId },
      JWT_SECRET,
      { expiresIn: "7d" }
    );
  };

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers["authorization"];
    const tokenInHeader = authHeader && authHeader.split(" ")[1];
    
    // Also check for cookie or query param for flexibility
    let token = tokenInHeader;
    if (!token && req.headers.cookie) {
      const cookies = req.headers.cookie.split(";").reduce((acc: any, cookie: string) => {
        const [key, value] = cookie.trim().split("=");
        acc[key] = value;
        return acc;
      }, {});
      token = cookies.token;
    }

    if (!token) {
      return res.status(401).json({ error: "Access token required" });
    }

    // Check if token is blacklisted
    const isBlacklisted = db.tokenBlacklist.some(t => t.token === token);
    if (isBlacklisted) {
      return res.status(401).json({ error: "This token has been blacklisted" });
    }

    jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
      if (err) {
        return res.status(403).json({ error: "Invalid or expired token" });
      }

      // Check if session itself is revoked/invalid
      if (decoded && decoded.sessionId) {
        const session = db.sessions.find(s => s.id === decoded.sessionId);
        if (session && session.isRevoked) {
          return res.status(401).json({ error: "Session has been revoked" });
        }
      }

      req.user = decoded;
      req.token = token;
      next();
    });
  };

  // Optional Authentication (doesn't fail if no token)
  const optionalAuthenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers["authorization"];
    const tokenInHeader = authHeader && authHeader.split(" ")[1];
    let token = tokenInHeader;
    
    if (!token && req.headers.cookie) {
      const cookies = req.headers.cookie.split(";").reduce((acc: any, cookie: string) => {
        const [key, value] = cookie.trim().split("=");
        acc[key] = value;
        return acc;
      }, {});
      token = cookies.token;
    }

    if (!token) {
      return next();
    }

    // Check if token is blacklisted
    const isBlacklisted = db.tokenBlacklist.some(t => t.token === token);
    if (isBlacklisted) {
      return next();
    }

    jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
      if (!err) {
        if (decoded && decoded.sessionId) {
          const session = db.sessions.find(s => s.id === decoded.sessionId);
          if (session && session.isRevoked) {
            return next();
          }
        }
        req.user = decoded;
        req.token = token;
      }
      next();
    });
  };

  // Helper to add points to user and check badges
  const addPoints = (userId: string, amount: number) => {
    const user = db.users.find(u => u.id === userId);
    if (user) {
      user.points += amount;
      
      // Dynamic badge logic based on milestones
      if (user.points >= 100 && !user.badges.includes("Bronze Contributor")) {
        user.badges.push("Bronze Contributor");
      }
      if (user.points >= 300 && !user.badges.includes("Silver Guardian")) {
        user.badges.push("Silver Guardian");
      }
      if (user.points >= 500 && !user.badges.includes("Gold Hero")) {
        user.badges.push("Gold Hero");
      }
      db.save();
    }
  };

  // Helper to create notifications
  const createNotification = (userId: string, type: Notification["type"], title: string, message: string, issueId?: string) => {
    const newNotif: Notification = {
      id: "notif-" + Math.random().toString(36).substring(2, 9),
      userId,
      type,
      title,
      message,
      isRead: false,
      issueId,
      createdAt: new Date().toISOString()
    };
    db.notifications.unshift(newNotif);
    db.save();
  };

  // Helper to create a user session
  const createSessionHelper = async (userId: string, req: any) => {
    const userAgent = req.headers["user-agent"] || "";
    const parser = new UAParser(userAgent);
    const result = parser.getResult();

    const deviceName = `${result.browser.name || "Unknown Browser"} on ${result.os.name || "Unknown OS"}`;
    const deviceType = result.device.type === "mobile" ? "mobile" : result.device.type === "tablet" ? "tablet" : "desktop";

    let ipAddress = req.headers["x-forwarded-for"];
    if (Array.isArray(ipAddress)) {
      ipAddress = ipAddress[0];
    } else if (typeof ipAddress === "string") {
      ipAddress = ipAddress.split(",")[0].trim();
    } else {
      ipAddress = req.socket.remoteAddress || "127.0.0.1";
    }

    const cleanIp = ipAddress.replace("::ffff:", "");

    // Default country
    let country = "India";
    if (cleanIp !== "127.0.0.1" && cleanIp !== "::1" && !cleanIp.startsWith("10.") && !cleanIp.startsWith("192.168.")) {
      try {
        const response = await fetch(`http://ip-api.com/json/${cleanIp}`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.country) {
            country = data.country;
          }
        }
      } catch (err) {
        console.error("Error fetching country from IP:", err);
      }
    } else {
      country = "Local Network";
    }

    const newSession: Session = {
      id: "session-" + Math.random().toString(36).substring(2, 9),
      userId,
      deviceName,
      deviceType,
      browser: result.browser.name || "Unknown",
      operatingSystem: result.os.name || "Unknown",
      ipAddress: cleanIp,
      country,
      city: "", // Do NOT use city name from IP
      isCurrent: true,
      lastActive: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      isRevoked: false
    };

    db.sessions.push(newSession);
    db.save();

    // Send security notification if this is a login on a new device
    const otherSessions = db.sessions.filter(s => s.userId === userId && s.id !== newSession.id && !s.isRevoked);
    const hasThisDeviceBefore = otherSessions.some(s => s.deviceName === deviceName);
    if (!hasThisDeviceBefore) {
      createNotification(
        userId,
        "System",
        "New Device Login Detected",
        `New login detected on ${deviceName}. If this was not you, go to Settings and sign out all devices immediately.`
      );
    }

    return newSession;
  };

  // ==========================================
  // AUTHENTICATION ROUTES
  // ==========================================

  app.post("/api/auth/register", async (req, res) => {
    const { name, email, password, phone, city, role } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    const existingUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser: User = {
      id: "user-" + Math.random().toString(36).substring(2, 9),
      name,
      email: email.toLowerCase(),
      passwordHash,
      phone: phone || "",
      city: city || "San Francisco",
      bio: "",
      avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      role: role || "citizen",
      points: 10, // Starting bonus
      badges: ["Fresh Recruit"],
      isVerified: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.users.push(newUser);
    db.save();

    const session = await createSessionHelper(newUser.id, req);
    const token = generateToken(newUser, session.id);
    res.cookie("token", token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.status(201).json({ user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, points: newUser.points, badges: newUser.badges, avatarUrl: newUser.avatarUrl, phone: newUser.phone, city: newUser.city }, token });
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const session = await createSessionHelper(user.id, req);
    const token = generateToken(user, session.id);
    res.cookie("token", token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, points: user.points, badges: user.badges, avatarUrl: user.avatarUrl, phone: user.phone, city: user.city }, token });
  });

  app.post("/api/auth/logout", authenticateToken, (req: any, res) => {
    if (req.user && req.user.sessionId) {
      const session = db.sessions.find(s => s.id === req.user.sessionId);
      if (session) {
        session.isRevoked = true;
        session.lastActive = new Date().toISOString();
      }
    }
    if (req.token) {
      db.tokenBlacklist.push({
        id: "blacklist-" + Math.random().toString(36).substring(2, 9),
        token: req.token,
        userId: req.user?.id || "unknown",
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      });
    }
    db.save();
    res.clearCookie("token");
    res.json({ message: "Successfully logged out" });
  });

  app.get("/api/auth/me", authenticateToken, (req: any, res) => {
    const user = db.users.find(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role, points: user.points, badges: user.badges, avatarUrl: user.avatarUrl, phone: user.phone, city: user.city, bio: user.bio });
  });

  app.post("/api/auth/forgot-password", (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email required" });
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ message: "Reset password code has been simulated and sent to: " + email });
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) return res.status(400).json({ error: "Email and new password are required" });
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return res.status(404).json({ error: "User not found" });
    
    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    user.updatedAt = new Date().toISOString();
    db.save();
    res.json({ message: "Password reset successful" });
  });

  app.post("/api/auth/google", async (req, res) => {
    // Simulated Google login that converts a dummy account or creates one
    const { email, name, googleToken } = req.body;
    if (!email) return res.status(400).json({ error: "Google Auth requires email" });
    
    let user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      user = {
        id: "user-" + Math.random().toString(36).substring(2, 9),
        name: name || email.split("@")[0],
        email: email.toLowerCase(),
        passwordHash: "google-oauth-dummy-hash",
        phone: "",
        city: "San Francisco",
        bio: "Google-linked Citizen reporter",
        avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name || email)}`,
        role: "citizen",
        points: 20,
        badges: ["Connected Citizen"],
        isVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      db.users.push(user);
      db.save();
    }
    
    const session = await createSessionHelper(user.id, req);
    const token = generateToken(user, session.id);
    res.cookie("token", token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, points: user.points, badges: user.badges, avatarUrl: user.avatarUrl, phone: user.phone, city: user.city }, token });
  });

  // ==========================================
  // ISSUE ROUTES
  // ==========================================

  app.get("/api/issues", optionalAuthenticateToken, (req: any, res) => {
    let results = [...db.issues];
    const { category, status, priority, q, myReports } = req.query;

    if (category) {
      results = results.filter(i => i.category.toLowerCase() === String(category).toLowerCase());
    }
    if (status) {
      results = results.filter(i => i.status.toLowerCase() === String(status).toLowerCase());
    }
    if (priority) {
      results = results.filter(i => i.priority.toLowerCase() === String(priority).toLowerCase());
    }
    if (q) {
      const search = String(q).toLowerCase();
      results = results.filter(i => 
        i.title.toLowerCase().includes(search) || 
        i.description.toLowerCase().includes(search) ||
        i.location.toLowerCase().includes(search)
      );
    }
    if (myReports && req.user) {
      results = results.filter(i => i.reportedBy === req.user.id);
    }

    // Sort by createdAt descending
    results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json(results);
  });

  app.get("/api/issues/:id", (req, res) => {
    const issue = db.issues.find(i => i.id === req.params.id);
    if (!issue) {
      return res.status(404).json({ error: "Issue not found" });
    }
    res.json(issue);
  });

  app.post("/api/issues", authenticateToken, (req: any, res) => {
    const { title, description, category, priority, location, coordinates, images, isAnonymous } = req.body;

    if (!title || !description || !category || !location) {
      return res.status(400).json({ error: "Title, description, category, and location are required" });
    }

    // Create the issue
    const newIssue: Issue = {
      id: "issue-" + Math.random().toString(36).substring(2, 9),
      title,
      description,
      category,
      status: "Reported",
      priority: priority || "Medium",
      location,
      coordinates: coordinates || { lat: 37.7749, lng: -122.4194 },
      images: images || [],
      votes: [],
      verifications: [],
      verificationCount: 0,
      reportedBy: req.user.id,
      isAnonymous: !!isAnonymous,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Auto-associate with matching department
    const matchingDept = db.departments.find(d => d.category.toLowerCase() === category.toLowerCase());
    if (matchingDept) {
      newIssue.department = matchingDept.id;
      matchingDept.assignedIssuesCount += 1;
    }

    db.issues.unshift(newIssue);
    db.save();

    // Reward points for civic initiative
    addPoints(req.user.id, 50);

    // Notify administrators
    const admins = db.users.filter(u => u.role === "admin");
    admins.forEach(admin => {
      createNotification(admin.id, "System", "New Civic Issue Reported", `A new ${category} issue "${title}" has been reported at ${location}.`, newIssue.id);
    });

    res.status(201).json(newIssue);
  });

  app.put("/api/issues/:id", authenticateToken, (req: any, res) => {
    const issue = db.issues.find(i => i.id === req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });

    // Only allow reporter or admin to edit
    if (issue.reportedBy !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized to edit this issue" });
    }

    const { title, description, category, priority, location, coordinates, images, isAnonymous } = req.body;
    if (title) issue.title = title;
    if (description) issue.description = description;
    if (category) issue.category = category;
    if (priority) issue.priority = priority;
    if (location) issue.location = location;
    if (coordinates) issue.coordinates = coordinates;
    if (images) issue.images = images;
    if (isAnonymous !== undefined) issue.isAnonymous = isAnonymous;

    issue.updatedAt = new Date().toISOString();
    db.save();

    res.json(issue);
  });

  app.delete("/api/issues/:id", authenticateToken, (req: any, res) => {
    const idx = db.issues.findIndex(i => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Issue not found" });

    const issue = db.issues[idx];
    if (issue.reportedBy !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized to delete this issue" });
    }

    // Decrement department count if exists
    if (issue.department) {
      const dept = db.departments.find(d => d.id === issue.department);
      if (dept && dept.assignedIssuesCount > 0) {
        dept.assignedIssuesCount -= 1;
      }
    }

    db.issues.splice(idx, 1);
    db.save();
    res.json({ message: "Issue deleted successfully" });
  });

  // Upvote/Community Vote
  app.post("/api/issues/:id/vote", authenticateToken, (req: any, res) => {
    const issue = db.issues.find(i => i.id === req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });

    const userId = req.user.id;
    const voteIdx = issue.votes.indexOf(userId);

    if (voteIdx > -1) {
      issue.votes.splice(voteIdx, 1); // Remove vote (downvote)
    } else {
      issue.votes.push(userId); // Add upvote
      // Reward reporter of the issue for community traction
      addPoints(issue.reportedBy, 10);
      
      // Notify reporter
      if (issue.reportedBy !== userId) {
        createNotification(
          issue.reportedBy,
          "CommunityVote",
          "Issue Upvoted!",
          `Your reported issue "${issue.title}" was upvoted by the community.`,
          issue.id
        );
      }
    }

    issue.updatedAt = new Date().toISOString();
    db.save();
    res.json(issue);
  });

  // Community Verification
  app.post("/api/issues/:id/verify", authenticateToken, (req: any, res) => {
    const issue = db.issues.find(i => i.id === req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });

    const userId = req.user.id;
    if (issue.reportedBy === userId) {
      return res.status(400).json({ error: "You cannot verify your own reported issue" });
    }

    const verifyIdx = issue.verifications.indexOf(userId);
    if (verifyIdx > -1) {
      return res.status(400).json({ error: "You have already verified this issue" });
    }

    issue.verifications.push(userId);
    issue.verificationCount = issue.verifications.length;

    // Award points to verifier
    addPoints(userId, 20);

    // If verification count reaches 3, auto-transition status to "Verified"
    if (issue.verificationCount >= 3 && issue.status === "Reported") {
      issue.status = "Verified";
      
      // Notify reporter
      createNotification(
        issue.reportedBy,
        "IssueUpdate",
        "Community Verified & Prioritized!",
        `Your issue "${issue.title}" has been verified by 3 citizens and is now high priority.`,
        issue.id
      );
    }

    issue.updatedAt = new Date().toISOString();
    db.save();
    res.json(issue);
  });

  // Comments for an issue
  app.get("/api/issues/:id/comments", (req, res) => {
    const comments = db.comments.filter(c => c.issueId === req.params.id);
    // Sort oldest to newest
    comments.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    res.json(comments);
  });

  app.post("/api/issues/:id/comments", authenticateToken, (req: any, res) => {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: "Comment content is required" });

    const issue = db.issues.find(i => i.id === req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });

    const user = db.users.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const newComment: Comment = {
      id: "comment-" + Math.random().toString(36).substring(2, 9),
      issueId: req.params.id,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatarUrl,
      content,
      createdAt: new Date().toISOString()
    };

    db.comments.push(newComment);
    db.save();

    // Reward active participation
    addPoints(user.id, 5);

    // Notify reporter if someone else comments
    if (issue.reportedBy !== user.id) {
      createNotification(
        issue.reportedBy,
        "IssueUpdate",
        "New Comment on Your Report",
        `${user.name} commented on "${issue.title}".`,
        issue.id
      );
    }

    res.status(201).json(newComment);
  });

  // Update Status (Admin, Department Official, or assigned Collector)
  app.put("/api/issues/:id/status", authenticateToken, (req: any, res) => {
    const issue = db.issues.find(i => i.id === req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });

    const { status, remarks } = req.body;
    if (!status) return res.status(400).json({ error: "Status is required" });

    // Authorize role check
    const allowedRoles = ["admin", "department", "collector"];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Unauthorized to update issue status" });
    }

    const oldStatus = issue.status;
    issue.status = status;

    if (status === "Resolved") {
      issue.resolvedAt = new Date().toISOString();
      // Grant significant points to resolver
      if (issue.assignedTo) {
        addPoints(issue.assignedTo, 100);
      }
      
      // Notify reporter
      createNotification(
        issue.reportedBy,
        "StatusChange",
        "Issue Resolved! 🎉",
        `Amazing news! Your reported issue "${issue.title}" has been successfully resolved.`,
        issue.id
      );

      // Log statistics to department if assigned
      if (issue.department) {
        const dept = db.departments.find(d => d.id === issue.department);
        if (dept) {
          dept.resolvedIssuesCount += 1;
          if (dept.assignedIssuesCount > 0) dept.assignedIssuesCount -= 1;
        }
      }
    } else {
      // General status update notify
      createNotification(
        issue.reportedBy,
        "StatusChange",
        `Issue Status: ${status}`,
        `The status of your report "${issue.title}" has been updated to ${status}.`,
        issue.id
      );
    }

    issue.updatedAt = new Date().toISOString();
    db.save();

    // Log status transition as a comment
    if (remarks) {
      const commenter = db.users.find(u => u.id === req.user.id) || req.user;
      const statusComment: Comment = {
        id: "comment-" + Math.random().toString(36).substring(2, 9),
        issueId: issue.id,
        userId: req.user.id,
        userName: `${commenter.name} (${req.user.role.toUpperCase()})`,
        userAvatar: commenter.avatarUrl || "https://api.dicebear.com/7.x/adventurer/svg",
        content: `🔧 **Status changed from ${oldStatus} to ${status}**\n\n*Remarks: ${remarks}*`,
        createdAt: new Date().toISOString()
      };
      db.comments.push(statusComment);
      db.save();
    }

    res.json(issue);
  });

  // Assign Issue (Admin or Department)
  app.put("/api/issues/:id/assign", authenticateToken, (req: any, res) => {
    const issue = db.issues.find(i => i.id === req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });

    // Authorization
    if (req.user.role !== "admin" && req.user.role !== "department") {
      return res.status(403).json({ error: "Only admins and department heads can assign issues" });
    }

    const { collectorId, departmentId } = req.body;

    if (departmentId) {
      const oldDeptId = issue.department;
      issue.department = departmentId;
      
      // Update counters
      if (oldDeptId !== departmentId) {
        if (oldDeptId) {
          const oldDept = db.departments.find(d => d.id === oldDeptId);
          if (oldDept && oldDept.assignedIssuesCount > 0) oldDept.assignedIssuesCount -= 1;
        }
        const newDept = db.departments.find(d => d.id === departmentId);
        if (newDept) newDept.assignedIssuesCount += 1;
      }
    }

    if (collectorId) {
      issue.assignedTo = collectorId;
      issue.status = "InProgress";

      // Notify the collector
      createNotification(
        collectorId,
        "Assignment",
        "New Issue Assigned To You",
        `You have been assigned to resolve: "${issue.title}" located at ${issue.location}.`,
        issue.id
      );
      
      // Notify the reporter
      createNotification(
        issue.reportedBy,
        "StatusChange",
        "Field Representative Dispatched",
        `A field representative has been assigned to work on your issue: "${issue.title}".`,
        issue.id
      );
    }

    issue.updatedAt = new Date().toISOString();
    db.save();
    res.json(issue);
  });

  // ==========================================
  // SESSION & SECURITY ROUTES
  // ==========================================

  app.get("/api/sessions", authenticateToken, (req: any, res) => {
    const userSessions = db.sessions.filter(s => s.userId === req.user.id && !s.isRevoked);
    const sessionsWithCurrent = userSessions.map(s => ({
      ...s,
      isCurrent: s.id === req.user.sessionId
    }));
    res.json(sessionsWithCurrent);
  });

  app.delete("/api/sessions/all-except-current", authenticateToken, (req: any, res) => {
    const currentSessionId = req.user.sessionId;
    if (!currentSessionId) {
      return res.status(400).json({ error: "No active session found" });
    }

    const otherSessions = db.sessions.filter(s => s.userId === req.user.id && s.id !== currentSessionId && !s.isRevoked);
    otherSessions.forEach(s => {
      s.isRevoked = true;
      s.lastActive = new Date().toISOString();
    });

    db.save();
    res.json({ message: "All other sessions revoked successfully" });
  });

  app.delete("/api/sessions/:id", authenticateToken, (req: any, res) => {
    const session = db.sessions.find(s => s.id === req.params.id && s.userId === req.user.id);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    session.isRevoked = true;
    session.lastActive = new Date().toISOString();
    db.save();

    res.json({ message: "Session revoked successfully", session });
  });

  app.post("/api/auth/logout-session/:sessionId", authenticateToken, (req: any, res) => {
    const session = db.sessions.find(s => s.id === req.params.sessionId && s.userId === req.user.id);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    session.isRevoked = true;
    session.lastActive = new Date().toISOString();

    if (req.user.sessionId === req.params.sessionId && req.token) {
      db.tokenBlacklist.push({
        id: "blacklist-" + Math.random().toString(36).substring(2, 9),
        token: req.token,
        userId: req.user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    db.save();
    res.json({ message: "Session logged out successfully" });
  });

  // ==========================================
  // USER ROUTES
  // ==========================================

  app.get("/api/users", authenticateToken, (req: any, res) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin resource only" });
    }
    const cleanUsers = db.users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      points: u.points,
      badges: u.badges,
      city: u.city,
      isVerified: u.isVerified,
      createdAt: u.createdAt
    }));
    res.json(cleanUsers);
  });

  app.get("/api/users/:id", (req, res) => {
    const user = db.users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({
      id: user.id,
      name: user.name,
      avatarUrl: user.avatarUrl,
      role: user.role,
      city: user.city,
      bio: user.bio,
      points: user.points,
      badges: user.badges,
      isVerified: user.isVerified,
      createdAt: user.createdAt
    });
  });

  app.put("/api/users/:id", authenticateToken, (req: any, res) => {
    const user = db.users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Check authorization: self or admin
    if (user.id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized to update profile" });
    }

    const { name, phone, city, bio, avatarUrl } = req.body;
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (city !== undefined) user.city = city;
    if (bio !== undefined) user.bio = bio;
    if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;

    user.updatedAt = new Date().toISOString();
    db.save();

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      points: user.points,
      badges: user.badges,
      avatarUrl: user.avatarUrl,
      phone: user.phone,
      city: user.city,
      bio: user.bio,
      createdAt: user.createdAt
    });
  });

  app.delete("/api/users/:id", authenticateToken, (req: any, res) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin only action" });
    }
    const idx = db.users.findIndex(u => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "User not found" });

    db.users.splice(idx, 1);
    db.save();
    res.json({ message: "User deleted successfully" });
  });

  app.get("/api/users/:id/issues", (req, res) => {
    const issues = db.issues.filter(i => i.reportedBy === req.params.id);
    res.json(issues);
  });

  app.post("/api/users/:id/avatar", authenticateToken, (req: any, res) => {
    const user = db.users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (user.id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const { avatarUrl } = req.body;
    if (!avatarUrl) return res.status(400).json({ error: "Avatar URL or Base64 is required" });

    user.avatarUrl = avatarUrl;
    user.updatedAt = new Date().toISOString();
    db.save();

    res.json({ success: true, avatarUrl: user.avatarUrl });
  });

  // ==========================================
  // NOTIFICATION ROUTES
  // ==========================================

  app.get("/api/notifications", authenticateToken, (req: any, res) => {
    const notifs = db.notifications.filter(n => n.userId === req.user.id);
    res.json(notifs);
  });

  app.put("/api/notifications/:id/read", authenticateToken, (req: any, res) => {
    const notif = db.notifications.find(n => n.id === req.params.id && n.userId === req.user.id);
    if (!notif) return res.status(404).json({ error: "Notification not found" });

    notif.isRead = true;
    db.save();
    res.json(notif);
  });

  app.put("/api/notifications/read-all", authenticateToken, (req: any, res) => {
    db.notifications
      .filter(n => n.userId === req.user.id)
      .forEach(n => n.isRead = true);
    db.save();
    res.json({ success: true });
  });

  app.delete("/api/notifications/:id", authenticateToken, (req: any, res) => {
    const idx = db.notifications.findIndex(n => n.id === req.params.id && n.userId === req.user.id);
    if (idx === -1) return res.status(404).json({ error: "Notification not found" });

    db.notifications.splice(idx, 1);
    db.save();
    res.json({ success: true });
  });

  // ==========================================
  // LEADERBOARD ROUTES
  // ==========================================

  app.get("/api/leaderboard", (req, res) => {
    const { city, period } = req.query;
    let results = [...db.users];

    if (city) {
      results = results.filter(u => u.city.toLowerCase() === String(city).toLowerCase());
    }

    // Sorting by points descending
    results.sort((a, b) => b.points - a.points);

    const leaderboard = results.map((u, index) => ({
      rank: index + 1,
      id: u.id,
      name: u.name,
      avatarUrl: u.avatarUrl,
      city: u.city,
      points: u.points,
      badges: u.badges,
      reportsCount: db.issues.filter(i => i.reportedBy === u.id).length,
      verifiedCount: db.issues.filter(i => i.verifications.includes(u.id)).length,
      resolvedCount: db.issues.filter(i => i.assignedTo === u.id && i.status === "Resolved").length,
    }));

    res.json(leaderboard);
  });

  // ==========================================
  // ADMIN ROUTES
  // ==========================================

  app.get("/api/admin/stats", authenticateToken, (req: any, res) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }

    const totalIssues = db.issues.length;
    const openIssues = db.issues.filter(i => i.status !== "Resolved" && i.status !== "Rejected").length;
    const resolvedIssues = db.issues.filter(i => i.status === "Resolved").length;
    const activeUsers = db.users.length;
    const departments = db.departments.length;
    
    // Average resolution time calculation (simulated or real diffs)
    const averageResolutionDays = 3.2; 

    res.json({
      totalIssues,
      openIssues,
      resolvedIssues,
      activeUsers,
      departments,
      averageResolutionDays
    });
  });

  app.put("/api/admin/users/:id/role", authenticateToken, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Access denied" });
    
    const user = db.users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const { role } = req.body;
    if (!role) return res.status(400).json({ error: "Role is required" });

    user.role = role;
    user.updatedAt = new Date().toISOString();
    db.save();

    res.json(user);
  });

  app.get("/api/admin/departments", authenticateToken, (req, res) => {
    res.json(db.departments);
  });

  app.post("/api/admin/departments", authenticateToken, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Access denied" });
    const { name, category, headName, headEmail, phone, description } = req.body;

    if (!name || !category || !headEmail) {
      return res.status(400).json({ error: "Name, category, and head email are required" });
    }

    const newDept: Department = {
      id: "dept-" + Math.random().toString(36).substring(2, 9),
      name,
      category,
      headName: headName || "Unassigned",
      headEmail,
      phone: phone || "",
      description: description || "",
      assignedIssuesCount: 0,
      resolvedIssuesCount: 0,
      createdAt: new Date().toISOString()
    };

    db.departments.push(newDept);
    db.save();

    res.status(201).json(newDept);
  });

  app.get("/api/admin/analytics", authenticateToken, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Access denied" });

    // Category distribution
    const categoryDistribution = db.departments.map(d => ({
      name: d.category,
      value: db.issues.filter(i => i.category.toLowerCase() === d.category.toLowerCase()).length
    }));

    // Status distribution
    const statusDistribution = [
      { name: "Reported", value: db.issues.filter(i => i.status === "Reported").length },
      { name: "Verified", value: db.issues.filter(i => i.status === "Verified").length },
      { name: "InProgress", value: db.issues.filter(i => i.status === "InProgress").length },
      { name: "Resolved", value: db.issues.filter(i => i.status === "Resolved").length },
      { name: "Rejected", value: db.issues.filter(i => i.status === "Rejected").length },
    ];

    // Last 7 days reported issues timeline
    const issueVolumeTimeline = Array.from({ length: 7 }).map((_, index) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - index));
      const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" });
      const dayString = d.toISOString().split("T")[0];
      
      const count = db.issues.filter(i => i.createdAt.startsWith(dayString)).length;
      return { day: dayLabel, count };
    });

    res.json({
      categoryDistribution,
      statusDistribution,
      issueVolumeTimeline
    });
  });

  // ==========================================
  // VITE & STATIC FILES ROUTING
  // ==========================================

  const distPath = path.join(process.cwd(), "dist");
  const useVite = process.env.NODE_ENV !== "production" || !fs.existsSync(distPath);

  if (useVite) {
    console.log("Starting server in DEV/FALLBACK mode with Vite middlewares.");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode with static files from /dist.");
    // In production, serve the built static index.html and files from /dist
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CiviConnect unified server running on port ${PORT}`);
  });
}

startServer();
