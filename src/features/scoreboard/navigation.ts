export function matchHref(groupId: string, matchId: string) {
    return `#/grupos/${encodeURIComponent(groupId)}/partidas/${encodeURIComponent(matchId)}`
}

export function readMatchRoute(hash: string) {
    const segments = /^#\/grupos\/([^/]+)\/partidas\/([^/]+)$/.exec(hash)

    if (!segments) return null

    try {
        return { groupId: decodeURIComponent(segments[1]), matchId: decodeURIComponent(segments[2]) }
    } catch {
        return null
    }
}
