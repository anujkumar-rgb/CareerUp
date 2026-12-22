ï»¿// Builds the AppState document the React client renders, scoped to the signed-in user.
import * as M from '../models/index.js';
import { out } from './util.js';

const PUBLIC_ONLY = {
  about: '', skills: [], education: [], experience: [], achievements: [], location: '', degree: '', views: 0,
};

const canView = (target, me) =>
  target._id === me._id ||
  target.privacy === 'everyone' ||
  (target.privacy === 'college' && target.college === me.college);

/** Never expose passwords, MFA secrets, recovery hashes, other people's emails, or resume files in bulk. */
function publicUser(u, me) {
  const {
    _id, passHash: _p, resumeData, resumePath, email, googleId: _gid,
    mfaSecret: _ms, mfaPendingSecret: _mps, mfaRecoveryCodes, passkeys,
    ...rest
  } = u;
  const isMe = _id === me._id;
  const user = {
    id: _id,
    ...rest,
    email: isMe ? email : '',
    authProvider: isMe ? (u.authProvider || 'local') : undefined,
    mfaEnabled: Boolean(u.mfaEnabled),
    ...(isMe
      ? {
          recoveryCodesRemaining: (mfaRecoveryCodes || []).filter((rc) => !rc.used).length,
          passkeys: (passkeys || []).map((pk) => ({ id: pk.id, deviceName: pk.deviceName, createdAt: pk.createdAt })),
        }
      : {}),
  };
  if (resumeData || resumePath) user.resumeUrl = `/api/users/${_id}/resume`;
  if (!canView(u, me)) {
    Object.assign(user, PUBLIC_ONLY);
    delete user.github;
    delete user.resumeName;
    delete user.resumeUrl;
  }
  return user;
}

export async function buildState(me) {
  const id = me._id;
  const [
    users, connections, endorsements, projects, lists, applications, courseRows, roadmapRows, badgeRows,
    communities, groups, notifications, messages, quizResults, savedSearches, reports, mentorRequests,
    teamPosts, referrals, postedOpportunities, regs, noteRows,
    launches, mockSessions, roasts, playbooks, sprints, mailOutbox, companies, agentMessages, certificates,
  ] = await Promise.all([
    M.User.find().lean(),
    M.Connection.find({ $or: [{ status: 'accepted' }, { from: id }, { to: id }] }).lean(),
    M.Endorsement.find().lean(),
    M.Project.find().lean(),
    M.UserList.find({ owner: id }).lean(),
    M.Application.find({ userId: id }).lean(),
    M.CourseProgress.find({ userId: id }).lean(),
    M.RoadmapProgress.find().lean(),
    M.UserBadges.find().lean(),
    M.Community.find().sort({ createdAt: -1 }).lean(),
    M.Group.find({ members: id }).sort({ createdAt: -1 }).lean(),
    M.Notification.find({ userId: id }).sort({ createdAt: -1 }).lean(),
    M.Message.find({ $or: [{ from: id }, { to: id }] }).sort({ createdAt: 1 }).lean(),
    M.QuizResult.find().lean(),
    M.SavedSearch.find({ userId: id }).lean(),
    M.Report.find({ userId: id }).lean(),
    M.MentorRequest.find({ $or: [{ from: id }, { mentorId: id }] }).lean(),
    M.TeamPost.find().sort({ createdAt: -1 }).lean(),
    M.Referral.find({ $or: [{ from: id }, { alumnusId: id }] }).lean(),
    M.PostedOpportunity.find().sort({ createdAt: -1 }).lean(),
    M.Registration.find({ userId: id }).lean(),
    M.InterviewNote.find({ userId: id }).lean(),
    M.Launch.find().sort({ createdAt: -1 }).lean(),
    M.MockSession.find().sort({ createdAt: -1 }).lean(),
    M.RoastRequest.find().sort({ createdAt: -1 }).lean(),
    M.Playbook.find().sort({ createdAt: -1 }).lean(),
    M.SprintLog.find().sort({ day: -1, createdAt: -1 }).lean(),
    M.MailLog.find({ userId: id }).sort({ createdAt: -1 }).limit(20).lean(),
    M.Company.find().sort({ name: 1 }).lean(),
    M.AgentMessage.find({ userId: id }).sort({ createdAt: 1 }).limit(50).lean(),
    M.Certificate.find().sort({ issuedAt: -1 }).lean(),
  ]);

  const courseProgress = { [id]: Object.fromEntries(courseRows.map((r) => [r.courseId, r.status])) };

  const roadmapProgress = {};
  for (const r of roadmapRows) (roadmapProgress[r.userId] ||= {})[r.role] = r.steps;

  const regIds = (kind) => ({ [id]: regs.filter((r) => r.kind === kind).map((r) => r.refId) });

  const interviewNotes = {};
  for (const n of noteRows) ((interviewNotes[`${id}:${n.role}`] ||= {})[n.question] = { rating: n.rating, note: n.note });

  // Group lookups: communities keep posts newest first (the client expects that).
  const sortPosts = (c) => ({ ...out(c), posts: [...(c.posts ?? [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
  const sortComments = (l) => ({ ...out(l), comments: [...(l.comments ?? [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
  const sortFeedbacks = (r) => ({ ...out(r), feedbacks: [...(r.feedbacks ?? [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });

  return {
    users: users.map((u) => publicUser(u, me)),
    sessionUserId: id,
    connections: connections.map(out),
    endorsements: endorsements.map(out),
    projects: projects.map(out),
    lists: lists.map(out),
    applications: applications.map(out),
    courseProgress,
    roadmapProgress,
    badges: Object.fromEntries(badgeRows.map((b) => [b._id, b.names])),
    communities: communities.map(sortPosts),
    groups: groups.map(sortPosts),
    notifications: notifications.map(out),
    messages: messages.map(out),
    quizResults: quizResults.map(out),
    savedSearches: savedSearches.map(out),
    reports: reports.map(out),
    mentorRequests: mentorRequests.map(out),
    teamPosts: teamPosts.map(out),
    referrals: referrals.map(out),
    postedOpportunities: postedOpportunities.map(out),
    eventRegs: regIds('event'),
    hackathonRegs: regIds('hackathon'),
    reminders: regIds('reminder'),
    interviewNotes,
    likedPosts: {},
    launches: launches.map(sortComments),
    mockSessions: mockSessions.map(out),
    roasts: roasts.map(sortFeedbacks),
    playbooks: playbooks.map(out),
    sprints: sprints.map(out),
    mailOutbox: mailOutbox.map(out),
    companies: companies.map(out),
    agentMessages: agentMessages.map(out),
    certificates: certificates.map(out),
  };
}


