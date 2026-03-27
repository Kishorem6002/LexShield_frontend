import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { profileApi } from '../../api/profileApi';
import { postsApi }   from '../../api/postsApi';
import useAuthStore   from '../../store/authStore';
import { Loader }     from '../../components/common/Loader';
import {
  HiPencil, HiX, HiCheckCircle,
  HiPhotograph, HiGlobe, HiLockClosed, HiCamera,
} from 'react-icons/hi';

function EditModal({ profile, onClose, onSaved }) {
  const { register, handleSubmit } = useForm({ defaultValues: profile });
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState(false);

  const onSubmit = async (data) => {
    setSaving(true); setError('');
    try {
      const form = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') form.append(k, v);
      });
      const res = await profileApi.updateMyProfile(form);
      setSuccess(true);
      onSaved(res.data.data);
      setTimeout(onClose, 1000);
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-0 sm:px-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden animate-[slideUp_0.25s_ease-out]">
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-lightGray" />
        </div>
        <div className="flex items-center justify-between px-5 py-4 border-b border-lightGray">
          <h3 className="font-heading text-xl text-graphite">EDIT PROFILE</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-graphite p-1">
            <HiX className="w-5 h-5" />
          </button>
        </div>
        {success ? (
          <div className="flex flex-col items-center py-10 gap-3">
            <HiCheckCircle className="w-12 h-12 text-primary" />
            <p className="font-heading text-2xl text-graphite">PROFILE UPDATED</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="px-5 py-4 space-y-4">
            {error && <p className="text-xs text-red-500">{error}</p>}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Bio</label>
              <textarea rows={3} placeholder="Tell people about yourself..."
                className="input-field resize-none text-sm" {...register('bio')} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Website</label>
              <input type="url" placeholder="https://yoursite.com"
                className="input-field text-sm" {...register('website')} />
            </div>
            <div className="flex items-center justify-between py-2 border-t border-lightGray">
              <div>
                <p className="text-sm font-medium text-graphite">Private Account</p>
                <p className="text-xs text-gray-400">Only approved followers see your posts</p>
              </div>
              <input type="checkbox" {...register('is_private')} className="accent-primary w-5 h-5 cursor-pointer" />
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function PostGridItem({ post }) {
  return (
    <div className="relative aspect-square bg-lightGray overflow-hidden cursor-pointer group">
      {post.media_file && post.modality === 'image' ? (
        <img src={post.media_file} alt=""
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
      ) : post.media_file && post.modality === 'video' ? (
        <div className="w-full h-full bg-neutralDark flex items-center justify-center">
          <span className="text-white text-2xl">▶</span>
        </div>
      ) : (
        <div className="w-full h-full bg-palePurple/40 flex items-center justify-center p-3">
          <p className="text-xs text-graphite text-center line-clamp-4 leading-relaxed">{post.caption}</p>
        </div>
      )}
      <div className="absolute inset-0 bg-graphite/50 flex items-center justify-center gap-4
                      opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <span className="text-white text-sm font-semibold">♥ {post.like_count || 0}</span>
        <span className="text-white text-sm font-semibold">💬 {post.comment_count || 0}</span>
      </div>
    </div>
  );
}

function StatItem({ value, label }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-lg font-bold text-graphite leading-tight">{value ?? 0}</span>
      <span className="text-xs text-gray-500">{label}</span>
    </div>
  );
}

function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const [profile,   setProfile]   = useState(null);
  const [posts,     setPosts]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [showEdit,  setShowEdit]  = useState(false);
  const [loadError, setLoadError] = useState('');

  const loadData = () => {
    setLoading(true);
    setLoadError('');
    Promise.all([
      profileApi.getMyProfile(),
      postsApi.getMyPosts(),
    ]).then(([pRes, postsRes]) => {
      setProfile(pRes.data.data);
      setPosts(postsRes.data.results || []);
    }).catch(() => setLoadError('Failed to load profile.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, [user?.id]);

  if (loading) return <Loader />;

  if (loadError) return (
    <div className="page-wrapper">
      <div className="card border-lavender bg-palePurple/20">
        <p className="text-fluid-sm text-primary">{loadError}</p>
      </div>
    </div>
  );

  const postCount      = profile?.post_count     || posts.length;
  const followerCount  = profile?.follower_count  || 0;
  const followingCount = profile?.following_count || 0;

  return (
    <>
      {showEdit && (
        <EditModal
          profile={profile}
          onClose={() => setShowEdit(false)}
          onSaved={(updated) => { setProfile(updated); loadData(); }}
        />
      )}
      <div className="max-w-[680px] mx-auto px-0 sm:px-4 pb-8">
        <div className="px-4 pt-6 pb-4 space-y-4">
          <div className="flex items-center gap-6 sm:gap-10">
            <div className="relative shrink-0">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-brand-gradient
                              flex items-center justify-center shadow-md ring-2 ring-white">
                <span className="text-white text-3xl sm:text-4xl font-bold">
                  {user?.username?.[0]?.toUpperCase()}
                </span>
              </div>
              <button onClick={() => setShowEdit(true)}
                className="absolute bottom-0 right-0 w-7 h-7 bg-primary rounded-full
                           flex items-center justify-center shadow-md hover:brightness-110 transition-all">
                <HiCamera className="w-3.5 h-3.5 text-white" />
              </button>
            </div>
            <div className="flex-1 flex items-center justify-around sm:justify-start sm:gap-10">
              <StatItem value={postCount}      label="Posts" />
              <StatItem value={followerCount}  label="Followers" />
              <StatItem value={followingCount} label="Following" />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <p className="font-semibold text-graphite text-base">{user?.username}</p>
              {profile?.is_private && <HiLockClosed className="w-3.5 h-3.5 text-gray-400" />}
            </div>
            {profile?.bio && (
              <p className="text-sm text-graphite leading-relaxed whitespace-pre-line">{profile.bio}</p>
            )}
            {profile?.website && (
              <a href={profile.website} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-primary hover:underline">
                <HiGlobe className="w-3.5 h-3.5 shrink-0" />
                {profile.website.replace(/^https?:\/\//, '')}
              </a>
            )}
          </div>

          <button onClick={() => setShowEdit(true)}
            className="w-full flex items-center justify-center gap-2 border border-lightGray
                       rounded-lg py-2 text-sm font-semibold text-graphite hover:bg-lightGray transition-colors">
            <HiPencil className="w-4 h-4" /> Edit Profile
          </button>
        </div>

        <div className="flex border-t border-lightGray">
          <div className="flex-1 flex items-center justify-center gap-1.5 py-3
                          text-xs font-semibold uppercase tracking-wide border-t-2 border-primary text-primary">
            <HiPhotograph className="w-4 h-4" /> Posts
          </div>
        </div>

        {posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center px-4">
            <div className="w-16 h-16 rounded-full border-2 border-lightGray flex items-center justify-center">
              <HiPhotograph className="w-8 h-8 text-gray-300" />
            </div>
            <p className="font-heading text-2xl text-graphite">NO POSTS YET</p>
            <p className="text-sm text-gray-400">Share your first post with the world.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-0.5 sm:gap-1">
            {posts.map((p) => <PostGridItem key={p.id} post={p} />)}
          </div>
        )}
      </div>
    </>
  );
}

export default ProfilePage;
