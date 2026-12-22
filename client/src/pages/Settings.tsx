// Settings & Privacy: privacy modes, Open to Internships, saved searches (FR28-FR30, NFR8).
import { Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/common';
import { useToast } from '@/components/ui/toaster';
import { ROLES } from '@/data/catalog';
import { useStore } from '@/store';
import type { AccentTheme, Privacy } from '@/data/types';

export default function Settings() {
  const { me, state, accent, setAccentTheme, updateProfile, removeSavedSearch, deleteAccount } = useStore();
  const navigate = useNavigate();
  const toast = useToast();
  if (!me) return null;
  const searches = state.savedSearches.filter((s) => s.userId === me.id);
  return (
    <>
      <PageHeader title="Settings & Privacy" subtitle="Control who sees your profile and how you appear" />
      <Card>
        <CardHeader><CardTitle>Appearance & Target Role</CardTitle><CardDescription>Personalize your CareerUp workspace and default Command Center track.</CardDescription></CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>Brand Accent</Label>
            <div className="flex flex-wrap gap-2">
              {([
                ['emerald', 'Emerald Launch', 'bg-emerald-500'],
                ['violet', 'Violet Studio', 'bg-violet-500'],
                ['coral', 'Coral Spark', 'bg-orange-500'],
              ] as [AccentTheme, string, string][]).map(([key, label, dot]) => (
                <Button
                  key={key}
                  type="button"
                  size="sm"
                  variant={accent === key ? 'default' : 'outline'}
                  onClick={() => { setAccentTheme(key); toast(`Theme set to ${label}`); }}
                >
                  <span className={`size-2.5 rounded-full ${dot}`} /> {label}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="default-role">Default Target Role</Label>
            <Select value={me.targetRole ?? ROLES[0]?.name ?? 'Full Stack Intern'} onValueChange={(v) => { updateProfile({ targetRole: v }); toast('Target role updated'); }}>
              <SelectTrigger id="default-role" aria-label="Default target role"><SelectValue /></SelectTrigger>
              <SelectContent>{ROLES.map((r) => <SelectItem key={r.name} value={r.name}>{r.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Profile privacy</CardTitle><CardDescription>Choose who can open your profile.</CardDescription></CardHeader>
        <CardContent className="max-w-sm">
          <Select value={me.privacy} onValueChange={(v) => { updateProfile({ privacy: v as Privacy }); toast('Privacy updated'); }}>
            <SelectTrigger aria-label="Profile visibility"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="me">Only me</SelectItem><SelectItem value="college">My college</SelectItem><SelectItem value="everyone">Everyone</SelectItem></SelectContent>
          </Select>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Status</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4"><div><Label htmlFor="oti">Open to Internships</Label><p className="text-sm text-muted-foreground">Shows a badge on your profile to mentors and communities.</p></div><Switch id="oti" checked={me.openToInternships} onCheckedChange={(v) => updateProfile({ openToInternships: v })} /></div>
          <div className="flex items-center justify-between gap-4"><div><Label htmlFor="alum">I am an alumnus or senior</Label><p className="text-sm text-muted-foreground">Lets you receive referral requests and post opportunities.</p></div><Switch id="alum" checked={me.isAlumnus} onCheckedChange={(v) => updateProfile({ isAlumnus: v })} /></div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Saved searches & alerts</CardTitle><CardDescription>You get an in-app notification when a new matching listing is posted.</CardDescription></CardHeader>
        <CardContent className="flex flex-col gap-2">
          {searches.length === 0 && <p className="text-sm text-muted-foreground">No saved searches. Use â€œSave this searchâ€ on Jobs or Internships.</p>}
          {searches.map((s) => (
            <div key={s.id} className="flex items-center gap-2 rounded-lg border p-3 text-sm">
              <Badge variant="secondary">{s.kind}</Badge>
              <span className="flex-1">{[s.q && `â€œ${s.q}â€`, s.category && s.category !== 'All' && s.category, s.location].filter(Boolean).join(' Â· ') || 'All listings'}</span>
              <Button size="icon" variant="ghost" aria-label="Delete saved search" onClick={() => removeSavedSearch(s.id)}><Trash2 /></Button>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Your data</CardTitle><CardDescription>Edit your profile any time, or delete everything tied to your account.</CardDescription></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="destructive" onClick={() => { if (window.confirm('Delete your account and all of your data? This cannot be undone.')) { deleteAccount(); navigate('/login'); } }}><Trash2 /> Delete my account</Button>
        </CardContent>
      </Card>
    </>
  );
}
