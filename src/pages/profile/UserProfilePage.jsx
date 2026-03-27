import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { profileApi } from '../../api/profileApi';
import { postsApi }   from '../../api/postsApi';
import useAuthStore   from '../../store/authStore';
import { Loader }     from '../../components/common/Loader';
import {
  HiPhotograph, HiGlobe, HiLockClosed,
  HiArrowLeft, HiUserAdd, HiUserRemove,
} from 'react-icons/hi';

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
      <span className="text-lg font-bold text-graphite leading-tight">{value}</span>
      <span className="text-xs text-gray-500">{label}</span>
    </div>
  );
}

function UserProfilePage() {
  const { username }  = useParams();
  const navigate      = useNavigate();
  const currentUser   = useAuthStore((s) => s.user);

  const [profile,       setProfile]       = useState(null);
  const [posts,         setPosts]         = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [following,     setFollowing]     = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [notFound,      setNotFound]      = useState(false);

  useEffect(() => {
    // Reset state on username change
    setLoading(true);
    setNotFound(false);
    setProfile(null);
    setPosts([]);

    profileApi.getUserProfile(username)
      .then((r) => {
        const data = r.data.data;

        // Redirect to own profile page
        if (data.is_own_profile) {
          navigate('/profile', { replace: true });
          return Promise.resolve();
        }

        setProfile(data);
        setFollowing(data.is_following || false);

        return postsApi.getUserPosts(username).then((pr) => {
          setPosts(pr.data.results || []);
        });
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [username]); // removed navigate from deps to avoid re-run

  const handleFollow = async () => {
    if (!profile) return;
    setFollowLoading(true);
    try {
      const userId = profile.user_id || profile.id;
      const res    = await postsApi.followUser(userId);
      const d      = res.data.data || {};
      const newFollowing = d.following ?? !following;
      setFollowing(newFollowing);
      setProfile((prev) => ({
        ...prev,
        follower_count: newFollowing
          ? (prev.follower_count || 0) + 1
          : Math.max(0, (prev.follower_count || 0) - 1),
      }));
    } catch (_) {}
    setFollowLoading(false);
  };

  if (loading) return <Loader />;

  if (notFound) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-center px-4">
        <p className="font-heading text-3xl text-graphite">USER NOT FOUND</p>
        <p className="text-sm text-gray-400">@{username} doesn't exist.</p>
        <button onClick={() => navigate(-1)} className="btn-secondary mt-2">Go Back</button>
      </div>
    );
  }

  return (
    <div className="max-w-[680px] mx-auto px-0 sm:px-4 pb-8">
      <div className="px-4 pt-4">
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary transition-colors">
          <HiArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>

      <div className="px-4 pt-4 pb-4 space-y-4">
        <div className="flex items-center gap-6 sm:gap-10">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-brand-gradient
                          flex items-center justify-center shadow-md ring-2 ring-white shrink-0">
            <span className="text-white text-3xl sm:text-4xl font-bold">
              {username?.[0]?.toUpperCase()}
            </span>
          </div>
          <div className="flex-1 flex items-center justify-around sm:justify-start sm:gap-10">
            <StatItem value={profile?.post_count    || posts.length} label="Posts" />
            <StatItem value={profile?.follower_count || 0}           label="Followers" />
            <StatItem value={profile?.following_count|| 0}           label="Following" />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-graphite text-base">{username}</p>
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

        {/* Don't show follow button for own profile */}
        {currentUser?.username !== username && (
          <button onClick={handleFollow} disabled={followLoading}
            className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg
                        text-sm font-semibold transition-all duration-200 disabled:opacity-50
                        ${following
                          ? 'border border-lightGray text-graphite hover:bg-lightGray'
                          : 'bg-primary text-white hover:brightness-110'}`}>
            {following
              ? <><HiUserRemove className="w-4 h-4" /> Following</>
              : <><HiUserAdd    className="w-4 h-4" /> Follow</>
            }
          </button>
        )}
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
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-0.5 sm:gap-1">
          {posts.map((p) => <PostGridItem key={p.id} post={p} />)}
        </div>
      )}
    </div>
  );
}

export default UserProfilePage;
