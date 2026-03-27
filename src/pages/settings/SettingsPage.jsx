import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import client from '../../api/client';
import { parseError } from '../../utils/errorParser';
import Button from '../../components/common/Button';
import { Loader, ErrorAlert } from '../../components/common/Loader';

function ToggleRow({ id, label, description, register: reg }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-lightGray last:border-0">
      <div className="min-w-0">
        <label htmlFor={id} className="text-fluid-sm font-medium text-graphite cursor-pointer">
          {label}
        </label>
        {description && (
          <p className="text-fluid-xs text-gray-400 mt-0.5">{description}</p>
        )}
      </div>
      <input
        type="checkbox"
        id={id}
        {...reg(id)}
        className="accent-primary w-4 h-4 mt-0.5 cursor-pointer shrink-0"
      />
    </div>
  );
}

function SettingsPage() {
  const { register, handleSubmit, reset } = useForm();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    client.get('/api/settings/')
      .then((r) => reset(r.data.data))
      .catch((e) => setError(parseError(e)))
      .finally(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (data) => {
    setSaving(true); setError(''); setSuccess(false);
    try {
      await client.patch('/api/settings/', data);
      setSuccess(true);
    } catch (e) {
      setError(parseError(e));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="page-wrapper space-y-4 sm:space-y-5">
      <h2 className="section-title">SETTINGS</h2>
      <div className="card space-y-5">
        <ErrorAlert message={error} />
        {success && (
          <div className="bg-palePurple text-primary text-fluid-sm rounded-lg px-4 py-3">
            Settings saved successfully.
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

          {/* Notifications section */}
          <div>
            <h3 className="font-heading text-fluid-2xl text-graphite mb-2">NOTIFICATIONS</h3>
            <ToggleRow
              id="email_notifications"
              label="Email Notifications"
              description="Receive updates via email"
              register={register}
            />
            <ToggleRow
              id="moderation_alerts"
              label="Moderation Alerts"
              description="Get notified when your content is reviewed"
              register={register}
            />
          </div>

          {/* Content filter section */}
          <div>
            <h3 className="font-heading text-fluid-2xl text-graphite mb-2">CONTENT FILTER</h3>
            <div className="flex flex-col gap-1">
              <label className="text-fluid-sm font-medium text-graphite">Filter Level</label>
              <select className="input-field" {...register('content_filter_level')}>
                <option value="strict">Strict — Maximum filtering</option>
                <option value="default">Default — Balanced</option>
                <option value="lenient">Lenient — Minimal filtering</option>
              </select>
            </div>
          </div>

          <Button type="submit" loading={saving} fullWidth>Save Settings</Button>
        </form>
      </div>
    </div>
  );
}

export default SettingsPage;
