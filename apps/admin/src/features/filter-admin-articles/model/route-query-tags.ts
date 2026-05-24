type RouteQueryValue = string | string[] | null | undefined

export function parseTagsRouteQuery(value: RouteQueryValue): string[] {
    if (value == null || value === '') {
        return []
    }

    const parts = Array.isArray(value) ? value : [value]

    return parts
        .flatMap(part => part.split(','))
        .map(tag => tag.trim())
        .filter(Boolean)
}

export function serializeTagsRouteQuery(tags: string[]): string {
    return tags.length > 0 ? tags.join(',') : ''
}
