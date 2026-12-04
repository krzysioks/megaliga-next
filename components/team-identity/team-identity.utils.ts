export function getTeamInitials(teamName: string): string {
    return teamName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0))
        .join('')
        .toLocaleUpperCase('pl');
}
