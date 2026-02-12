import { Play, Pause } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import VolumeSlider from './volume-slider'

type Props = {
    isPlaying: boolean
    beatTitle: string
    beatImage: string
    storeName: string
    currentTime: number
    duration: number
    volume: number
    onPlayPause: () => void
    onSeek: (time: number) => void
    onVolumeChange: (volume: number) => void
    backgroundColor: string
    primaryColor: string
    accentColor: string
}

export default function NowPlayingBar({
    isPlaying,
    beatTitle,
    beatImage,
    storeName,
    currentTime,
    duration,
    volume,
    onPlayPause,
    onSeek,
    onVolumeChange,
    backgroundColor,
    primaryColor,
    accentColor
}: Props) {
    const formatTime = (seconds: number) => {
        if (!seconds || isNaN(seconds)) return "0:00"
        const mins = Math.floor(seconds / 60)
        const secs = Math.floor(seconds % 60)
        return `${mins}:${secs.toString().padStart(2, "0")}`
    }

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0

    const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = e.clientX - rect.left
        const percentage = x / rect.width
        const newTime = percentage * duration
        onSeek(newTime)
    }

    return (
        <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed bottom-0 left-0 right-0 border-t px-6 py-4 z-50"
            style={{
                backgroundColor: backgroundColor,
                borderColor: 'rgba(34, 34, 59, 0.08)'
            }}
        >
            <div className="mx-auto max-w-6xl flex items-center gap-4">
                {/* Beat Image */}
                <div
                    className="w-12 h-12 bg-cover bg-center flex-shrink-0"
                    style={{ backgroundImage: `url(${beatImage})` }}
                />

                {/* Beat Info */}
                <div className="flex flex-col gap-0.5 min-w-0 flex-shrink">
                    <h4 className="text-sm lowercase truncate" style={{ color: primaryColor }}>
                        {beatTitle}
                    </h4>
                    <span className="text-xs lowercase" style={{ color: accentColor }}>
                        {storeName}
                    </span>
                </div>

                {/* Play/Pause Button */}
                <motion.button
                    onClick={onPlayPause}
                    whileTap={{ scale: 0.85 }}
                    className="p-2 cursor-pointer transition-all duration-200 hover:scale-110 flex-shrink-0"
                    style={{ color: primaryColor }}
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

                {/* Progress Bar */}
                <div className="flex-1 flex items-center gap-3">
                    <span className="text-xs lowercase flex-shrink-0" style={{ color: accentColor }}>
                        {formatTime(currentTime)}
                    </span>
                    <div
                        className="flex-1 h-1 cursor-pointer relative group"
                        style={{ backgroundColor: 'rgba(74, 78, 105, 0.2)' }}
                        onClick={handleProgressClick}
                    >
                        {/* Progress bar - less opaque by default, full opacity on hover */}
                        <div
                            className="h-full opacity-40 group-hover:opacity-100 transition-opacity duration-200"
                            style={{
                                width: `${Math.max(progress, 0)}%`,
                                backgroundColor: primaryColor,
                                display: progress > 0.1 ? 'block' : 'none'
                            }}
                        />

                        {/* Timestamp indicator dot - only visible on hover */}
                        {progress > 0.1 && (
                            <div
                                className="absolute w-2.5 h-2.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
                                style={{
                                    left: `${progress}%`,
                                    top: '50%',
                                    transform: 'translate(-50%, -50%)',
                                    backgroundColor: backgroundColor,
                                    border: `2px solid ${primaryColor}`
                                }}
                            />
                        )}
                    </div>
                    <span className="text-xs lowercase flex-shrink-0" style={{ color: accentColor }}>
                        {formatTime(duration)}
                    </span>
                </div>

                {/* Volume Slider */}
                <div className="ml-16 flex-shrink-0">
                    <VolumeSlider
                        volume={volume}
                        onVolumeChange={onVolumeChange}
                        primaryColor={primaryColor}
                        accentColor={accentColor}
                    />
                </div>
            </div>
        </motion.div>
    )
}

export { NowPlayingBar }
