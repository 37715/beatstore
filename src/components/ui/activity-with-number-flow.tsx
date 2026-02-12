import NumberFlow, { type Format } from '@number-flow/react'
import clsx from 'clsx'
import { Bookmark, ChartNoAxesColumn, Heart, Share, ShoppingCart } from 'lucide-react'

const format: Format = {
    notation: 'compact',
    compactDisplay: 'short',
    roundingMode: 'trunc'
}

type Props = {
    likes: number
    views: number
    bookmarks: number
    liked: boolean
    bookmarked: boolean
    onLike: () => void
    onBookmark: () => void
    onShare: () => void
}

export default function Activity({
    likes,
    views,
    bookmarks,
    onBookmark,
    onLike,
    onShare,
    liked,
    bookmarked
}: Props) {
    return (
        <div className="flex w-full select-none items-center text-xs gap-4">
            <div className="flex items-center gap-1">
                <ChartNoAxesColumn absoluteStrokeWidth className="w-4 h-4" />
                <div style={{ display: 'flex', alignItems: 'baseline' }}>
                    <NumberFlow willChange continuous value={views} format={format} />
                </div>
            </div>
            <button
                className={clsx(
                    'group flex items-center gap-1 transition-[color] hover:text-pink-500',
                    liked && 'text-pink-500'
                )}
                onClick={onLike}
            >
                <div className="relative before:absolute before:-inset-2.5 before:rounded-full before:transition-[background-color] before:group-hover:bg-pink-500/10">
                    <Heart
                        absoluteStrokeWidth
                        className={clsx(
                            'w-4 h-4 transition-transform group-active:scale-[80%]',
                            liked && 'fill-current'
                        )}
                    />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline' }}>
                    <NumberFlow willChange continuous value={likes} format={format} />
                </div>
            </button>
            <button
                className={clsx(
                    'group flex items-center gap-1 transition-[color] hover:text-blue-500',
                    bookmarked && 'text-blue-500'
                )}
                onClick={onBookmark}
            >
                <div className="relative before:absolute before:-inset-2.5 before:rounded-full before:transition-[background-color] before:group-hover:bg-blue-500/10">
                    <Bookmark
                        absoluteStrokeWidth
                        className={clsx(
                            'w-4 h-4 transition-transform group-active:scale-[85%]',
                            bookmarked && 'fill-current'
                        )}
                    />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline' }}>
                    <NumberFlow willChange continuous value={bookmarks} format={format} />
                </div>
            </button>
            <Share
                absoluteStrokeWidth
                className="w-4 h-4 shrink-0 cursor-pointer hover:opacity-70 transition-opacity"
                onClick={onShare}
            />
        </div>
    )
}

export { Activity }
