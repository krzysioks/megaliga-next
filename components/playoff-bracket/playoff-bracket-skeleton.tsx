import PlayoffBracket from '@/components/playoff-bracket/playoff-bracket';

export default function PlayoffBracketSkeleton() {
    return (
        <div aria-hidden="true">
            <PlayoffBracket bracket={null} />
        </div>
    );
}
