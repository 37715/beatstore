import { Volume2, VolumeX } from 'lucide-react'
import { useState, useRef } from 'react'
import { motion, animate, useMotionValue, useTransform, useMotionValueEvent } from 'framer-motion'

type Props = {
    volume: number
    onVolumeChange: (volume: number) => void
    primaryColor: string
    accentColor: string
}

const MAX_OVERFLOW = 50

function decay(value: number, max: number) {
    if (max === 0) return 0
    const entry = value / max
    const sigmoid = 2 * (1 / (1 + Math.exp(-entry)) - 0.5)
    return sigmoid * max
}

export default function VolumeSlider({ volume, onVolumeChange, primaryColor, accentColor }: Props) {
    const [region, setRegion] = useState<'left' | 'middle' | 'right'>('middle')
    const sliderRef = useRef<HTMLDivElement>(null)
    const clientX = useMotionValue(0)
    const overflow = useMotionValue(0)
    const scale = useMotionValue(1)

    useMotionValueEvent(clientX, 'change', (latest) => {
        if (sliderRef.current) {
            const { left, right } = sliderRef.current.getBoundingClientRect()
            let newValue

            if (latest < left) {
                setRegion('left')
                newValue = left - latest
            } else if (latest > right) {
                setRegion('right')
                newValue = latest - right
            } else {
                setRegion('middle')
                newValue = 0
            }

            overflow.jump(decay(newValue, MAX_OVERFLOW))
        }
    })

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.buttons > 0 && sliderRef.current) {
            const { left, width } = sliderRef.current.getBoundingClientRect()
            let newValue = (e.clientX - left) / width

            // Step by 0.1 (10%)
            newValue = Math.round(newValue * 10) / 10

            newValue = Math.min(Math.max(newValue, 0), 1)
            onVolumeChange(newValue)
            clientX.jump(e.clientX)
        }
    }

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        handlePointerMove(e)
        e.currentTarget.setPointerCapture(e.pointerId)
    }

    const handlePointerUp = () => {
        animate(overflow, 0, { type: 'spring', bounce: 0.5 })
    }

    const toggleMute = () => {
        onVolumeChange(volume > 0 ? 0 : 0.5)
    }

    return (
        <div className="flex flex-col items-center gap-2">
            <motion.div
                onHoverStart={() => animate(scale, 1.1)}
                onHoverEnd={() => animate(scale, 1)}
                onTouchStart={() => animate(scale, 1.1)}
                onTouchEnd={() => animate(scale, 1)}
                style={{
                    scale,
                    opacity: useTransform(scale, [1, 1.1], [0.7, 1])
                }}
                className="flex items-center gap-2"
            >
                <motion.button
                    onClick={toggleMute}
                    animate={{
                        scale: region === 'left' ? [1, 1.4, 1] : 1,
                        transition: { duration: 0.25 }
                    }}
                    style={{
                        x: useTransform(() => (region === 'left' ? -overflow.get() / scale.get() : 0)),
                        color: primaryColor
                    }}
                    className="cursor-pointer transition-opacity duration-200 hover:opacity-70 flex-shrink-0"
                >
                    {volume === 0 ? (
                        <VolumeX className="w-4 h-4" />
                    ) : (
                        <Volume2 className="w-4 h-4" />
                    )}
                </motion.button>

                <div
                    ref={sliderRef}
                    className="relative w-24 cursor-grab active:cursor-grabbing touch-none select-none py-4"
                    onPointerMove={handlePointerMove}
                    onPointerDown={handlePointerDown}
                    onPointerUp={handlePointerUp}
                >
                    <motion.div
                        style={{
                            scaleX: useTransform(() => {
                                if (sliderRef.current) {
                                    const { width } = sliderRef.current.getBoundingClientRect()
                                    return 1 + overflow.get() / width
                                }
                                return 1
                            }),
                            scaleY: useTransform(overflow, [0, MAX_OVERFLOW], [1, 0.8]),
                            transformOrigin: useTransform(() => {
                                if (sliderRef.current) {
                                    const { left, width } = sliderRef.current.getBoundingClientRect()
                                    return clientX.get() < left + width / 2 ? 'right' : 'left'
                                }
                                return 'center'
                            }),
                            height: useTransform(scale, [1, 1.1], [4, 6]),
                            marginTop: useTransform(scale, [1, 1.1], [0, -1]),
                            marginBottom: useTransform(scale, [1, 1.1], [0, -1]),
                            backgroundColor: 'rgba(74, 78, 105, 0.3)'
                        }}
                        className="relative w-full rounded-full"
                    >
                        <motion.div
                            className="h-full rounded-full"
                            style={{
                                width: `${volume * 100}%`,
                                backgroundColor: primaryColor,
                                opacity: useTransform(scale, [1, 1.1], [0.6, 1])
                            }}
                        />
                    </motion.div>
                </div>

                <motion.div
                    animate={{
                        scale: region === 'right' ? [1, 1.4, 1] : 1,
                        transition: { duration: 0.25 }
                    }}
                    style={{
                        x: useTransform(() => (region === 'right' ? overflow.get() / scale.get() : 0)),
                        color: accentColor,
                        fontSize: '10px',
                        fontWeight: 500
                    }}
                    className="flex-shrink-0 w-6 text-right lowercase"
                >
                    {Math.round(volume * 100)}
                </motion.div>
            </motion.div>
        </div>
    )
}

export { VolumeSlider }
