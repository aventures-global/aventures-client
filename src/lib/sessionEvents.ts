// Broadcast only an invalidation, never credentials. Each origin owns its channel.
// Reload clears identity-bound caches and in-flight requests before the next user.
const channel = typeof BroadcastChannel === 'undefined'
    ? null
    : new BroadcastChannel('aventures-client-session')

if (channel) channel.onmessage = () => window.location.reload()

export function sessionChanged() {
    channel?.postMessage('changed')
}

if (import.meta.hot) import.meta.hot.dispose(() => channel?.close())
