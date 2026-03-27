import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { reportsApi } from '../../api/reportsApi';
import { parseError } from '../../utils/errorParser';
import Input    from '../../components/common/Input';
import TextArea from '../../components/common/TextArea';
import Button   from '../../components/common/Button';
import { ErrorAlert } from '../../components/common/Loader';

function ReportsPage() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true); setError(''); setSuccess(false);
    try {
      await reportsApi.submitReport(data);
      setSuccess(true);
      reset();
    } catch (e) {
      setError(parseError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper space-y-4 sm:space-y-5">
      <h2 className="section-title">REPORT CONTENT</h2>
      <div className="card space-y-4 sm:space-y-5">
        <ErrorAlert message={error} />
        {success && (
          <div className="bg-palePurple text-primary text-fluid-sm rounded-lg px-4 py-3">
            Report submitted successfully. Our team will review it.
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="flex flex-col gap-1">
            <label className="text-fluid-sm font-medium text-graphite">Content Type</label>
            <select
              className="input-field"
              {...register('content_type', { required: 'Content type is required' })}
            >
              <option value="">Select type...</option>
              <option value="post">Post</option>
              <option value="comment">Comment</option>
              <option value="profile">Profile</option>
            </select>
            {errors.content_type && (
              <p className="text-fluid-xs text-red-500">{errors.content_type.message}</p>
            )}
          </div>
          <Input
            label="Content ID"
            type="number"
            inputMode="numeric"
            placeholder="Enter the ID of the content"
            error={errors.object_id?.message}
            {...register('object_id', { required: 'Content ID is required' })}
          />
          <TextArea
            label="Reason"
            placeholder="Describe why you are reporting this content..."
            rows={4}
            error={errors.reason?.message}
            {...register('reason', { required: 'Reason is required' })}
          />
          <Button type="submit" loading={loading} fullWidth>Submit Report</Button>
        </form>
      </div>
    </div>
  );
}

export default ReportsPage;
