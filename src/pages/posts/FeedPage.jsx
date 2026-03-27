import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsApi }   from '../../api/postsApi';
import { reportsApi } from '../../api/reportsApi';
import { Loader, EmptyState } from '../../components/common/Loader';
import { parseError } from '../../utils/errorParser';
import DecisionBadge  from '../../components/moderation/DecisionBadge';
import {
  HiHeart, HiOutlineHeart,
  HiChatAlt2, HiFlag,
  HiTrash, HiX, HiDotsHorizontal,
  HiPaperAirplane, HiCheckCircle,
  HiShieldExclamation,
} from 'react-icons/hi';

// ─────────────────────────────────────────────────────────────────────────────
// Report Modal
// ─────────────────────────────────────────────────────────────────────────────
const REPORT_REASONS = [
  "Hate speech or discrimination",
  "Harassment or bullying",
  "Spam or misleading content",
  "Nudity or sexual content",
  "Violence or dangerous content",
  "Other",
];

function ReportModal({ post, onClose }) {
  const [reason,    setReason]    = useState('');
  const [custom,    setCustom]    = useState('');
  const [loading,   setLoading]   = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error,     setError]     = useState('');

  const handleSubmit = async () => {
    const finalReason = reason === 'Other' ? custom.trim() : reason;
    if (!finalReason) { setError('Please select or enter a reason.'); return; }
    setLoading(true); setError('');
    try {
      await reportsApi.submitReport({
        content_type: 'post',
        object_id:    post.id,
        reason:       finalReason,
      });
      setSubmitted(true);
      setTimeout(onClose, 1800);
    } catch (e) {
      setError(parseError(e));
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-0 sm:px-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Sheet */}
      <div className="relative bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl
                      shadow-2xl overflow-hidden
                      animate-[slideUp_0.25s_ease-out]">
        {/* Handle bar (mobile) */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-lightGray" />
        </div>

        {submitted ? (
          <div className="flex flex-col items-center justify-center py-10 gap-3">
            <HiCheckCircle className="w-12 h-12 text-primary" />
            <p className="font-heading text-2xl text-graphite">REPORT SUBMITTED</p>
            <p className="text-fluid-sm text-gray-400">Thank you. Our team will review it.</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-lightGray">
              <h3 className="font-heading text-xl text-graphite">REPORT POST</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-graphite transition-colors p-1">
                <HiX className="w-5 h-5" />
              </button>
            </div>

            {/* Reasons */}
            <div className="px-5 py-3 space-y-1 max-h-64 overflow-y-auto">
              {REPORT_REASONS.map((r) => (
                <button
                  key={r}
                  onClick={() => { setReason(r); setError(''); }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-fluid-sm font-medium
                              transition-all duration-150
                              ${reason === r
                                ? 'bg-palePurple text-primary'
                                : 'text-graphite hover:bg-lightGray'}`}
                >
                  {r}
                </button>
              ))}
            </div>

            {/* Custom reason */}
            {reason === 'Other' && (
              <div className="px-5 pb-2">
                <textarea
                  rows={2}
                  placeholder="Describe the issue..."
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  className="input-field resize-none text-fluid-sm"
                />
              </div>
            )}

            {error && <p className="px-5 text-fluid-xs text-red-500">{error}</p>}

            {/* Footer */}
            <div className="px-5 py-4 border-t border-lightGray">
              <button
                onClick={handleSubmit}
                disabled={loading || !reason}
                className="btn-primary w-full disabled:opacity-40"
              >
                {loading ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Comment Section
// ─────────────────────────────────────────────────────────────────────────────
function CommentSection({ postId, visible, onCommentAdded }) {
  const [comments,  setComments]  = useState([]);
  const [text,      setText]      = useState('');
  const [loading,   setLoading]   = useState(false);
  const [posting,   setPosting]   = useState(false);
  const [loaded,    setLoaded]    = useState(false);
  const [rejection, setRejection] = useState(null);
  const [postError, setPostError] = useState('');
  const inputRef = useRef();

  useEffect(() => {
    if (visible && !loaded) {
      setLoading(true);
      postsApi.getComments(postId)
        .then((r) => setComments(r.data.data || []))
        .catch(() => {})
        .finally(() => { setLoading(false); setLoaded(true); });
    }
    if (visible && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [visible, postId, loaded]);

  const handlePost = async () => {
    if (!text.trim()) return;
    setPosting(true);
    setRejection(null);
    setPostError('');
    try {
      const res = await postsApi.addComment({ post: postId, body: text.trim() });
      setComments((prev) => [...prev, res.data.data]);
      setText('');
      if (onCommentAdded) onCommentAdded();
    } catch (e) {
      const res = e?.response;
      if (res?.status === 422) {
        const mod = res.data?.errors?.moderation;
        setRejection(mod || {
          status: 'BLOCKED',
          reason: res.data?.message || 'Comment blocked by content moderation.',
          confidence: 0, confidence_pct: '0%',
          severity: 'HIGH', severity_score: 75,
          keyword_hits: [],
        });
      } else {
        setPostError(
          res?.data?.message ||
          res?.data?.detail ||
          'Failed to post comment. Please try again.'
        );
      }
    }
    setPosting(false);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handlePost(); }
  };

  if (!visible) return null;

  return (
    <div className="border-t border-lightGray pt-3 space-y-3 animate-[fadeIn_0.2s_ease-out]">

      {/* Comment list */}
      {loading ? (
        <p className="text-fluid-xs text-gray-400 px-1">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-fluid-xs text-gray-400 px-1">No comments yet. Be the first!</p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin pr-1">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-2.5">
              <div className="w-7 h-7 rounded-full bg-palePurple flex items-center
                              justify-center shrink-0 mt-0.5">
                <span className="text-primary text-[10px] font-bold">
                  {c.author?.[0]?.toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="bg-lightGray rounded-2xl px-3 py-2">
                  <p className="text-fluid-xs font-semibold text-graphite">{c.author}</p>
                  <p className="text-fluid-sm text-graphite break-words">{c.body}</p>
                </div>
                <p className="text-[10px] text-gray-400 mt-0.5 px-1">
                  {new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* General post error */}
      {postError && (
        <p className="text-fluid-xs text-red-500 px-1">{postError}</p>
      )}

      {/* Moderation rejection panel */}
      {rejection && (
        <div className="rounded-xl border border-lavender bg-palePurple/20 p-3 space-y-2
                        animate-[fadeIn_0.2s_ease-out]">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <HiShieldExclamation className="w-4 h-4 text-primary shrink-0" />
              <p className="text-xs font-semibold text-primary">
                Comment {rejection.status === 'BLOCKED' ? 'Blocked' : 'Flagged'}
              </p>
            </div>
            <button
              onClick={() => setRejection(null)}
              className="text-gray-400 hover:text-graphite transition-colors"
            >
              <HiX className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-graphite leading-relaxed">{rejection.reason}</p>
          {rejection.keyword_hits?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {rejection.keyword_hits.map((kw) => (
                <span key={kw} className="bg-graphite text-white text-[10px] px-2 py-0.5 rounded-full">
                  {kw}
                </span>
              ))}
            </div>
          )}
          <div className="flex gap-3 text-[10px] text-gray-500">
            <span>Confidence: <strong className="text-graphite">{rejection.confidence_pct}</strong></span>
            <span>Severity: <strong className="text-graphite">{rejection.severity} ({rejection.severity_score}/100)</strong></span>
          </div>
          <p className="text-[10px] text-gray-400">Please revise your comment and try again.</p>
        </div>
      )}

      {/* Input */}
      <div className="flex gap-2 items-center">
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (rejection) setRejection(null);
            if (postError) setPostError('');
          }}
          onKeyDown={handleKey}
          placeholder="Write a comment..."
          className={`flex-1 rounded-full px-4 py-2 text-fluid-sm text-graphite
                      placeholder:text-gray-400
                      focus:outline-none focus:ring-2 transition-all duration-200
                      ${rejection
                        ? 'bg-palePurple/30 ring-2 ring-lavender focus:ring-lavender'
                        : 'bg-lightGray focus:ring-primary/30'}`}
        />
        <button
          onClick={handlePost}
          disabled={posting || !text.trim()}
          className="w-9 h-9 rounded-full bg-primary flex items-center justify-center
                     text-white shrink-0 disabled:opacity-40 transition-all
                     hover:brightness-110 active:scale-95"
        >
          {posting
            ? <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10"
                  stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
            : <HiPaperAirplane className="w-4 h-4 rotate-90" />
          }
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Post Card
// ─────────────────────────────────────────────────────────────────────────────
function PostCard({ post, onDeleted }) {
  const navigate    = useNavigate();

  const [liked,        setLiked]        = useState(false);
  const [likeCount,    setLikeCount]    = useState(post.like_count || 0);
  const [commentCount, setCommentCount] = useState(post.comment_count || 0);
  const [showComments, setShowComments] = useState(false);
  const [showReport,   setShowReport]   = useState(false);
  const [showMenu,     setShowMenu]     = useState(false);
  const [deleting,     setDeleting]     = useState(false);
  const [visible,      setVisible]      = useState(false);

  // Entrance animation
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  const handleLike = async () => {
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount((c) => newLiked ? c + 1 : Math.max(0, c - 1));
    try {
      const res = await postsApi.likePost(post.id);
      const d   = res.data.data || {};
      setLiked(d.liked ?? newLiked);
      setLikeCount(d.like_count ?? likeCount);
    } catch (_) {
      setLiked(!newLiked);
      setLikeCount((c) => !newLiked ? c + 1 : Math.max(0, c - 1));
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await postsApi.deletePost(post.id);
      onDeleted(post.id);
    } catch (_) { setDeleting(false); }
  };

  const timeAgo = (dateStr) => {
    const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
    if (diff < 60)   return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400)return `${Math.floor(diff / 3600)}h ago`;
    return new Date(dateStr).toLocaleDateString();
  };

  return (
    <>
      {showReport && <ReportModal post={post} onClose={() => setShowReport(false)} />}

      <article
        className={`bg-white border border-lightGray rounded-2xl overflow-hidden
                    transition-all duration-500 ease-out
                    ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
                    hover:shadow-md hover:border-lavender/40`}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <div className="flex items-center gap-3 min-w-0">
            {/* Avatar — clickable */}
            <button
              onClick={() => navigate(`/profile/${post.author}`)}
              className="w-10 h-10 rounded-full bg-brand-gradient
                          flex items-center justify-center shrink-0 shadow-sm
                          hover:ring-2 hover:ring-primary transition-all"
            >
              <span className="text-white text-sm font-bold">
                {post.author?.[0]?.toUpperCase()}
              </span>
            </button>
            <div className="min-w-0">
              {/* Username — clickable */}
              <button
                onClick={() => navigate(`/profile/${post.author}`)}
                className="text-sm font-semibold text-graphite truncate leading-tight
                           hover:text-primary transition-colors block"
              >
                {post.author}
              </button>
              <p className="text-[11px] text-gray-400 leading-tight">
                {timeAgo(post.created_at)}
              </p>
            </div>
          </div>

          {/* Right — badge + menu */}
          <div className="flex items-center gap-2 shrink-0">
            <DecisionBadge status={post.moderation_status} />
            {/* 3-dot menu */}
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="w-8 h-8 flex items-center justify-center rounded-full
                           text-gray-400 hover:bg-lightGray hover:text-graphite
                           transition-colors"
              >
                <HiDotsHorizontal className="w-5 h-5" />
              </button>
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 top-9 z-20 bg-white border border-lightGray
                                  rounded-xl shadow-lg py-1 min-w-[140px]
                                  animate-[fadeIn_0.15s_ease-out]">
                    <button
                      onClick={() => { setShowReport(true); setShowMenu(false); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5
                                 text-fluid-sm text-graphite hover:bg-lightGray transition-colors"
                    >
                      <HiFlag className="w-4 h-4 text-gray-400" />
                      Report post
                    </button>
                    {post.is_owner && (
                      <button
                        onClick={() => { handleDelete(); setShowMenu(false); }}
                        disabled={deleting}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5
                                   text-fluid-sm text-red-500 hover:bg-red-50 transition-colors
                                   disabled:opacity-50"
                      >
                        <HiTrash className="w-4 h-4" />
                        {deleting ? 'Deleting...' : 'Delete post'}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ── Caption ── */}
        {post.caption && (
          <div className="px-4 pb-3">
            <p className="text-sm text-graphite leading-relaxed break-words">{post.caption}</p>
          </div>
        )}

        {/* ── Media ── */}
        {post.media_file && post.modality === 'image' && (
          <div className="w-full bg-lightGray overflow-hidden">
            <img
              src={post.media_file}
              alt="post"
              className="w-full object-cover max-h-[480px] transition-transform duration-300 hover:scale-[1.01]"
            />
          </div>
        )}
        {post.media_file && post.modality === 'video' && (
          <div className="w-full bg-neutralDark">
            <video
              src={post.media_file}
              controls
              className="w-full max-h-[480px] object-contain"
            />
          </div>
        )}

        {/* ── Stats row ── */}
        {(likeCount > 0 || post.comment_count > 0) && (
          <div className="flex items-center justify-between px-4 py-2 text-[11px] text-gray-400">
            {likeCount > 0 && (
              <span className="flex items-center gap-1">
                <span className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                  <HiHeart className="w-2.5 h-2.5 text-white" />
                </span>
                {likeCount}
              </span>
            )}
            {post.comment_count > 0 && (
              <button
                onClick={() => setShowComments(!showComments)}
                className="ml-auto hover:underline"
              >
                {commentCount} comment{commentCount !== 1 ? 's' : ''}
              </button>
            )}
          </div>
        )}

        {/* ── Action buttons ── */}
        <div className="flex items-center border-t border-lightGray mx-4">
          {/* Like */}
          <button
            onClick={handleLike}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5
                        text-sm font-medium rounded-lg transition-all duration-200
                        active:scale-95
                        ${liked
                          ? 'text-primary'
                          : 'text-gray-500 hover:text-primary hover:bg-palePurple/30'}`}
          >
            {liked
              ? <HiHeart className="w-5 h-5 transition-transform duration-200 scale-110" />
              : <HiOutlineHeart className="w-5 h-5" />
            }
            <span>Like</span>
          </button>

          {/* Divider */}
          <div className="w-px h-5 bg-lightGray" />

          {/* Comment */}
          <button
            onClick={() => setShowComments(!showComments)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5
                        text-sm font-medium rounded-lg transition-all duration-200
                        ${showComments
                          ? 'text-primary'
                          : 'text-gray-500 hover:text-primary hover:bg-palePurple/30'}`}
          >
            <HiChatAlt2 className="w-5 h-5" />
            <span>Comment</span>
          </button>

          {/* Divider */}
          <div className="w-px h-5 bg-lightGray" />

          {/* Report */}
          <button
            onClick={() => setShowReport(true)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5
                       text-sm font-medium text-gray-500
                       hover:text-primary hover:bg-palePurple/30
                       rounded-lg transition-all duration-200"
          >
            <HiFlag className="w-5 h-5" />
            <span>Report</span>
          </button>
        </div>

        {/* ── Comment section ── */}
        <div className={`px-4 pb-4 transition-all duration-300 overflow-hidden
                         ${showComments ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
          <CommentSection
            postId={post.id}
            visible={showComments}
            onCommentAdded={() => setCommentCount((c) => c + 1)}
          />
        </div>
      </article>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Feed Page
// ─────────────────────────────────────────────────────────────────────────────
function FeedPage() {
  const [posts,   setPosts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    postsApi.getFeed()
      .then((r) => setPosts(r.data.results || []))
      .catch((e) => setError(parseError(e)))
      .finally(() => setLoading(false));
  }, []);

  const handleDeleted = (id) => setPosts((prev) => prev.filter((p) => p.id !== id));

  return (
    <div className="max-w-[680px] mx-auto px-3 xs:px-4 py-4 sm:py-6 space-y-4">
      {error && <p className="text-fluid-sm text-red-500">{error}</p>}
      {loading
        ? <Loader />
        : posts.length === 0
          ? <EmptyState title="No Posts Yet" description="Be the first to create a post." icon="📝" />
          : posts.map((p) => (
              <PostCard key={p.id} post={p} onDeleted={handleDeleted} />
            ))
      }
    </div>
  );
}

export default FeedPage;
