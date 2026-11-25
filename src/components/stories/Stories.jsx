import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { storiesService } from '../../services/storiesService';
import './Stories.css';

const STORY_DURATION_MS = 6000;
const MERCHANT_ID_PATTERN = /^[a-f\d]{24}$/i;
const isDevelopment = process.env.NODE_ENV === 'development';

function storiesDiagnostic(event, details = {}) {
  if (isDevelopment) console.debug(`[Stories] ${event}`, details);
}

function groupStories(stories) {
  const grouped = new Map();
  stories.forEach((story) => {
    if (!grouped.has(story.merchantId)) {
      grouped.set(story.merchantId, {
        id: story.merchantId,
        name: story.merchantName,
        avatar: story.merchantAvatar,
        stories: [],
      });
    }
    grouped.get(story.merchantId).stories.push(story);
  });
  return [...grouped.values()];
}

export default function Stories({ merchantId, merchantName }) {
  const [stories, setStories] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [active, setActive] = useState(null);
  const [progress, setProgress] = useState(0);
  const [failedMediaId, setFailedMediaId] = useState('');

  const merchants = useMemo(() => groupStories(stories), [stories]);
  const currentMerchant = active === null ? null : merchants[active.merchantIndex];
  const currentStory = currentMerchant?.stories[active?.storyIndex];

  useEffect(() => {
    storiesDiagnostic('component effect mounted');
    return () => storiesDiagnostic('component effect cleanup/unmount');
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    storiesDiagnostic('feed effect setup', { merchantId: merchantId || null, retry });
    setStories([]);
    setNextCursor(null);
    setError('');
    setLoading(true);

    const request = merchantId
      ? MERCHANT_ID_PATTERN.test(String(merchantId))
        ? storiesService.getMerchantStories(merchantId, { signal: controller.signal })
        : Promise.resolve({ stories: [], nextCursor: null })
      : storiesService.getActiveStories({ signal: controller.signal });

    request.then((page) => {
      storiesDiagnostic('feed request resolved', {
        merchantId: merchantId || null,
        retry,
        storiesReceived: page.stories.length,
      });
      if (controller.signal.aborted) return;
      setStories(page.stories);
      setNextCursor(page.nextCursor);
    }).catch((requestError) => {
      storiesDiagnostic('feed request rejected', {
        merchantId: merchantId || null,
        retry,
        canceled: controller.signal.aborted
          || requestError.name === 'CanceledError'
          || requestError.name === 'AbortError'
          || requestError.code === 'ERR_CANCELED',
        name: requestError.name,
        code: requestError.code,
        status: requestError.response?.status,
      });
      if (controller.signal.aborted || requestError.name === 'AbortError' || requestError.name === 'CanceledError') return;
      setError('Stories are unavailable right now. Please try again.');
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

    return () => {
      storiesDiagnostic('feed effect cleanup', { merchantId: merchantId || null, retry });
      controller.abort();
    };
  }, [merchantId, retry]);

  const recordStoryOpen = useCallback((story) => {
    // This runs only for an actual viewer open/navigation, never for feed loading.
    if (!Number.isFinite(new Date(story.expiresAt).getTime()) || new Date(story.expiresAt).getTime() <= Date.now()) {
      setStories((current) => current.filter((item) => item.id !== story.id));
      return;
    }
    storiesService.recordView(story.id).then((response) => {
      if (response?.success && Number.isFinite(Number(response.viewsCount))) {
        const viewsCount = Number(response.viewsCount);
        setStories((current) => current.map((item) => (
          item.id === story.id ? { ...item, viewsCount } : item
        )));
      }
    }).catch(() => {
      // View tracking is best-effort and must not interrupt story playback.
    });
  }, []);

  const openMerchant = useCallback((id) => {
    const merchantIndex = merchants.findIndex((merchant) => merchant.id === id);
    if (merchantIndex < 0 || !merchants[merchantIndex].stories.length) return;
    const story = merchants[merchantIndex].stories[0];
    setActive({ merchantIndex, storyIndex: 0 });
    setProgress(0);
    setFailedMediaId('');
    recordStoryOpen(story);
  }, [merchants, recordStoryOpen]);

  const close = useCallback(() => setActive(null), []);

  const move = useCallback((direction) => {
    if (!active) return;
    let merchantIndex = active.merchantIndex;
    let storyIndex = active.storyIndex + direction;
    while (merchantIndex >= 0 && merchantIndex < merchants.length) {
      if (storyIndex < 0) {
        merchantIndex -= 1;
        storyIndex = merchants[merchantIndex]?.stories.length - 1;
      } else if (storyIndex >= merchants[merchantIndex].stories.length) {
        merchantIndex += 1;
        storyIndex = 0;
      } else break;
    }
    if (merchantIndex < 0 || merchantIndex >= merchants.length) {
      close();
      return;
    }
    const story = merchants[merchantIndex].stories[storyIndex];
    setActive({ merchantIndex, storyIndex });
    setProgress(0);
    setFailedMediaId('');
    recordStoryOpen(story);
  }, [active, merchants, close, recordStoryOpen]);

  useEffect(() => {
    if (!currentStory) return undefined;
    setProgress(0);
    const started = Date.now();
    const interval = window.setInterval(() => {
      const nextProgress = Math.min(100, ((Date.now() - started) / STORY_DURATION_MS) * 100);
      setProgress(nextProgress);
      if (nextProgress >= 100) move(1);
    }, 80);
    return () => window.clearInterval(interval);
  }, [currentStory?.id, move]);

  useEffect(() => {
    if (!active) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowRight') move(1);
      if (event.key === 'ArrowLeft') move(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, close, move]);

  const loadMore = async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    setError('');
    try {
      const page = merchantId
        ? await storiesService.getMerchantStories(merchantId, { cursor: nextCursor })
        : await storiesService.getActiveStories({ cursor: nextCursor });
      setStories((current) => {
        const knownIds = new Set(current.map((story) => story.id));
        return [...current, ...page.stories.filter((story) => !knownIds.has(story.id))];
      });
      setNextCursor(page.nextCursor);
    } catch (requestError) {
      setError('More Stories could not be loaded. Please try again.');
    } finally {
      setLoadingMore(false);
    }
  };

  const hasActiveStories = merchants.some((merchant) => merchant.stories.length > 0);
  const storyLink = currentStory?.productPath || currentStory?.merchantPath ||
    (currentMerchant?.id ? `/stores/${currentMerchant.id}` : '');
  const mediaPath = (currentStory?.mediaUrl || '').split(/[?#]/)[0];
  const isVideo = /^video(?:\/|$)/i.test(currentStory?.mediaType || '') || /\.(mp4|webm)$/i.test(mediaPath);

  return (
    <section className="stories-section" aria-label="Merchant Stories">
      <div className="stories-heading">
        <h2>Stories</h2>
        <span>{merchantName ? `Stories from ${merchantName}` : 'Merchant updates'}</span>
      </div>

      {loading && <p className="stories-empty" role="status">Loading Stories…</p>}
      {error && <p className="stories-empty" role="alert">{error} <button type="button" onClick={() => setRetry((attempt) => attempt + 1)}>Retry</button></p>}
      {!loading && (
        <>
          <div className="stories-row">
            {merchants.map((merchant) => (
              <button className="story-merchant" key={merchant.id} onClick={() => openMerchant(merchant.id)} aria-label={`View ${merchant.name} Stories`}>
                <span className="story-avatar-ring has-stories">
                  {merchant.avatar ? <img src={merchant.avatar} alt="" /> : <span aria-hidden="true">{merchant.name.slice(0, 1)}</span>}
                </span>
                <span className="story-merchant-name">{merchant.name}</span>
              </button>
            ))}
          </div>
          {!hasActiveStories && <p className="stories-empty" role="status">No active Stories right now.</p>}
          {nextCursor && <button type="button" className="story-load-more" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Loading…' : 'Load more Stories'}</button>}
        </>
      )}

      {currentStory && (
        <div className="story-backdrop" role="dialog" aria-modal="true" aria-label={`${currentMerchant.name} Story`} onClick={close}>
          <div className="story-viewer" onClick={(event) => event.stopPropagation()}>
            <div className="story-progress-list" aria-label="Story progress">
              {currentMerchant.stories.map((story, index) => <span className="story-progress-track" key={story.id}><i style={{ width: `${index < active.storyIndex ? 100 : index === active.storyIndex ? progress : 0}%` }} /></span>)}
            </div>
            <header className="story-viewer-header">
              {currentMerchant.avatar && <img src={currentMerchant.avatar} alt="" />}
              <strong>{currentMerchant.name}</strong>
              <span>{new Date(currentStory.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
              <button onClick={close} aria-label="Close Stories">×</button>
            </header>
            {failedMediaId === currentStory.id ? (
              <div className="story-video-mock" role="status"><span>Story media could not be loaded.</span></div>
            ) : isVideo ? (
              <video className="story-media" src={currentStory.mediaUrl} autoPlay muted playsInline onError={() => setFailedMediaId(currentStory.id)} />
            ) : (
              <img className="story-media" src={currentStory.mediaUrl} alt={currentStory.caption || `${currentMerchant.name} Story`} onError={() => setFailedMediaId(currentStory.id)} />
            )}
            <p className="story-caption">{currentStory.caption}</p>
            <span className="story-view-count">{currentStory.viewsCount} views</span>
            {storyLink && <Link className="story-link" to={storyLink} onClick={close}>{currentStory.productPath ? 'Explore products' : 'Visit merchant'} <span aria-hidden="true">→</span></Link>}
            <button className="story-nav story-nav-previous" aria-label="Previous Story" onClick={() => move(-1)} />
            <button className="story-nav story-nav-next" aria-label="Next Story" onClick={() => move(1)} />
          </div>
        </div>
      )}
    </section>
  );
}
