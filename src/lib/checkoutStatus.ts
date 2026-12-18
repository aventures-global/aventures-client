export type CheckoutStatus = 'processing' | 'success' | 'failed' | 'cancelled' | 'expired' | 'unavailable'

export function checkoutId(params: URLSearchParams) {
    const id = params.get('session_id') || params.get('cancel_id')
    return id && /^[a-zA-Z0-9_-]{1,255}$/.test(id) ? id : null
}

export function pollCheckout(
    check: (signal: AbortSignal) => Promise<CheckoutStatus>,
    show: (status: CheckoutStatus | 'timeout') => void,
) {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    const stop = () => {
        controller.abort()
        clearTimeout(timer)
        clearTimeout(deadline)
    }
    const deadline = setTimeout(() => {
        stop()
        show('timeout')
    }, 30000)

    async function refresh() {
        const status = await check(controller.signal).catch(() => 'unavailable' as const)
        if (controller.signal.aborted) return
        if (status === 'processing') {
            timer = setTimeout(refresh, 3000)
        } else {
            stop()
            show(status)
        }
    }
    void refresh()
    return stop
}
