import {
  Briefcase, GraduationCap, Trophy, BookOpen, Users, CalendarDays, MessageSquare, Bell, Network,
  ListChecks, Target, Route, KanbanSquare, FileText, UserCheck, Handshake, Building2, Brain, Settings,
  Crown, Compass, CalendarClock, Mic, Send, LayoutDashboard, Rocket, Swords, BookMarked, Bot, Award, ShieldCheck, Layers, Wrench,
} from 'lucide-react';

export const LAUNCHPAD_NAV = [
  { to: '/', label: 'Command Center', icon: LayoutDashboard },
  { to: '/agent', label: 'CareerPilot AI', icon: Bot },
  { to: '/toolkit', label: 'Career Toolkit', icon: Wrench },
  { to: '/system-design', label: 'System Design', icon: Layers },
  { to: '/certificates', label: 'Certificates & QR', icon: Award },
  { to: '/security', label: 'Security Shield', icon: ShieldCheck },
  { to: '/launchpad', label: 'Ship Launchpad', icon: Rocket },
  { to: '/arena', label: 'Peer Prep Arena', icon: Swords },
  { to: '/playbooks', label: 'Placement Playbooks', icon: BookMarked },
];

export const PRIMARY_NAV = [
  { to: '/companies', label: 'Companies', icon: Building2 },
  { to: '/jobs', label: 'Jobs', icon: Briefcase },
  { to: '/internships', label: 'Internships', icon: GraduationCap },
  { to: '/hackathons', label: 'Hackathons', icon: Trophy },
  { to: '/learning', label: 'Learning', icon: BookOpen },
  { to: '/communities', label: 'Communities', icon: Users },
  { to: '/events', label: 'Events', icon: CalendarDays },
  { to: '/messages', label: 'Messages', icon: MessageSquare },
  { to: '/notifications', label: 'Notifications', icon: Bell },
];

export const GROWTH_NAV = [
  { to: '/network', label: 'My Network', icon: Network },
  { to: '/lists', label: 'My Lists', icon: ListChecks },
  { to: '/skill-gap', label: 'Skill Gap', icon: Target },
  { to: '/roadmap', label: 'Roadmap', icon: Route },
  { to: '/tracker', label: 'Application Tracker', icon: KanbanSquare },
  { to: '/resume', label: 'Resume & Strength', icon: FileText },
  { to: '/quizzes', label: 'Practice Quizzes', icon: Brain },
  { to: '/mentors', label: 'Mentors', icon: UserCheck },
  { to: '/team-finder', label: 'Team Finder', icon: Handshake },
  { to: '/campus', label: 'Campus Mode', icon: Building2 },
  { to: '/explorer', label: 'Career Explorer', icon: Compass },
  { to: '/interview', label: 'Interview Bank', icon: Mic },
  { to: '/calendar', label: 'Events Calendar', icon: CalendarClock },
  { to: '/referrals', label: 'Referrals & Posting', icon: Send },
  { to: '/settings', label: 'Settings & Privacy', icon: Settings },
  { to: '/premium', label: 'Go Premium', icon: Crown },
];
