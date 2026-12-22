// CareerPilot: Hybrid Student Career Agent powered by real MongoDB tools + optional Gemini 4 Hydrogen (@google/genai).
// Works 100% out-of-the-box with zero API keys via live MERN tool execution, and automatically upgrades
// response synthesis with Gemini 4 Hydrogen when GEMINI_API_KEY is configured in server/.env.
import { GoogleGenAI } from '@google/genai';
import * as M from '../models/index.js';
import { newId, str } from './util.js';

const norm = (s) => String(s || '').trim().toLowerCase();
const matchPct = (have, req) => {
  if (!req?.length) return 0;
  const set = new Set((have || []).map(norm));
  return Math.round((req.filter((s) => set.has(norm(s))).length / req.length) * 100);
};

const hasRealGeminiKey = () => {
  const key = String(process.env.GEMINI_API_KEY || '').trim();
  if (!key || key.length < 12) return false;
  return !/^(your[-_]?|change[-_]?me|placeholder|replace[-_]?me|xxx)/i.test(key);
};

export function getAgentStatus() {
  const model = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
  const geminiConfigured = hasRealGeminiKey();
  return {
    ready: true,
    geminiConfigured,
    mode: geminiConfigured ? model : 'careerpilot-mern',
    toolCount: 9,
  };
}

async function runTool(traces, name, fn) {
  const start = Date.now();
  const out = await fn();
  traces.push({ name, summary: out.summary, ms: Math.max(1, Date.now() - start) });
  return out;
}

export async function runCareerAgent(me, prompt) {
  const q = str(prompt, 1200);
  const ql = q.toLowerCase();
  const traces = [];
  const actions = [];
  const observations = {};
  const sections = [];
  let mutated = false;

  const [roles, companies, allJobs, allInternships, courses, playbooks, projects, apps, mockSessions, users] = await Promise.all([
    M.Role.find().lean(),
    M.Company.find().lean(),
    M.Job.find().lean(),
    M.Internship.find().lean(),
    M.Course.find().lean(),
    M.Playbook.find().lean(),
    M.Project.find({ userId: me._id }).lean(),
    M.Application.find({ userId: me._id }).lean(),
    M.MockSession.find({ status: 'open' }).lean(),
    M.User.find().select('name college headline isMentor isAlumnus mentorAreas skills').lean(),
  ]);

  // Detect any explicitly mentioned role or company in the prompt
  const mentionedRole = roles.find((r) => ql.includes(r._id.toLowerCase()));
  const activeRole = mentionedRole || roles.find((r) => r._id === (me.targetRole || 'Full Stack Intern')) || roles[0];
  const mentionedCompany = companies.find((c) => ql.includes(c.name.toLowerCase()));

  // ---------- WRITE ACTION 1: Switch Target Role ----------
  if (mentionedRole && /(switch|change|set|update).*(target|role|track)/i.test(q)) {
    await runTool(traces, 'switch_target_role', async () => {
      await M.User.updateOne({ _id: me._id }, { $set: { targetRole: mentionedRole._id } });
      mutated = true;
      return { summary: `Updated targetRole to ${mentionedRole._id}` };
    });
    observations.targetRoleUpdated = mentionedRole._id;
    sections.push(`Updated your Target Role Track in MongoDB to **${mentionedRole._id}**. Your Command Center readiness bar and 3D Skill Topology now track this role.`);
    actions.push({ label: `Open ${mentionedRole._id} 3D Skill Gap`, to: '/skill-gap', kind: 'route', meta: 'Updated' });
  }

  // ---------- WRITE ACTION 2: Log Daily Career Sprint ----------
  if (/(log|check[\s-]?in|record).*(sprint|streak|study|practice)/i.test(q)) {
    const minsMatch = q.match(/(\d{2,3})\s*(min|mins|minutes|m\b)/i);
    const minutes = minsMatch ? Math.min(480, Math.max(10, Number(minsMatch[1]))) : 45;
    const focus = /dsa|algo|leetcode|coding/i.test(q) ? 'DSA Practice'
      : /mock|interview/i.test(q) ? 'Mock Prep'
      : /apply|application|job|resume/i.test(q) ? 'Applications'
      : /course|roadmap|learn/i.test(q) ? 'Roadmap & Course'
      : 'Project Build';
    const cleanedNote = q.replace(/^(please\s+)?(log|check[\s-]?in|record)\s+(today'?s?\s+)?(my\s+)?(daily\s+)?(career\s+)?(sprint|streak)[:\s-]*/i, '').trim() || `Completed ${minutes}m of ${focus}`;
    const day = new Date().toISOString().slice(0, 10);

    await runTool(traces, 'log_daily_sprint', async () => {
      await M.SprintLog.updateOne(
        { _id: `sp:${me._id}:${day}` },
        { $set: { userId: me._id, day, focus, minutes, note: cleanedNote.slice(0, 280), createdAt: new Date() } },
        { upsert: true },
      );
      mutated = true;
      return { summary: `Logged ${minutes}m ${focus} sprint for ${day}` };
    });
    observations.loggedSprint = { day, focus, minutes, note: cleanedNote };
    sections.push(`Logged today's Daily Career Sprint to MongoDB (**${focus} Â· ${minutes} mins**: "${cleanedNote}") â€” **+4 XP** earned and your streak is updated!`);
    actions.push({ label: 'View Command Center Streak', to: '/', kind: 'route', meta: '+4 XP' });
  }

  // ---------- WRITE ACTION 3: Save Best Matching Job/Internship to Tracker ----------
  if (/(save|bookmark|track).*(top|best|matching|first).*(job|internship|role|opening)/i.test(q)) {
    const wantIntern = /intern/i.test(q);
    const pool = wantIntern ? allInternships : allJobs;
    const trackedIds = new Set(apps.map((a) => a.jobId));
    const ranked = pool
      .filter((x) => !trackedIds.has(x._id))
      .map((x) => ({ item: x, pct: matchPct(me.skills, x.skills) }))
      .sort((a, b) => b.pct - a.pct);
    const best = ranked[0];
    if (best) {
      const kind = wantIntern ? 'internship' : 'job';
      await runTool(traces, 'save_to_tracker', async () => {
        let list = await M.UserList.findOne({ owner: me._id, name: 'Saved' });
        if (!list) {
          list = new M.UserList({ _id: newId('list'), owner: me._id, name: 'Saved', kind: 'listings', items: [], private: true });
        }
        if (!list.items.some((i) => i.refId === best.item._id)) list.items.push({ refType: kind, refId: best.item._id });
        await list.save();
        await M.Application.create({
          _id: newId('app'), userId: me._id, jobId: best.item._id, jobType: kind, status: 'Saved', notes: 'Saved by CareerPilot Agent', applied: false,
        });
        mutated = true;
        return { summary: `Saved ${best.item.title} at ${best.item.company} (${best.pct}% match)` };
      });
      observations.savedOpportunity = { title: best.item.title, company: best.item.company, match: best.pct };
      sections.push(`Saved your #1 untracked ${kind} to MongoDB Tracker & Saved list: **${best.item.title} at ${best.item.company}** (${best.pct}% skill match).`);
      actions.push({ label: `${best.item.title} Â· ${best.item.company}`, to: `/${kind}s/${best.item._id}`, kind, meta: `${best.pct}% match` });
      actions.push({ label: 'Open Application Tracker', to: '/tracker', kind: 'route', meta: 'Saved' });
    } else {
      sections.push('You already have all top matching openings on your Application Tracker!');
    }
  }

  // ---------- READ TOOL: Company Interview Prep & Playbook ----------
  if (mentionedCompany || /interview|playbook|round|oa|crack|prepare/i.test(q)) {
    const companyPlaybooks = mentionedCompany
      ? playbooks.filter((p) => p.company.toLowerCase() === mentionedCompany.name.toLowerCase())
      : playbooks.slice(0, 3);
    const companyRoles = mentionedCompany
      ? [
          ...allJobs.filter((j) => j.company.toLowerCase() === mentionedCompany.name.toLowerCase()).map((j) => ({ ...j, kind: 'job' })),
          ...allInternships.filter((i) => i.company.toLowerCase() === mentionedCompany.name.toLowerCase()).map((i) => ({ ...i, kind: 'internship' })),
        ]
      : [];

    await runTool(traces, 'fetch_company_playbook', async () => ({
      summary: mentionedCompany
        ? `Loaded ${mentionedCompany.name} hub (${companyRoles.length} openings, ${companyPlaybooks.length} playbooks)`
        : `Loaded ${companyPlaybooks.length} playbooks & ${mockSessions.length} open mock slots`,
    }));

    if (mentionedCompany) {
      observations.company = {
        name: mentionedCompany.name,
        avgCTC: mentionedCompany.avgCTC,
        avgStipend: mentionedCompany.avgStipend,
        techStack: mentionedCompany.techStack,
        openingsCount: companyRoles.length,
        playbooks: companyPlaybooks.map((p) => ({ role: p.role, rounds: p.rounds, questions: p.questionsAsked, tips: p.tips })),
      };
      const pb = companyPlaybooks[0];
      const stackMatch = matchPct(me.skills, mentionedCompany.techStack);
      let block = `### ${mentionedCompany.name} Prep Briefing (${stackMatch}% stack fit)\n`;
      block += `- **Compensation**: Fresher CTC ${mentionedCompany.avgCTC || 'Competitive'} Â· Intern Stipend ${mentionedCompany.avgStipend || 'Paid'}\n`;
      block += `- **Core Stack**: ${mentionedCompany.techStack.join(', ')}\n`;
      if (pb) {
        block += `- **Real Interview Rounds**: ${pb.rounds.join(' â†’ ')}\n`;
        if (pb.questionsAsked?.length) {
          block += `- **Actual Questions Asked**:\n${pb.questionsAsked.slice(0, 3).map((qn) => `  â€¢ ${qn}`).join('\n')}\n`;
        }
        block += `- **Insider Tip**: ${pb.tips}`;
      } else {
        block += `- **Prep Tip**: Focus on ${mentionedCompany.techStack.slice(0, 3).join(', ')} and practice 2 timed problems in the Peer Prep Arena sandbox.`;
      }
      sections.push(block);
      actions.push({ label: `${mentionedCompany.name} Company Hub`, to: `/companies/${mentionedCompany._id}`, kind: 'company', meta: `${companyRoles.length} roles` });
      if (pb) actions.push({ label: `${mentionedCompany.name} Full Playbook`, to: `/playbooks?company=${encodeURIComponent(mentionedCompany.name)}`, kind: 'playbook', meta: pb.difficulty });
      companyRoles.slice(0, 2).forEach((r) => {
        actions.push({ label: `${r.title} (${r.company})`, to: `/${r.kind}s/${r._id}`, kind: r.kind, meta: r.live ? 'LIVE ATS' : r.location });
      });
    } else {
      const slot = mockSessions.find((m) => m.host !== me._id);
      sections.push(
        `### Interview Readiness Plan\n` +
        `- Review real candidate rounds in **Placement Playbooks** (${playbooks.length} company guides available, including Stripe, Google, Flipkart, Razorpay, MongoDB).\n` +
        (slot ? `- Book an open 1-on-1 mock slot: **${slot.topic}** (${slot.scheduledAt}) in Peer Prep Arena.\n` : '') +
        `- Practice timed JS/DSA challenges inside the **Monaco VS Code Live Coding Sandbox**.`,
      );
      actions.push({ label: 'Open Peer Prep Arena', to: '/arena', kind: 'route', meta: `${mockSessions.length} open slots` });
      actions.push({ label: 'Browse Placement Playbooks', to: '/playbooks', kind: 'route', meta: `${playbooks.length} guides` });
    }
  }

  // ---------- READ TOOL: Skill Gap & 7-Day Study Plan ----------
  if (/skill|gap|roadmap|learn|study|plan|course|quiz|prepare|ready|readiness/i.test(q) || (!sections.length && !/job|intern|resume|cv|mentor|team/i.test(q))) {
    const haveSet = new Set((me.skills || []).map(norm));
    const reqSkills = activeRole?.skills || [];
    const matched = reqSkills.filter((s) => haveSet.has(norm(s)));
    const missing = reqSkills.filter((s) => !haveSet.has(norm(s)));
    const pct = matchPct(me.skills, reqSkills);
    const recCourses = missing.flatMap((sk) => courses.filter((c) => c.skills.some((cs) => norm(cs) === norm(sk)))).slice(0, 4);

    await runTool(traces, 'inspect_skill_gap', async () => ({
      summary: `${activeRole?._id}: ${pct}% ready (${matched.length}/${reqSkills.length} skills, ${recCourses.length} courses)`,
    }));

    observations.skillGap = { role: activeRole?._id, matchPercent: pct, matched, missing, courses: recCourses.map((c) => c.title) };

    if (/plan|7[\s-]?day|week|roadmap|study/i.test(q)) {
      const m0 = missing[0] || reqSkills[0] || 'Node.js';
      const m1 = missing[1] || reqSkills[1] || 'MongoDB';
      sections.push(
        `### 7-Day Action Plan for ${activeRole?._id} (${pct}% ready)\n` +
        `- **Day 1â€“2**: Master **${m0}**${recCourses[0] ? ` via *${recCourses[0].title}* (${recCourses[0].hours}h)` : ''} and check off Roadmap steps.\n` +
        `- **Day 3â€“4**: Build a mini-feature using **${m1}** and ship it on **Ship Launchpad** (+12 XP).\n` +
        `- **Day 5**: Pass a **Practice Quiz** (80%+) to earn a verified skill badge.\n` +
        `- **Day 6**: Solve 2 timed coding prompts in the **Monaco Live Coding Sandbox** & book a peer mock.\n` +
        `- **Day 7**: Apply to 3 high-match openings and request an alumni referral.`,
      );
      actions.push({ label: `${activeRole?._id} Roadmap`, to: '/roadmap', kind: 'route', meta: `${pct}% ready` });
      actions.push({ label: '3D Skill Gap Topology', to: '/skill-gap', kind: 'route', meta: `${missing.length} gaps` });
    } else if (/skill|gap|learn|course|quiz/i.test(q) || sections.length === 0) {
      sections.push(
        `### Skill Readiness for ${activeRole?._id}: **${pct}%**\n` +
        `- **Mastered (${matched.length})**: ${matched.length ? matched.join(', ') : 'None yet'}\n` +
        `- **Priority Gaps (${missing.length})**: ${missing.length ? missing.join(', ') : 'All core skills covered! Take a Practice Quiz to earn badges.'}` +
        (recCourses.length ? `\n- **Recommended Courses**: ${recCourses.map((c) => `${c.title} (${c.provider})`).join(' Â· ')}` : ''),
      );
      actions.push({ label: 'Inspect 3D Skill Galaxy', to: '/skill-gap', kind: 'route', meta: `${pct}% match` });
      actions.push({ label: 'Practice Quizzes', to: '/quizzes', kind: 'route', meta: 'Earn badges' });
    }
  }

  // ---------- READ TOOL: Job & Internship Matching ----------
  if (/job|intern|role|opening|hiring|apply|recommend|opportunit/i.test(q)) {
    const wantIntern = /intern/i.test(q) && !/full[\s-]?time|job/i.test(q);
    const rankedJobs = allJobs
      .map((j) => ({ item: j, kind: 'job', pct: matchPct(me.skills, j.skills) }))
      .sort((a, b) => b.pct - a.pct || Number(Boolean(b.item.live)) - Number(Boolean(a.item.live)));
    const rankedInterns = allInternships
      .map((i) => ({ item: i, kind: 'internship', pct: matchPct(me.skills, i.skills) }))
      .sort((a, b) => b.pct - a.pct || Number(Boolean(b.item.live)) - Number(Boolean(a.item.live)));

    const picks = wantIntern
      ? rankedInterns.slice(0, 4)
      : [...rankedJobs.slice(0, 2), ...rankedInterns.slice(0, 2)];

    await runTool(traces, 'match_live_jobs', async () => ({
      summary: `Ranked ${allJobs.length} jobs & ${allInternships.length} internships against ${me.skills.length} skills`,
    }));

    observations.topOpportunities = picks.map((p) => ({
      title: p.item.title, company: p.item.company, kind: p.kind, match: p.pct, location: p.item.location, live: Boolean(p.item.live),
    }));

    sections.push(
      `### Top Matched Openings for Your Skills\n` +
      picks.map((p, i) => `${i + 1}. **${p.item.title}** at **${p.item.company}** (${p.pct}% match Â· ${p.item.location}${p.item.live ? ' Â· LIVE ATS' : ''})`).join('\n') +
      `\n\nTip: Ask me *"Save the top matching internship to my tracker"* and I'll add it directly to MongoDB for you.`,
    );
    picks.forEach((p) => {
      actions.push({
        label: `${p.item.title} Â· ${p.item.company}`,
        to: `/${p.kind}s/${p.item._id}`,
        kind: p.kind,
        meta: `${p.pct}% match`,
      });
    });
  }

  // ---------- READ TOOL: Resume & Profile Audit ----------
  if (/resume|cv|profile|bullet|strength|roast|portfolio/i.test(q)) {
    const checks = [
      { label: 'Profile photo', w: 10, ok: Boolean(me.avatarUrl) },
      { label: 'Headline', w: 10, ok: Boolean(me.headline?.trim()) },
      { label: 'About section', w: 10, ok: Boolean(me.about?.trim()) },
      { label: 'At least 5 skills', w: 20, ok: (me.skills?.length ?? 0) >= 5 },
      { label: 'At least 2 projects', w: 20, ok: projects.length >= 2 },
      { label: 'Experience entry', w: 10, ok: (me.experience?.length ?? 0) > 0 },
      { label: 'Achievement', w: 10, ok: (me.achievements?.length ?? 0) > 0 },
      { label: 'GitHub link', w: 10, ok: Boolean(me.github?.trim()) },
    ];
    const score = checks.filter((c) => c.ok).reduce((s, c) => s + c.w, 0);
    const missingChecks = checks.filter((c) => !c.ok).map((c) => `${c.label} (+${c.w}%)`);

    await runTool(traces, 'review_resume_and_profile', async () => ({
      summary: `Audited profile (${score}% strength, ${projects.length} projects, ${me.skills.length} skills)`,
    }));

    observations.profileAudit = { score, missingChecks, projectCount: projects.length, resumeUploaded: Boolean(me.resumeName) };
    const sampleProj = projects[0];
    sections.push(
      `### Profile & Resume Audit â€” **${score}% Strength**\n` +
      `- **Quick Wins**: ${missingChecks.length ? missingChecks.join(' Â· ') : 'All 8 profile strength milestones achieved!'}\n` +
      `- **PDF Resume**: ${me.resumeName ? `Uploaded (${me.resumeName})` : 'Not uploaded yet â€” upload on your Profile tab.'}\n` +
      `- **Stronger Bullet Template**${sampleProj ? ` (for *${sampleProj.title}*)` : ''}:\n` +
      `  â€¢ *"Engineered ${sampleProj?.title || 'a full-stack MERN platform'} using ${(sampleProj?.stack || me.skills.slice(0, 3)).join(', ')}, implementing JWT auth, Zod validation, and real-time updates with 100% automated API test coverage."*`,
    );
    actions.push({ label: 'Open Resume Builder', to: '/resume', kind: 'route', meta: `${score}% strength` });
    actions.push({ label: 'Submit for Peer Resume Roast', to: '/arena', kind: 'route', meta: 'Peer feedback' });
  }

  // ---------- READ TOOL: Mentors & Alumni ----------
  if (/mentor|alumni|referral|network|connect|help me find/i.test(q)) {
    const mentors = users.filter((u) => u.isMentor && u._id !== me._id).slice(0, 3);
    await runTool(traces, 'find_mentors_and_mocks', async () => ({
      summary: `Found ${mentors.length} mentors & ${mockSessions.length} open mock slots`,
    }));
    observations.mentors = mentors.map((m) => ({ name: m.name, college: m.college, areas: m.mentorAreas }));
    sections.push(
      `### Recommended Mentors & Seniors\n` +
      mentors.map((m) => `- **${m.name}** (${m.college}) â€” ${m.mentorAreas.join(', ')}`).join('\n'),
    );
    mentors.forEach((m) => actions.push({ label: `${m.name} (${m.college})`, to: `/profile/${m._id}`, kind: 'person', meta: 'Mentor' }));
  }

  let replyText = sections.join('\n\n') || `I'm **CareerPilot**, your MERN Career Agent! Ask me to match jobs, build a 7-day study plan, prep for a company like Stripe or Razorpay, audit your resume, or log a Daily Career Sprint directly to MongoDB.`;
  let engine = 'careerpilot-mern';

  // ---------- Optional Gemini 4 Hydrogen LLM Synthesis (@google/genai) ----------
  if (hasRealGeminiKey()) {
    const primary = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
    const candidates = [...new Set([primary, 'gemini-3.5-flash-lite', 'gemini-4-neon'])];
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() });
    const recent = await M.AgentMessage.find({ userId: me._id }).sort({ createdAt: -1 }).limit(6).lean();
    const historyBlock = recent.reverse().map((m) => `${m.role === 'user' ? 'Student' : 'CareerPilot'}: ${m.text}`).join('\n');
    const promptInput =
      `Student: ${me.name} (${me.college}), Target Role: ${activeRole?._id}, Skills: [${(me.skills || []).join(', ')}]\n` +
      `Live MongoDB Tool Results:\n${JSON.stringify(observations, null, 2)}\n\n` +
      (historyBlock ? `Recent Chat:\n${historyBlock}\n\n` : '') +
      `Student Question: ${q}`;

    for (const model of candidates) {
      const llmStart = Date.now();
      try {
        const interaction = await ai.interactions.create(
          {
            model,
            store: false,
            system_instruction:
              'You are CareerPilot, an expert technical career mentor embedded inside the CareerUp MERN student platform. ' +
              'For CareerUp-specific data (student skills, matched jobs, companies, salaries, interview playbooks, logged sprints, saved apps), rely strictly on the provided live MongoDB tool observations and never invent jobs or salaries. ' +
              'For general technical, coding, DSA, resume, or interview strategy questions, give concise, practical, encouraging advice tailored to the student profile. Use clean ### headings and - bullet points.',
            input: promptInput,
          },
          {
            timeout_ms: 12000,
            retries: { strategy: 'none' },
          },
        );
        if (interaction?.output_text) {
          replyText = interaction.output_text.trim();
          engine = model;
          traces.push({ name: `llm:${model}`, summary: 'Synthesized personalized answer via @google/genai', ms: Math.max(1, Date.now() - llmStart) });
          break;
        }
      } catch (err) {
        // Gracefully fail over to the next Gemini model, or keep the grounded MERN tool-agent answer if offline.
        console.warn(`[CareerPilot] ${model} fallback:`, err?.message || 'request failed');
      }
    }
  }

  // Deduplicate clickable action cards (max 6)
  const uniqueActions = [];
  const seenTo = new Set();
  for (const a of actions) {
    if (seenTo.has(a.to)) continue;
    seenTo.add(a.to);
    uniqueActions.push(a);
    if (uniqueActions.length >= 6) break;
  }

  return { text: replyText, engine, toolsUsed: traces, actions: uniqueActions, mutated };
}
