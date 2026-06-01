import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usersApi, studentProfilesApi, subscriptionsApi } from '../../api';

export default function StudentProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ email: '', firstName: '', lastName: '', studentNumber: '', fieldOfStudy: '', level: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [totalTrips, setTotalTrips] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        if (user?.id) {
          setForm(f => ({ ...f, email: user.email || '', firstName: user.firstName || '', lastName: user.lastName || '' }));
          try {
            const p = await studentProfilesApi.getById(user.id);
            setProfile(p);
            setForm(f => ({ ...f, studentNumber: p.studentNumber || '', fieldOfStudy: p.fieldOfStudy || '', level: p.level || '' }));
          } catch { /* no profile yet */ }
          
          try {
            const subs = await subscriptionsApi.getByStudent(user.id);
            setTotalTrips(Array.isArray(subs) ? subs.length : 0);
          } catch { /* no subs */ }
        }
      } catch {} finally { setLoading(false); }
    };
    load();
  }, [user]);

  const handleSave = async () => {
    setSaving(true); setMsg({ text: '', type: '' });
    try {
      // Update user
      await usersApi.update(user.id, { email: form.email, firstName: form.firstName, lastName: form.lastName, role: 'STUDENT' });
      // Update student profile if exists, otherwise create
      if (profile) {
        await studentProfilesApi.update(user.id, { studentNumber: form.studentNumber, fieldOfStudy: form.fieldOfStudy, level: form.level });
      } else {
        await studentProfilesApi.create({ userId: user.id, studentNumber: form.studentNumber, fieldOfStudy: form.fieldOfStudy, level: form.level });
        setProfile({ userId: user.id });
      }
      setMsg({ text: 'Profil mis à jour avec succès !', type: 'success' });
    } catch (e) { 
      setMsg({ text: 'Erreur: ' + (e.message || 'Échec'), type: 'error' });
    }
    finally { setSaving(false); }
  };

  if (loading) return <div className="stu-page-anim" style={{ display:'flex', justifyContent:'center', padding:60 }}><div className="loading-spinner" /></div>;

  const initials = (form.firstName?.[0] || '') + (form.lastName?.[0] || '');

  return (
    <div className="stu-page-anim">
      <div className="stu-page-grid">
        <div className="stu-card stu-panel" style={{ gridColumn: '1 / -1', maxWidth: 800, margin: '0 auto', width: '100%' }}>
          <div className="stu-card-inner">
            <div className="stu-profile-head">
              <div className="stu-avatar large">{initials}</div>
              <div>
                <h2 style={{ fontSize:22, fontWeight:900, color:'var(--text)' }}>{form.firstName} {form.lastName}</h2>
                <p className="stu-route-sub">Étudiant · {form.fieldOfStudy || 'Campus'} · {form.studentNumber || 'ID N/A'}</p>
                <p className="stu-route-sub" style={{ marginTop: 4 }}>Tu as effectué {totalTrips} abonnement(s) ce semestre.</p>
              </div>
            </div>
            {msg.text && (
              <div style={{ marginBottom:16, padding:'10px 14px', borderRadius:8, background: msg.type === 'error' ? 'var(--danger-bg)' : 'var(--success-bg)', color: msg.type === 'error' ? 'var(--danger)' : 'var(--success)', fontSize:12 }}>
                {msg.text}
              </div>
            )}
            <div className="stu-form-grid">
              <div className="stu-field">
                <label>Prénom</label>
                <input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
              </div>
              <div className="stu-field">
                <label>Nom</label>
                <input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} />
              </div>
              <div className="stu-field">
                <label>Email</label>
                <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="stu-field">
                <label>N° Étudiant</label>
                <input value={form.studentNumber} onChange={e => setForm({ ...form, studentNumber: e.target.value })} />
              </div>
              <div className="stu-field">
                <label>Filière</label>
                <input value={form.fieldOfStudy} onChange={e => setForm({ ...form, fieldOfStudy: e.target.value })} />
              </div>
              <div className="stu-field">
                <label>Niveau</label>
                <input value={form.level} onChange={e => setForm({ ...form, level: e.target.value })} placeholder="L1, L2, M1..." />
              </div>
            </div>
            <button className="stu-btn stu-btn-primary stu-btn-full" style={{ marginTop:18 }} onClick={handleSave} disabled={saving}>
              {saving ? 'Enregistrement...' : 'Sauvegarder les modifications'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
