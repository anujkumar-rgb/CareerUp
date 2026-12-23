// Social features: connections, endorsements, projects, lists, messages, notifications, communities, groups.
import { Router } from 'express';
import * as M from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';
import { ah, bad, forbidden, newId, normalizeExternalUrl, notFound, notify, oneOf, str, strArr } from '../lib/util.js';
import { messageSchema, validate } from '../lib/schemas.js';
import { emitSync } from '../lib/realtime.js';

const router = Router();
router.use(requireAuth);

const MAX_GROUP_SIZE = 50;
const between = (a, b) => ({ $or: [{ from: a, to: b }, { from: b, to: a }] });
const isConnected = async (a, b) => Boolean(await M.Connection.exists({ ...between(a, b), status: 'accepted' }));

// ---------- connections (FR6-FR8) ----------
router.post('/connections', ah(async (req, res) => {
  const me = req.me;
  const to = str(req.body.to, 60);
  if (!to || to === me._id) throw bad('Cannot connect to yourself.');
  if (!(await M.User.exists({ _id: to }))) throw notFound('User not found.');
  const existing = await M.Connection.findOne(between(me._id, to));
  if (existing && existing.status !== 'rejected') throw bad('Already connected or pending.');
  if (existing) await M.Connection.deleteOne({ _id: existing._id });
  await M.Connection.create({ _id: newId('c', req.body.id), from: me._id, to, status: 'pending' });
  await notify(to, 'requests', `You have a new connection request from ${me.name}`);
  res.status(201).json({ ok: true });
}));

router.patch('/connections/:id', ah(async (req, res) => {
  const conn = await M.Connection.findById(req.params.id);
  if (!conn) throw notFound('Request not found.');
  if (conn.to !== req.me._id) throw forbidden('Only the recipient can respond.');
  if (conn.status !== 'pending') throw bad('This request was already answered.');
  const accept = Boolean(req.body.accept);
  conn.status = accept ? 'accepted' : 'rejected';
  await conn.save();
  if (accept) await notify(conn.from, 'updates', `${req.me.name} accepted your connection request`);
  res.json({ ok: true });
}));

// ---------- endorsements (FR9) ----------
router.post('/endorsements', ah(async (req, res) => {
  const me = req.me;
  const userId = str(req.body.userId, 60);
  const skill = str(req.body.skill, 100);
  if (userId === me._id) throw bad('You cannot endorse your own skill.');
  const target = await M.User.findById(userId).lean();
  if (!target) throw notFound('User not found.');
  if (!target.skills.includes(skill)) throw bad('That skill is not on their profile.');
  if (!(await isConnected(me._id, userId))) throw bad('Only accepted connections can endorse a skill.');
  if (await M.Endorsement.exists({ userId, skill, by: me._id })) throw bad('You have already endorsed this skill.');
  await M.Endorsement.create({ _id: newId('e', req.body.id), skill, userId, by: me._id, projectId: str(req.body.projectId, 60) || undefined });
  await notify(userId, 'updates', `${me.name} endorsed your skill: ${skill}`);
  res.status(201).json({ ok: true });
}));

// ---------- projects (FR4) ----------
router.post('/projects', ah(async (req, res) => {
  const me = req.me;
  const data = {
    title: str(req.body.title, 150),
    github: normalizeExternalUrl(req.body.github, { github: true, max: 300 }),
    stack: strArr(req.body.stack, 20),
    demo: normalizeExternalUrl(req.body.demo, { max: 300 }),
    summary: str(req.body.summary, 1500),
  };
  if (!data.title) throw bad('Project title is required.');
  const id = str(req.body.id, 60);
  const existing = id ? await M.Project.findById(id) : null;
  if (existing) {
    if (existing.userId !== me._id) throw forbidden();
    existing.set(data);
    await existing.save();
  } else {
    await M.Project.create({ _id: newId('proj', id), userId: me._id, ...data });
  }
  // Tech stack entries become profile skills.
  const have = new Set(me.skills.map((s) => s.toLowerCase()));
  const extra = data.stack.filter((s) => !have.has(s.toLowerCase()));
  if (extra.length) await M.User.updateOne({ _id: me._id }, { $push: { skills: { $each: extra } } });
  res.status(201).json({ ok: true });
}));

router.delete('/projects/:id', ah(async (req, res) => {
  const r = await M.Project.deleteOne({ _id: req.params.id, userId: req.me._id });
  if (!r.deletedCount) throw notFound('Project not found.');
  res.json({ ok: true });
}));

// ---------- private lists (FR19-FR20) ----------
router.post('/lists', ah(async (req, res) => {
  const name = str(req.body.name, 100);
  if (!name) throw bad('List name is required.');
  const kind = oneOf(req.body.kind, ['people', 'listings'], null);
  if (!kind) throw bad('Invalid list type.');
  await M.UserList.create({ _id: newId('list', req.body.id), owner: req.me._id, name, kind, items: [], private: true });
  res.status(201).json({ ok: true });
}));

const ownList = async (req) => {
  const list = await M.UserList.findById(req.params.id);
  if (!list || list.owner !== req.me._id) throw notFound('List not found.');
  return list;
};

router.delete('/lists/:id', ah(async (req, res) => {
  const list = await ownList(req);
  await list.deleteOne();
  res.json({ ok: true });
}));

router.post('/lists/:id/items', ah(async (req, res) => {
  const list = await ownList(req);
  const refType = oneOf(req.body.refType, ['person', 'job', 'internship', 'hackathon', 'course'], null);
  const refId = str(req.body.refId, 60);
  if (!refType || !refId) throw bad('Invalid item.');
  if (list.kind === 'people' && refType !== 'person') throw bad('This list holds people only.');
  if (list.kind === 'listings' && refType === 'person') throw bad('This list holds listings only.');
  if (list.items.some((i) => i.refId === refId && i.refType === refType)) throw bad('Already in this list.');
  list.items.push({ refType, refId });
  await list.save();
  res.status(201).json({ ok: true });
}));

router.delete('/lists/:id/items', ah(async (req, res) => {
  const list = await ownList(req);
  list.items = list.items.filter((i) => !(i.refId === req.query.refId && i.refType === req.query.refType));
  await list.save();
  res.json({ ok: true });
}));

// ---------- messages & notifications (FR10, FR22) ----------
router.post('/messages', validate(messageSchema), ah(async (req, res) => {
  const me = req.me;
  const { to, text, id } = req.body;
  if (to === me._id || !(await M.User.exists({ _id: to }))) throw bad('Choose someone else to message.');
  await M.Message.create({ _id: newId('m', id), from: me._id, to, text });
  await notify(to, 'messages', `${me.name} sent you a message`);
  emitSync([me._id, to]);
  res.status(201).json({ ok: true });
}));

router.post('/notifications/read-all', ah(async (req, res) => {
  await M.Notification.updateMany({ userId: req.me._id }, { read: true });
  res.json({ ok: true });
}));

router.patch('/notifications/:id/read', ah(async (req, res) => {
  await M.Notification.updateOne({ _id: req.params.id, userId: req.me._id }, { read: true });
  res.json({ ok: true });
}));

// ---------- communities & groups (FR12-FR13) ----------
router.post('/communities', ah(async (req, res) => {
  const name = str(req.body.name, 100);
  if (!name) throw bad('Community name is required.');
  await M.Community.create({
    _id: newId('com', req.body.id),
    name,
    topic: str(req.body.topic, 60) || 'Tech',
    admin: req.me._id,
    members: [req.me._id],
    baseMembers: 0,
    description: str(req.body.description, 500),
    posts: [],
    tag: req.body.tag === 'study' ? 'study' : undefined,
  });
  res.status(201).json({ ok: true });
}));

router.post('/communities/:id/join', ah(async (req, res) => {
  const r = await M.Community.updateOne({ _id: req.params.id }, { $addToSet: { members: req.me._id } });
  if (!r.matchedCount) throw notFound('Community not found.');
  res.json({ ok: true });
}));

router.post('/communities/:id/leave', ah(async (req, res) => {
  await M.Community.updateOne({ _id: req.params.id }, { $pull: { members: req.me._id } });
  res.json({ ok: true });
}));

router.post('/communities/:id/posts', ah(async (req, res) => {
  const text = str(req.body.text, 2000);
  if (!text) throw bad('Write something first.');
  const c = await M.Community.findById(req.params.id);
  if (!c) throw notFound('Community not found.');
  if (!c.members.includes(req.me._id)) throw forbidden('Join the community to post.');
  c.posts.push({ id: newId('p', req.body.id), author: req.me._id, text, createdAt: new Date() });
  await c.save();
  res.status(201).json({ ok: true });
}));

router.post('/groups', ah(async (req, res) => {
  const name = str(req.body.name, 100);
  if (!name) throw bad('Group name is required.');
  await M.Group.create({
    _id: newId('grp', req.body.id), name, description: str(req.body.description, 500), owner: req.me._id, members: [req.me._id], posts: [],
  });
  res.status(201).json({ ok: true });
}));

router.post('/groups/:id/members', ah(async (req, res) => {
  const me = req.me;
  const userId = str(req.body.userId, 60);
  const g = await M.Group.findById(req.params.id);
  if (!g || g.owner !== me._id) throw forbidden('Only the owner can add members.');
  if (!(await isConnected(me._id, userId))) throw bad('Only your accepted connections can be added.');
  if (g.members.includes(userId)) throw bad('Already a member.');
  if (g.members.length >= MAX_GROUP_SIZE) throw bad('Group is full.');
  g.members.push(userId);
  await g.save();
  await notify(userId, 'updates', `${me.name} added you to the group ${g.name}`);
  res.status(201).json({ ok: true });
}));

router.post('/groups/:id/posts', ah(async (req, res) => {
  const g = await M.Group.findById(req.params.id);
  if (!g || !g.members.includes(req.me._id)) throw forbidden('Only members can post.');
  const text = str(req.body.text, 2000);
  if (!text) throw bad('Write something first.');
  g.posts.push({ id: newId('p', req.body.id), author: req.me._id, text, createdAt: new Date() });
  await g.save();
  res.status(201).json({ ok: true });
}));

export default router;
