import { useEffect, useState, useRef, useMemo, memo, useCallback } from "react";
import { useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FlowButton } from "@/components/ui/flow-button";
import { ComesInGoesOutUnderline, GoesOutComesInUnderline } from "@/components/ui/underline-animation";
import { AudioScrubber } from "@/components/ui/waveform";
import { generateWaveformData } from "@/lib/audio-utils";
import { Play, Pause, ShoppingCart, Heart, Bookmark, Eye } from "lucide-react";
import Activity from "@/components/ui/activity-with-number-flow";
import NowPlayingBar from "@/components/ui/now-playing-bar";
import BeatstoreMenu from "@/components/ui/beatstore-menu";

const profileTabs = ["beats", "playlists", "likes"];

const colorOptions = [
  { name: "warm beige", value: "#f2e9e4" },
  { name: "soft rose", value: "#f4e4e8" },
  { name: "soft sky", value: "#e4e9f4" },
  { name: "soft sage", value: "#e8f4e4" },
];

const genreOptions = [
  "cloud rap",
  "drill",
  "hip hop",
  "uk rap",
  "ambient",
  "alternative",
  "electronic",
  "underground",
  "trap",
  "hyperpop",
  "afro",
  "pluggnb",
  "raggaeton",
  "lo-fi",
  "jersey",
];

// Beat data
const mockBeats = [
  {
    id: 1,
    title: "obsessed",
    genre: "trap",
    bpm: 140,
    price: 30,
    image: "/myprofile/beat1.jpeg",
    audio: "/myprofile/obsessed.mp3",
    views: 1247,
    likes: 89,
    bookmarks: 42,
  },
  {
    id: 2,
    title: "telegraph hill",
    genre: "ambient",
    bpm: 120,
    price: 35,
    image: "/myprofile/beat2.jpeg",
    audio: "/myprofile/telegraph hill.mp3",
    views: 2103,
    likes: 156,
    bookmarks: 67,
  },
  {
    id: 3,
    title: "venus",
    genre: "electronic",
    bpm: 128,
    price: 25,
    image: "/myprofile/beat3.jpeg",
    audio: "/myprofile/venus.mp3",
    views: 892,
    likes: 67,
    bookmarks: 31,
  },
];

export default function Producer() {
  const { storeName } = useParams<{ storeName: string }>();
  const [backgroundColor, setBackgroundColor] = useState("#f2e9e4");
  const [bio, setBio] = useState("add your bio here...");
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [activeNav, setActiveNav] = useState("my store");
  const [activeTab, setActiveTab] = useState("beats");
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);
  const [currentGenreIndex, setCurrentGenreIndex] = useState(0);
  const [beats] = useState(mockBeats);
  const [waveformData, setWaveformData] = useState<Record<number, number[]>>({});
  const [waveformVersion, setWaveformVersion] = useState(0);
  const [playingBeatId, setPlayingBeatId] = useState<number | null>(null);
  const [currentBeatId, setCurrentBeatId] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState<Record<number, number>>({});
  const [duration, setDuration] = useState<Record<number, number>>({});
  const [volume, setVolume] = useState(0.5);
  const audioRefs = useRef<Record<number, HTMLAudioElement>>({});
  const rafRef = useRef<Record<number, number>>({});
  const [beatStats, setBeatStats] = useState<Record<number, { liked: boolean; bookmarked: boolean }>>({
    1: { liked: false, bookmarked: false },
    2: { liked: false, bookmarked: false },
    3: { liked: false, bookmarked: false },
  });
  const [isCompactMode, setIsCompactMode] = useState(() => {
    return localStorage.getItem('beatstore-view-mode') === 'compact';
  });

  // Contact section state
  const [showContactForm, setShowContactForm] = useState(false);
  const [contacts, setContacts] = useState({
    instagram: "",
    twitter: "",
    youtube: "",
    email: "",
  });
  const [editingContact, setEditingContact] = useState<string | null>(null);

  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre)
        ? prev.filter((g) => g !== genre)
        : [...prev, genre]
    );
  };

  useEffect(() => {
    const storedColor = sessionStorage.getItem("storeColor");
    if (storedColor) {
      setBackgroundColor(storedColor);
    }
  }, []);

  // Cycle through genres animation
  useEffect(() => {
    if (selectedGenres.length === 0) return;

    const interval = setInterval(() => {
      setCurrentGenreIndex((prev) => (prev + 1) % selectedGenres.length);
    }, 3000); // Change genre every 3 seconds

    return () => clearInterval(interval);
  }, [selectedGenres.length]);

  // Generate waveform data for all beats
  useEffect(() => {
    const loadWaveforms = async () => {
      for (const beat of beats) {
        try {
          const data = await generateWaveformData(beat.audio, 150);
          setWaveformData(prev => ({ ...prev, [beat.id]: data }));
          setWaveformVersion(v => v + 1);
        } catch (error) {
          console.error(`Failed to generate waveform for ${beat.title}:`, error);
          // Use fallback waveform data
          const fallbackData = Array.from({ length: 150 }, () => 0.2 + Math.random() * 0.6);
          setWaveformData(prev => ({ ...prev, [beat.id]: fallbackData }));
          setWaveformVersion(v => v + 1);
        }
      }
    };

    loadWaveforms();
  }, [beats]);

  const handlePlayPause = (beatId: number) => {
    const audio = audioRefs.current[beatId];
    if (!audio) return;

    if (playingBeatId === beatId) {
      audio.pause();
      setPlayingBeatId(null);
    } else {
      // Pause any currently playing audio
      if (playingBeatId !== null) {
        const currentAudio = audioRefs.current[playingBeatId];
        if (currentAudio) currentAudio.pause();
      }

      audio.play();
      setPlayingBeatId(beatId);
      setCurrentBeatId(beatId);
    }
  };

  const handleSeek = useCallback((beatId: number, time: number) => {
    const audio = audioRefs.current[beatId];
    if (audio) {
      audio.currentTime = time;
      setCurrentTime(prev => ({ ...prev, [beatId]: time }));

      // Auto-play when seeking
      setPlayingBeatId(current => {
        if (current !== beatId) {
          // Pause any currently playing audio
          if (current !== null) {
            const currentAudio = audioRefs.current[current];
            if (currentAudio) currentAudio.pause();
          }
          audio.play();
          setCurrentBeatId(beatId);
          return beatId;
        }
        return current;
      });
    }
  }, []);

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    // Update volume for all audio elements
    Object.values(audioRefs.current).forEach(audio => {
      if (audio) audio.volume = newVolume;
    });
  };

  const palette = {
    background: backgroundColor,
    primary: "#1d1d2f",
    surface: "#4a4e69",
    accent: "#9a8c98",
    soft: "#c9ada7",
    line: "rgba(34, 34, 59, 0.08)",
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="min-h-screen w-full transition-colors duration-500"
      style={{
        backgroundColor: palette.background,
        color: palette.primary,
        fontFamily: "'Sk-Modernist', sans-serif",
      }}
    >
      {/* Staggered Menu */}
      <BeatstoreMenu
        storeName={storeName || "beatstore"}
        backgroundColor={palette.background}
        primaryColor={palette.primary}
        accentColor={palette.accent}
        isCompact={isCompactMode}
        onToggleCompact={() => {
          const newMode = !isCompactMode;
          setIsCompactMode(newMode);
          localStorage.setItem('beatstore-view-mode', newMode ? 'compact' : 'comfy');
        }}
      />

      <nav
        className="w-full border-b px-6 py-4"
        style={{ borderColor: palette.line, backgroundColor: palette.background }}
      >
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between relative">
          <div className="text-base lowercase tracking-[0.24em]" style={{ color: palette.primary }}>
            traktrain
          </div>
          <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-6 text-xs uppercase" style={{ color: palette.primary }}>
            {['my store', 'feed'].map((item, index) => {
              const isActive = activeNav === item;
              const UnderlineComponent = isActive ? GoesOutComesInUnderline : ComesInGoesOutUnderline;

              return (
                <UnderlineComponent
                  key={item}
                  label={item}
                  direction={index % 2 === 0 ? "left" : "right"}
                  className="text-xs uppercase"
                  underlineHeightRatio={0.05}
                  onClick={() => setActiveNav(item)}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-3" style={{ color: palette.primary }}>
            <button
              type="button"
              className="border-[1.5px] border-[#4a4e69]/40 bg-transparent px-6 py-2.5 text-sm font-normal text-[#4a4e69] cursor-pointer transition-all duration-200 hover:bg-[#4a4e69] hover:text-[#f2e9e4] lowercase tracking-wide"
              style={{ fontFamily: "'Sk-Modernist', sans-serif" }}
            >
              your insights
            </button>
            <div className="hidden md:block">
              <FlowButton text="upload" />
            </div>
          </div>
        </div>
      </nav>

      <header className="relative">
        <button
          type="button"
          className="group h-56 w-full cursor-pointer transition-all duration-200 hover:opacity-90"
          style={{
            background: "linear-gradient(135deg, rgba(74,78,105,0.18) 0%, rgba(201,173,167,0.32) 100%)",
          }}
        >
          <div className="flex h-full w-full items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <div className="flex flex-col items-center gap-2">
              <div className="text-4xl" style={{ color: palette.surface }}>+</div>
              <span className="text-xs uppercase tracking-wide" style={{ color: palette.surface }}>
                add banner
              </span>
            </div>
          </div>
        </button>
        <div className="mx-auto w-full max-w-6xl px-6">
          <div className="flex flex-col gap-6 pb-10 pt-6 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-6 md:flex-row md:items-end">
              <button
                type="button"
                className="relative z-10 -mt-20 h-36 w-36 overflow-hidden border-4 shadow-xl md:-mt-24 md:h-44 md:w-44 group cursor-pointer transition-all duration-200 hover:border-[#4a4e69]"
                style={{ borderColor: palette.background, backgroundColor: "rgba(255,255,255,0.6)" }}
              >
                <div className="flex h-full w-full flex-col items-center justify-center gap-1 transition-all duration-200 group-hover:scale-110">
                  <div className="text-4xl md:text-5xl" style={{ color: palette.accent }}>+</div>
                  <span className="text-xs uppercase tracking-wide" style={{ color: palette.accent }}>
                    add photo
                  </span>
                </div>
              </button>
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl lowercase md:text-4xl">{storeName}</h1>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm lowercase" style={{ color: palette.accent }}>
                  <span>producer</span>
                  {selectedGenres.length > 0 && (
                    <>
                      <span>·</span>
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={selectedGenres[currentGenreIndex]}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.4, ease: 'easeInOut' }}
                          style={{ color: palette.accent }}
                          className="text-sm lowercase inline-block"
                        >
                          {selectedGenres[currentGenreIndex]}
                        </motion.span>
                      </AnimatePresence>
                    </>
                  )}
                </div>
                <div className="mt-1 text-sm lowercase">
                  {isEditingBio ? (
                    <input
                      type="text"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      onBlur={() => setIsEditingBio(false)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          setIsEditingBio(false);
                        }
                      }}
                      autoFocus
                      className="w-full border-b border-[#4a4e69]/40 bg-transparent outline-none"
                      style={{ color: palette.accent, fontFamily: "'Sk-Modernist', sans-serif" }}
                    />
                  ) : (
                    <span
                      onClick={() => setIsEditingBio(true)}
                      className="cursor-pointer transition-colors duration-200 hover:text-[#4a4e69]"
                      style={{ color: palette.accent }}
                    >
                      {bio}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-4">
              <div className="flex items-center gap-6 lowercase">
                <div className="flex flex-col items-end">
                  <span className="text-2xl font-medium" style={{ color: palette.primary }}>{followers}</span>
                  <span className="text-xs" style={{ color: palette.accent }}>followers</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-2xl font-medium" style={{ color: palette.primary }}>{following}</span>
                  <span className="text-xs" style={{ color: palette.accent }}>following</span>
                </div>
              </div>
              <FlowButton text="edit profile" onClick={() => setShowEditProfile(true)} />
            </div>
          </div>
        </div>
      </header>

      <section className="border-b" style={{ borderColor: palette.line }}>
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex flex-wrap gap-6 text-sm uppercase" style={{ color: palette.primary }}>
            {profileTabs.map((tab, index) => {
              const isActive = activeTab === tab;
              const UnderlineComponent = isActive ? GoesOutComesInUnderline : ComesInGoesOutUnderline;

              return (
                <UnderlineComponent
                  key={tab}
                  label={tab}
                  direction={index % 2 === 0 ? "left" : "right"}
                  className="text-sm uppercase tracking-[0.18em]"
                  underlineHeightRatio={0.12}
                  onClick={() => setActiveTab(tab)}
                />
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-6 py-12 pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_200px] gap-8">
          {/* Main Content */}
          <div>
            {/* Tab Content Header */}
            {activeTab === "beats" && (
              <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <h3 className="text-lg lowercase tracking-[0.18em]">recent</h3>
                <span className="text-xs uppercase tracking-[0.18em]" style={{ color: palette.accent }}>
                  {beats.length} uploads
                </span>
              </div>
            )}

            {/* Beats Tab */}
            {activeTab === "beats" && (
              <>
                {beats.length === 0 ? (
                  <div className="flex flex-col items-center justify-center border px-12 py-24 text-center"
                    style={{ borderColor: palette.line, backgroundColor: "rgba(255,255,255,0.4)" }}
                  >
                    <div className="mb-4 text-6xl" style={{ color: palette.accent }}>♪</div>
                    <h4 className="mb-2 text-xl lowercase tracking-wide" style={{ color: palette.primary }}>
                      no tracks yet
                    </h4>
                    <p className="mb-6 text-sm lowercase" style={{ color: palette.accent }}>
                      start uploading your beats to build your catalog
                    </p>
                    <FlowButton text="upload your first track" />
                  </div>
                ) : (
              <div className={`grid grid-cols-1 ${isCompactMode ? 'gap-0' : 'gap-8'}`}>
                {beats.map((beat) => {
                  const isPlaying = playingBeatId === beat.id;
                  return (
                    <div
                      key={beat.id}
                      className={`group transition-all duration-200 ${
                        isCompactMode
                          ? 'p-3 hover:shadow-md cursor-pointer'
                          : 'p-4'
                      }`}
                      style={{
                        backgroundColor: 'transparent',
                        ...(isCompactMode && {
                          borderBottom: `1px solid ${palette.line}`,
                        })
                      }}
                      onClick={(e) => {
                        // Play when clicking anywhere on the row in compact mode
                        // Interactive elements will stopPropagation to prevent this
                        if (isCompactMode) {
                          handlePlayPause(beat.id);
                        }
                      }}
                      onMouseEnter={(e) => {
                        if (isCompactMode) {
                          e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.5)';
                          e.currentTarget.style.borderBottom = '1px solid transparent';
                        } else {
                          e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (isCompactMode) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.borderBottom = `1px solid ${palette.line}`;
                        } else {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }
                      }}
                    >
                      {/* Hidden audio element */}
                      <audio
                        ref={(el) => {
                          if (el) {
                            audioRefs.current[beat.id] = el;
                            el.volume = volume;
                          }
                        }}
                        src={beat.audio}
                        onTimeUpdate={(e) => {
                          const audio = e.currentTarget;
                          const beatId = beat.id;

                          // Throttle updates using requestAnimationFrame
                          if (rafRef.current[beatId]) {
                            cancelAnimationFrame(rafRef.current[beatId]);
                          }

                          rafRef.current[beatId] = requestAnimationFrame(() => {
                            setCurrentTime(prev => ({ ...prev, [beatId]: audio.currentTime }));
                          });
                        }}
                        onLoadedMetadata={(e) => {
                          const audio = e.currentTarget;
                          setDuration(prev => ({ ...prev, [beat.id]: audio.duration }));
                        }}
                        onEnded={() => setPlayingBeatId(null)}
                      />

                      {/* Top Section: Image + Info */}
                      <div className={`grid ${isCompactMode ? 'grid-cols-[50px_1fr_auto] gap-2 items-center' : 'grid-cols-[80px_1fr] gap-4 mb-3'} relative`}>
                        {/* Beat Image */}
                        <div
                          className={`${isCompactMode ? 'w-[50px] h-[50px]' : 'w-full aspect-square'} bg-cover bg-center flex-shrink-0`}
                          style={{ backgroundImage: `url(${beat.image})` }}
                        />

                        {/* Beat Info */}
                        <div className={`flex ${isCompactMode ? 'flex-row items-center gap-4' : 'flex-col justify-between'}`}>
                          <div className={isCompactMode ? 'flex items-center gap-4' : ''}>
                            <h4 className={`${isCompactMode ? 'text-sm' : 'text-lg'} lowercase ${isCompactMode ? 'mb-0' : 'mb-1'}`} style={{ color: palette.primary }}>
                              {beat.title}
                            </h4>
                            <div className={`flex items-center gap-3 text-xs lowercase`} style={{ color: palette.accent }}>
                              <span>{beat.genre}</span>
                              <span>·</span>
                              <span>{beat.bpm} bpm</span>
                            </div>
                          </div>
                        </div>

                        {isCompactMode && (
                          <div className="flex items-center gap-3">
                            {/* Playing Indicator - Compact */}
                            {isPlaying && (
                              <div className="flex items-end gap-[2px] h-4 flex-shrink-0">
                                <motion.div
                                  className="w-[2px] rounded-t-full"
                                  style={{
                                    backgroundColor: palette.accent,
                                    backfaceVisibility: 'hidden',
                                    WebkitBackfaceVisibility: 'hidden',
                                  }}
                                  animate={{
                                    height: ['6px', '16px', '10px', '13px', '6px'],
                                  }}
                                  transition={{
                                    duration: 1.2,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                  }}
                                />
                                <motion.div
                                  className="w-[2px] rounded-t-full"
                                  style={{
                                    backgroundColor: palette.accent,
                                    backfaceVisibility: 'hidden',
                                    WebkitBackfaceVisibility: 'hidden',
                                  }}
                                  animate={{
                                    height: ['13px', '8px', '16px', '10px', '13px'],
                                  }}
                                  transition={{
                                    duration: 1.0,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                  }}
                                />
                                <motion.div
                                  className="w-[2px] rounded-t-full"
                                  style={{
                                    backgroundColor: palette.accent,
                                    backfaceVisibility: 'hidden',
                                    WebkitBackfaceVisibility: 'hidden',
                                  }}
                                  animate={{
                                    height: ['10px', '13px', '6px', '16px', '10px'],
                                  }}
                                  transition={{
                                    duration: 1.4,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                  }}
                                />
                              </div>
                            )}

                            {/* Play/Pause Button - Compact */}
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePlayPause(beat.id);
                              }}
                              whileTap={{ scale: 0.85 }}
                              className="p-1.5 cursor-pointer transition-all duration-200 hover:scale-110 flex-shrink-0"
                              style={{ color: palette.primary }}
                            >
                              <motion.div
                                key={isPlaying ? 'pause' : 'play'}
                                initial={{ scale: 0.8, rotate: -90 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                              >
                                {isPlaying ? (
                                  <Pause className="w-4 h-4" strokeWidth={2} />
                                ) : (
                                  <Play className="w-4 h-4" fill="currentColor" strokeWidth={0} />
                                )}
                              </motion.div>
                            </motion.button>

                            {/* Timestamp - Compact */}
                            <span className="text-xs lowercase flex-shrink-0" style={{ color: palette.accent }}>
                              {formatTime(currentTime[beat.id] || 0)} / {formatTime(duration[beat.id] || 0)}
                            </span>

                            {/* Like Button - Compact */}
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                setBeatStats(prev => ({
                                  ...prev,
                                  [beat.id]: {
                                    ...prev[beat.id],
                                    liked: !prev[beat.id]?.liked
                                  }
                                }));
                              }}
                              whileTap={{ scale: 0.85 }}
                              className="cursor-pointer transition-all duration-200 hover:scale-110 flex-shrink-0"
                              style={{ color: beatStats[beat.id]?.liked ? palette.accent : palette.surface }}
                            >
                              <Heart
                                className="w-4 h-4"
                                fill={beatStats[beat.id]?.liked ? 'currentColor' : 'none'}
                                strokeWidth={2}
                              />
                            </motion.button>

                            {/* Bookmark Button - Compact */}
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                setBeatStats(prev => ({
                                  ...prev,
                                  [beat.id]: {
                                    ...prev[beat.id],
                                    bookmarked: !prev[beat.id]?.bookmarked
                                  }
                                }));
                              }}
                              whileTap={{ scale: 0.85 }}
                              className="cursor-pointer transition-all duration-200 hover:scale-110 flex-shrink-0"
                              style={{ color: beatStats[beat.id]?.bookmarked ? palette.accent : palette.surface }}
                            >
                              <Bookmark
                                className="w-4 h-4"
                                fill={beatStats[beat.id]?.bookmarked ? 'currentColor' : 'none'}
                                strokeWidth={2}
                              />
                            </motion.button>

                            {/* Price and Cart - Compact */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                console.log(`Added beat ${beat.id} to cart`);
                              }}
                              className="flex items-center gap-2 cursor-pointer transition-opacity duration-200 hover:opacity-70"
                              style={{ color: palette.primary }}
                            >
                              <span className="text-xs font-medium lowercase">${beat.price}</span>
                              <ShoppingCart absoluteStrokeWidth className="w-4 h-4" />
                            </button>
                          </div>
                        )}

                        {!isCompactMode && (
                          <button
                            onClick={() => {
                              console.log(`Added beat ${beat.id} to cart`);
                            }}
                            className="absolute top-0 right-0 flex items-center gap-2 cursor-pointer transition-opacity duration-200 hover:opacity-70"
                            style={{ color: palette.primary }}
                          >
                            <span className="text-xs font-medium lowercase">${beat.price}</span>
                            <ShoppingCart absoluteStrokeWidth className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {/* Audio Player Section: Play Button + Waveform + Time - Only in Comfy Mode */}
                      {!isCompactMode && (
                        <div className="flex items-center gap-3">
                          {/* Play/Pause Button */}
                          <motion.button
                            onClick={() => handlePlayPause(beat.id)}
                            whileTap={{ scale: 0.85 }}
                            className="p-2 cursor-pointer transition-all duration-200 hover:scale-110 flex-shrink-0"
                            style={{ color: palette.primary }}
                          >
                            <motion.div
                              key={isPlaying ? 'pause' : 'play'}
                              initial={{ scale: 0.8, rotate: -90 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                            >
                              {isPlaying ? (
                                <Pause className="w-5 h-5" strokeWidth={2} />
                              ) : (
                                <Play className="w-5 h-5" fill="currentColor" strokeWidth={0} />
                              )}
                            </motion.div>
                          </motion.button>

                          {/* Waveform */}
                          <div className="flex-1 transition-all duration-200 group-hover:scale-y-110" style={{ minHeight: '50px', willChange: 'transform', transform: 'translateZ(0)' }}>
                            {waveformData[beat.id] ? (
                              <AudioScrubber
                                key={`waveform-${beat.id}-${waveformVersion}`}
                                data={waveformData[beat.id]}
                                currentTime={currentTime[beat.id] || 0}
                                duration={duration[beat.id] || 0}
                                onSeek={(time) => handleSeek(beat.id, time)}
                                height={50}
                                barWidth={2}
                                barGap={1}
                                barRadius={0}
                                barColor={palette.surface}
                                showHandle={false}
                              />
                            ) : (
                              <div className="flex items-center justify-center h-full">
                                <span className="text-xs lowercase" style={{ color: palette.accent }}>loading...</span>
                              </div>
                            )}
                          </div>

                          {/* Timestamp */}
                          <span className="text-xs lowercase flex-shrink-0" style={{ color: palette.accent }}>
                            {formatTime(currentTime[beat.id] || 0)} / {formatTime(duration[beat.id] || 0)}
                          </span>
                        </div>
                      )}

                      {/* Activity Component - Only in Comfy Mode */}
                      {!isCompactMode && (
                        <div className="mt-3">
                          <Activity
                          views={beat.views}
                          likes={beat.likes}
                          bookmarks={beat.bookmarks}
                          liked={beatStats[beat.id]?.liked || false}
                          bookmarked={beatStats[beat.id]?.bookmarked || false}
                          onLike={() => {
                            setBeatStats(prev => ({
                              ...prev,
                              [beat.id]: {
                                ...prev[beat.id],
                                liked: !prev[beat.id]?.liked
                              }
                            }));
                          }}
                          onBookmark={() => {
                            setBeatStats(prev => ({
                              ...prev,
                              [beat.id]: {
                                ...prev[beat.id],
                                bookmarked: !prev[beat.id]?.bookmarked
                              }
                            }));
                          }}
                          onShare={() => {
                            console.log(`Shared beat ${beat.id}`);
                            // Share logic here
                          }}
                        />
                      </div>
                      )}
                    </div>
                  );
                })}
              </div>
                )}
              </>
            )}

            {/* Playlists Tab */}
            {activeTab === "playlists" && (
              <div className="flex flex-col items-center justify-center border px-12 py-24 text-center"
                style={{ borderColor: palette.line, backgroundColor: "rgba(255,255,255,0.4)" }}
              >
                <div className="mb-4 text-6xl" style={{ color: palette.accent }}>📋</div>
                <h4 className="mb-2 text-xl lowercase tracking-wide" style={{ color: palette.primary }}>
                  no playlists yet
                </h4>
                <p className="text-sm lowercase" style={{ color: palette.accent }}>
                  create playlists to organize your favorite beats
                </p>
              </div>
            )}

            {/* Likes Tab */}
            {activeTab === "likes" && (
              <div className="flex flex-col items-center justify-center border px-12 py-24 text-center"
                style={{ borderColor: palette.line, backgroundColor: "rgba(255,255,255,0.4)" }}
              >
                <div className="mb-4 text-6xl" style={{ color: palette.accent }}>♥</div>
                <h4 className="mb-2 text-xl lowercase tracking-wide" style={{ color: palette.primary }}>
                  no likes yet
                </h4>
                <p className="text-sm lowercase" style={{ color: palette.accent }}>
                  like beats to save them here for later
                </p>
              </div>
            )}
          </div>

          {/* Right Sidebar - Contact Section */}
          <div>
            <button
              type="button"
              onClick={() => setShowContactForm(!showContactForm)}
              className="flex items-center gap-2 mb-6 cursor-pointer group"
            >
              <h3 className="text-sm uppercase tracking-[0.18em] transition-opacity duration-200 group-hover:opacity-70" style={{ color: palette.primary }}>
                contact
              </h3>
              <div className="relative w-3 h-3 flex items-center justify-center">
                {/* Horizontal line - always visible */}
                <div
                  className="absolute w-2.5 h-[2px] transition-all duration-300"
                  style={{
                    backgroundColor: palette.primary,
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)'
                  }}
                />
                {/* Vertical line - hidden when open */}
                <div
                  className="absolute w-[2px] h-2.5 transition-all duration-300"
                  style={{
                    backgroundColor: palette.primary,
                    top: '50%',
                    left: '50%',
                    opacity: showContactForm ? 0 : 1,
                    transform: showContactForm ? 'translate(-50%, -50%) scaleY(0)' : 'translate(-50%, -50%) scaleY(1)'
                  }}
                />
              </div>
            </button>

            {showContactForm && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                {/* Instagram */}
                <div className="flex items-center gap-3">
                  {editingContact === "instagram" ? (
                    <input
                      type="text"
                      placeholder="instagram username"
                      value={contacts.instagram}
                      onChange={(e) => setContacts({ ...contacts, instagram: e.target.value })}
                      onBlur={() => {
                        setEditingContact(null);
                        if (!contacts.instagram.trim()) {
                          setContacts({ ...contacts, instagram: "" });
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setEditingContact(null);
                          if (!contacts.instagram.trim()) {
                            setContacts({ ...contacts, instagram: "" });
                          }
                        }
                      }}
                      autoFocus
                      className="border-b border-[#4a4e69]/40 bg-transparent px-0 py-1 text-xs uppercase outline-none"
                      style={{ color: palette.primary, fontFamily: "'Sk-Modernist', sans-serif" }}
                    />
                  ) : contacts.instagram ? (
                    <>
                      <a href={`https://instagram.com/${contacts.instagram}`} target="_blank" rel="noopener noreferrer" className="cursor-pointer">
                        <GoesOutComesInUnderline
                          label="instagram"
                          direction="left"
                          className="text-xs uppercase tracking-wide"
                          underlineHeightRatio={0.08}
                        />
                      </a>
                      <button
                        onClick={() => setContacts({ ...contacts, instagram: "" })}
                        className="text-base transition-colors duration-200 hover:text-[#22223b] cursor-pointer"
                        style={{ color: palette.accent }}
                      >
                        −
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setEditingContact("instagram")}
                      className="text-xs uppercase tracking-wide transition-colors duration-200 hover:text-[#4a4e69] cursor-pointer"
                      style={{ color: palette.accent }}
                    >
                      + add instagram
                    </button>
                  )}
                </div>

                {/* Twitter/X */}
                <div className="flex items-center gap-3">
                  {editingContact === "twitter" ? (
                    <input
                      type="text"
                      placeholder="x (twitter) username"
                      value={contacts.twitter}
                      onChange={(e) => setContacts({ ...contacts, twitter: e.target.value })}
                      onBlur={() => {
                        setEditingContact(null);
                        if (!contacts.twitter.trim()) {
                          setContacts({ ...contacts, twitter: "" });
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setEditingContact(null);
                          if (!contacts.twitter.trim()) {
                            setContacts({ ...contacts, twitter: "" });
                          }
                        }
                      }}
                      autoFocus
                      className="border-b border-[#4a4e69]/40 bg-transparent px-0 py-1 text-xs uppercase outline-none"
                      style={{ color: palette.primary, fontFamily: "'Sk-Modernist', sans-serif" }}
                    />
                  ) : contacts.twitter ? (
                    <>
                      <a href={`https://twitter.com/${contacts.twitter}`} target="_blank" rel="noopener noreferrer" className="cursor-pointer">
                        <ComesInGoesOutUnderline
                          label="x (twitter)"
                          direction="right"
                          className="text-xs uppercase tracking-wide"
                          underlineHeightRatio={0.08}
                        />
                      </a>
                      <button
                        onClick={() => setContacts({ ...contacts, twitter: "" })}
                        className="text-base transition-colors duration-200 hover:text-[#22223b] cursor-pointer"
                        style={{ color: palette.accent }}
                      >
                        −
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setEditingContact("twitter")}
                      className="text-xs uppercase tracking-wide transition-colors duration-200 hover:text-[#4a4e69] cursor-pointer"
                      style={{ color: palette.accent }}
                    >
                      + add x (twitter)
                    </button>
                  )}
                </div>

                {/* YouTube */}
                <div className="flex items-center gap-3">
                  {editingContact === "youtube" ? (
                    <input
                      type="text"
                      placeholder="youtube @handle"
                      value={contacts.youtube}
                      onChange={(e) => setContacts({ ...contacts, youtube: e.target.value })}
                      onBlur={() => {
                        setEditingContact(null);
                        if (!contacts.youtube.trim()) {
                          setContacts({ ...contacts, youtube: "" });
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setEditingContact(null);
                          if (!contacts.youtube.trim()) {
                            setContacts({ ...contacts, youtube: "" });
                          }
                        }
                      }}
                      autoFocus
                      className="border-b border-[#4a4e69]/40 bg-transparent px-0 py-1 text-xs uppercase outline-none"
                      style={{ color: palette.primary, fontFamily: "'Sk-Modernist', sans-serif" }}
                    />
                  ) : contacts.youtube ? (
                    <>
                      <a href={`https://youtube.com/@${contacts.youtube}`} target="_blank" rel="noopener noreferrer" className="cursor-pointer">
                        <GoesOutComesInUnderline
                          label="youtube"
                          direction="left"
                          className="text-xs uppercase tracking-wide"
                          underlineHeightRatio={0.08}
                        />
                      </a>
                      <button
                        onClick={() => setContacts({ ...contacts, youtube: "" })}
                        className="text-base transition-colors duration-200 hover:text-[#22223b] cursor-pointer"
                        style={{ color: palette.accent }}
                      >
                        −
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setEditingContact("youtube")}
                      className="text-xs uppercase tracking-wide transition-colors duration-200 hover:text-[#4a4e69] cursor-pointer"
                      style={{ color: palette.accent }}
                    >
                      + add youtube
                    </button>
                  )}
                </div>

                {/* Email */}
                <div className="flex items-center gap-3">
                  {editingContact === "email" ? (
                    <input
                      type="email"
                      placeholder="email address"
                      value={contacts.email}
                      onChange={(e) => setContacts({ ...contacts, email: e.target.value })}
                      onBlur={() => {
                        setEditingContact(null);
                        if (!contacts.email.trim()) {
                          setContacts({ ...contacts, email: "" });
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setEditingContact(null);
                          if (!contacts.email.trim()) {
                            setContacts({ ...contacts, email: "" });
                          }
                        }
                      }}
                      autoFocus
                      className="border-b border-[#4a4e69]/40 bg-transparent px-0 py-1 text-xs uppercase outline-none"
                      style={{ color: palette.primary, fontFamily: "'Sk-Modernist', sans-serif" }}
                    />
                  ) : contacts.email ? (
                    <>
                      <a href={`mailto:${contacts.email}`} className="cursor-pointer">
                        <ComesInGoesOutUnderline
                          label={contacts.email}
                          direction="right"
                          className="text-xs uppercase tracking-wide"
                          underlineHeightRatio={0.08}
                        />
                      </a>
                      <button
                        onClick={() => setContacts({ ...contacts, email: "" })}
                        className="text-base transition-colors duration-200 hover:text-[#22223b] cursor-pointer"
                        style={{ color: palette.accent }}
                      >
                        −
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setEditingContact("email")}
                      className="text-xs uppercase tracking-wide transition-colors duration-200 hover:text-[#4a4e69] cursor-pointer"
                      style={{ color: palette.accent }}
                    >
                      + add email
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {/* Show added contacts when form is closed */}
            {!showContactForm && (contacts.instagram || contacts.twitter || contacts.youtube || contacts.email) && (
              <div className="flex flex-col gap-3">
                {contacts.instagram && (
                  <a href={`https://instagram.com/${contacts.instagram}`} target="_blank" rel="noopener noreferrer" className="inline-block cursor-pointer">
                    <ComesInGoesOutUnderline
                      label="instagram"
                      direction="left"
                      className="text-xs uppercase tracking-wide"
                      underlineHeightRatio={0.08}
                    />
                  </a>
                )}
                {contacts.twitter && (
                  <a href={`https://twitter.com/${contacts.twitter}`} target="_blank" rel="noopener noreferrer" className="inline-block cursor-pointer">
                    <ComesInGoesOutUnderline
                      label="x (twitter)"
                      direction="right"
                      className="text-xs uppercase tracking-wide"
                      underlineHeightRatio={0.08}
                    />
                  </a>
                )}
                {contacts.youtube && (
                  <a href={`https://youtube.com/@${contacts.youtube}`} target="_blank" rel="noopener noreferrer" className="inline-block cursor-pointer">
                    <ComesInGoesOutUnderline
                      label="youtube"
                      direction="left"
                      className="text-xs uppercase tracking-wide"
                      underlineHeightRatio={0.08}
                    />
                  </a>
                )}
                {contacts.email && (
                  <a href={`mailto:${contacts.email}`} className="inline-block cursor-pointer">
                    <ComesInGoesOutUnderline
                      label={contacts.email}
                      direction="right"
                      className="text-xs uppercase tracking-wide"
                      underlineHeightRatio={0.08}
                    />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {showEditProfile && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowEditProfile(false)}
              className="fixed inset-0 bg-black/40 z-40"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md border-2 p-8 z-50"
              style={{
                backgroundColor: palette.background,
                borderColor: palette.surface,
                fontFamily: "'Sk-Modernist', sans-serif",
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl uppercase tracking-[0.18em]" style={{ color: palette.primary }}>
                  edit profile
                </h2>
                <button
                  onClick={() => setShowEditProfile(false)}
                  className="text-2xl leading-none cursor-pointer transition-transform duration-200 hover:scale-110"
                  style={{ color: palette.primary }}
                >
                  ×
                </button>
              </div>

              {/* Background Color Section */}
              <div className="mb-8">
                <h3 className="text-sm uppercase tracking-[0.18em] mb-4" style={{ color: palette.accent }}>
                  background color
                </h3>
                <div className="grid grid-cols-4 gap-3">
                  {colorOptions.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setBackgroundColor(color.value)}
                      className={`h-12 w-full border-2 cursor-pointer transition-all duration-200 ${
                        backgroundColor === color.value
                          ? "border-[#4a4e69] scale-95"
                          : "border-transparent hover:border-[#4a4e69]/40"
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              {/* Genres Section */}
              <div>
                <h3 className="text-sm uppercase tracking-[0.18em] mb-4" style={{ color: palette.accent }}>
                  genres
                </h3>
                <div className="flex flex-wrap gap-2">
                  {genreOptions.map((genre) => (
                    <button
                      key={genre}
                      onClick={() => toggleGenre(genre)}
                      className={`px-3 py-1.5 text-xs lowercase tracking-wide border cursor-pointer transition-all duration-200 ${
                        selectedGenres.includes(genre)
                          ? "border-[#4a4e69] bg-[#4a4e69] text-[#f2e9e4]"
                          : "border-[#4a4e69]/40 hover:border-[#4a4e69]"
                      }`}
                      style={{
                        color: selectedGenres.includes(genre) ? "#f2e9e4" : palette.primary,
                      }}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Genres Display */}
              {selectedGenres.length > 0 && (
                <div className="mt-6 pt-6 border-t" style={{ borderColor: palette.line }}>
                  <p className="text-xs uppercase tracking-wide mb-2" style={{ color: palette.accent }}>
                    selected: {selectedGenres.length}
                  </p>
                  <p className="text-sm lowercase" style={{ color: palette.primary }}>
                    {selectedGenres.join(", ")}
                  </p>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Now Playing Bar */}
      <AnimatePresence>
        {currentBeatId !== null && (
          <NowPlayingBar
            isPlaying={playingBeatId === currentBeatId}
            beatTitle={beats.find(b => b.id === currentBeatId)?.title || ""}
            beatImage={beats.find(b => b.id === currentBeatId)?.image || ""}
            storeName={storeName || ""}
            currentTime={currentTime[currentBeatId] || 0}
            duration={duration[currentBeatId] || 0}
            volume={volume}
            onPlayPause={() => handlePlayPause(currentBeatId)}
            onSeek={(time) => handleSeek(currentBeatId, time)}
            onVolumeChange={handleVolumeChange}
            backgroundColor={palette.background}
            primaryColor={palette.primary}
            accentColor={palette.accent}
          />
        )}
      </AnimatePresence>
    </motion.main>
  );
}
