import { useState } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import ConfirmModal from '../components/ui/ConfirmModal';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api/services';
import toast from 'react-hot-toast';
import { Lock, Bell, Shield, AlertTriangle } from 'lucide-react';

function PasswordStrength({ password }) {
  const checks = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/, /.{8,}/];
  const score = checks.filter(r => r.test(password)).length;
  const labels = ['', 'Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', 'bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];
  if (!password) return null;
  return (
    <div className="mt-2">
      <div className="flex gap-1">{[1, 2, 3, 4, 5].map(i => <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= score ? colors[score] : 'bg-surface-200'}`} />)}</div>
      <p className="mt-1 text-xs text-surface-500">Strength: {labels[score]}</p>
    </div>
  );
}

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-surface-50 last:border-0">
      <div><p className="text-sm font-medium text-surface-800">{label}</p>{description && <p className="text-xs text-surface-400">{description}</p>}</div>
      <button onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-brand-600' : 'bg-surface-200'}`}>
        <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </div>
  );
}

const TABS = [
  { key: 'account', label: 'Account', icon: Lock },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'privacy', label: 'Privacy', icon: Shield },
];

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('account');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [deactivatePassword, setDeactivatePassword] = useState('');
  const [deactivateLoading, setDeactivateLoading] = useState(false);

  const [notifPrefs, setNotifPrefs] = useState({
    email_notifications: true, bid_received: true, bid_status: true, task_changes: true, new_reviews: true,
  });

  const [privacyPrefs, setPrivacyPrefs] = useState({
    show_in_directory: true, show_hourly_rate: true, allow_contact: true,
  });

  const handleChangePassword = async () => {
    if (!pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirmPassword) return toast.error('All fields are required');
    if (pwForm.newPassword.length < 8) return toast.error('Password must be at least 8 characters');
    if (pwForm.newPassword !== pwForm.confirmPassword) return toast.error('Passwords do not match');

    setPwLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password'); }
    finally { setPwLoading(false); }
  };

  const handleDeactivate = async () => {
    setDeactivateLoading(true);
    try {
      await authAPI.deactivate({ password: deactivatePassword });
      toast.success('Account deactivated');
      await logout();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to deactivate'); }
    finally { setDeactivateLoading(false); }
  };

  return (
    <DashboardLayout title="Settings">
      <div className="mx-auto max-w-3xl animate-fade-in">
        {/* Tab Navigation */}
        <div className="mb-6 flex gap-1 rounded-xl bg-surface-100 p-1">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${activeTab === t.key ? 'bg-white text-brand-600 shadow-sm' : 'text-surface-500 hover:text-surface-700'}`}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* Account Tab */}
        {activeTab === 'account' && (
          <div className="space-y-6">
            <Card>
              <h3 className="mb-4 text-base font-semibold text-surface-800">Change Password</h3>
              <div className="space-y-4">
                <Input label="Current Password" type="password" value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
                <div>
                  <Input label="New Password" type="password" value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
                  <PasswordStrength password={pwForm.newPassword} />
                </div>
                <Input label="Confirm New Password" type="password" value={pwForm.confirmPassword}
                  onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                  error={pwForm.confirmPassword && pwForm.newPassword !== pwForm.confirmPassword ? 'Passwords do not match' : ''} />
                <Button onClick={handleChangePassword} loading={pwLoading}>
                  {pwLoading ? 'Changing Password...' : 'Change Password'}
                </Button>
              </div>
            </Card>

            <Card className="border-red-200">
              <div className="flex items-start gap-3 mb-4">
                <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-semibold text-red-700">Danger Zone</h3>
                  <p className="text-xs text-surface-500">This will hide your profile and pause all active projects.</p>
                </div>
              </div>
              <Button variant="danger" onClick={() => setDeactivateOpen(true)}>Deactivate Account</Button>
            </Card>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <Card>
            <h3 className="mb-4 text-base font-semibold text-surface-800">Notification Preferences</h3>
            <Toggle label="Email Notifications" description="Receive notifications via email" checked={notifPrefs.email_notifications} onChange={(v) => setNotifPrefs({ ...notifPrefs, email_notifications: v })} />
            <Toggle label="Bid Received Alerts" description="When a freelancer bids on your project" checked={notifPrefs.bid_received} onChange={(v) => setNotifPrefs({ ...notifPrefs, bid_received: v })} />
            <Toggle label="Bid Status Updates" description="When your bid is accepted or rejected" checked={notifPrefs.bid_status} onChange={(v) => setNotifPrefs({ ...notifPrefs, bid_status: v })} />
            <Toggle label="Task Status Changes" description="When tasks are updated or completed" checked={notifPrefs.task_changes} onChange={(v) => setNotifPrefs({ ...notifPrefs, task_changes: v })} />
            <Toggle label="New Reviews" description="When someone leaves you a review" checked={notifPrefs.new_reviews} onChange={(v) => setNotifPrefs({ ...notifPrefs, new_reviews: v })} />
            <div className="mt-4"><Button onClick={() => toast.success('Preferences saved')}>Save Preferences</Button></div>
          </Card>
        )}

        {/* Privacy Tab */}
        {activeTab === 'privacy' && (
          <Card>
            <h3 className="mb-4 text-base font-semibold text-surface-800">Privacy Settings</h3>
            {user?.role === 'freelancer' && (
              <Toggle label="Show in Freelancer Directory" description="Allow clients to find you when browsing freelancers" checked={privacyPrefs.show_in_directory} onChange={(v) => setPrivacyPrefs({ ...privacyPrefs, show_in_directory: v })} />
            )}
            <Toggle label="Show Hourly Rate Publicly" description="Display your rate on your public profile" checked={privacyPrefs.show_hourly_rate} onChange={(v) => setPrivacyPrefs({ ...privacyPrefs, show_hourly_rate: v })} />
            <Toggle label="Allow Direct Contact" description="Let clients message you directly" checked={privacyPrefs.allow_contact} onChange={(v) => setPrivacyPrefs({ ...privacyPrefs, allow_contact: v })} />
            <div className="mt-4"><Button onClick={() => toast.success('Privacy settings saved')}>Save Settings</Button></div>
          </Card>
        )}
      </div>

      {/* Deactivate Confirmation */}
      <ConfirmModal isOpen={deactivateOpen} onClose={() => { setDeactivateOpen(false); setDeactivatePassword(''); }}
        title="Deactivate Account" message=""
        onConfirm={handleDeactivate} loading={deactivateLoading} confirmText="Deactivate">
        <div className="space-y-4">
          <p className="text-sm text-surface-600">This will hide your profile and pause all active projects. You can reactivate by contacting support.</p>
          <Input label="Enter your password to confirm" type="password" value={deactivatePassword} onChange={(e) => setDeactivatePassword(e.target.value)} />
        </div>
      </ConfirmModal>
    </DashboardLayout>
  );
}
