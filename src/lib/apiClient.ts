const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''

export function getApiUrl(path: string) {
    const normalized = path.startsWith('/') ? path : `/${path}`
    if (!API_URL) {
        throw new Error('VITE_API_URL is not set')
    }
    return `${API_URL}${normalized}`
}

export class ApiError extends Error {
    readonly code?: string
    constructor(message: string, code?: string) {
        super(message)
        this.code = code
    }
}

export async function apiFetch<T>(
    path: string,
    options: RequestInit & { token?: string | null } = {},
): Promise<T> {
    const { token, headers, ...rest } = options
    const res = await fetch(getApiUrl(path), {
        ...rest,
        headers: {
            ...(rest.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...headers,
        },
    })

    if (!res.ok) {
        let message = `Request failed (${res.status})`
        let code: string | undefined
        try {
            const body = (await res.json()) as { error?: { message?: string, code?: string } }
            code = body.error?.code
            if (body.error?.message) message = body.error.message
        } catch {
            // ignore
        }
        throw new ApiError(message, code)
    }

    if (res.status === 204) {
        return undefined as T
    }

    return (await res.json()) as T
}
