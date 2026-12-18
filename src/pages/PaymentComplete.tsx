import { CheckCircle2, Clock3, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getSite } from '../api'
import Footer from '../components/layout/Footer'
import Header from '../components/layout/Header'
import Seo from '../components/seo/Seo'
import type { SiteInfo } from '../types/content'

import { apiFetch } from '../lib/apiClient'
import { useAuth } from '../lib/auth'
import { checkoutId, pollCheckout, type CheckoutStatus } from '../lib/checkoutStatus'

const messages = {
    processing: ['Checking your payment', 'We’re waiting for confirmation from Stripe. Please don’t pay again.'],
    success: ['Payment received', 'Thank you. We’ve applied your payment to your booking.'],
    failed: ['Payment failed', 'Stripe could not complete your payment. Return to your quotation to try again.'],
    cancelled: ['Payment cancelled', 'You left checkout. You can return to your quotation when you’re ready.'],
    expired: ['Checkout expired', 'Return to your quotation to start a new checkout.'],
    timeout: ['Payment still processing', 'Confirmation can take longer for some payment methods. Check again later before making another payment.'],
    unavailable: ['Payment unverified', 'We couldn’t verify this checkout. Check your quotation or contact AVENtures before paying again.'],
    login: ['Sign in to check payment', 'Use the account you used at checkout.'],
}

function Confirmation({ id, auth }: { id: string | null, auth: string | null }) {
    const [result, setResult] = useState<CheckoutStatus | 'timeout'>('processing')
    const [retry, setRetry] = useState(0)
    useEffect(() => {
        if (!id || !auth) return
        return pollCheckout(async signal => {
            const response = await apiFetch<{ status: CheckoutStatus }>(`/api/stripe/checkout/${id}`, {
                token: auth, signal, cache: 'no-store',
            })
            return response.status
        }, setResult)
    }, [id, auth, retry])

    const status = !id ? 'unavailable' : !auth ? 'login' : result
    const [title, message] = messages[status]
    const Icon = status === 'success' ? CheckCircle2 : status === 'processing' || status === 'timeout' ? Clock3 : XCircle
    return (
        <div aria-live="polite">
            <Icon size={36} className="mx-auto text-royal" strokeWidth={1.4} />
            <h1 className="mt-5 font-noto-serif text-3xl text-royal">{title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-ink/60">{message}</p>
            {status === 'login' && (
                <Link className="mt-5 inline-block text-royal underline"
                    to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`}>Sign in</Link>
            )}
            {id && (status === 'timeout' || status === 'unavailable') && (
                <button className="mt-5 text-sm text-royal underline underline-offset-4" onClick={() => {
                    setResult('processing')
                    setRetry(value => value + 1)
                }}>Check payment again</button>
            )}
        </div>
    )
}

export default function PaymentComplete() {
    const [searchParams] = useSearchParams()
    const id = checkoutId(searchParams)
    const { token: auth, isLoading, appUser } = useAuth()
    const token = searchParams.get('token')
    const [site, setSite] = useState<SiteInfo | null>(null)

    useEffect(() => {
        void getSite().then(setSite)
    }, [])

    const shareHref = token ? `/quotes/shared/${encodeURIComponent(token)}` : null

    return (
        <div className="luxury-paper font-poppins flex min-h-svh flex-col">
            <Seo
                title="Payment status — AVENtures"
                description="Stripe Checkout return page for quotation payments."
                path="/payments/complete"
                noIndex
            />
            <Header />
            <main className="flex-1">
                <div className="site-container pb-24 pt-36 sm:pt-40">
                    <div className="mx-auto max-w-lg border border-royal/10 bg-white px-6 py-12 text-center shadow-[0_12px_35px_rgba(22,55,101,0.07)]">
                        {isLoading ? <p>Checking your account…</p> : (
                            <Confirmation key={`${id}:${appUser?.id}:${!!auth}`} id={id} auth={auth} />
                        )}

                        <div className="mt-8 flex flex-col gap-3">
                            {shareHref ? (
                                <Link
                                    to={shareHref}
                                    className="inline-flex w-full items-center justify-center rounded-[3px] bg-royal px-6 py-3.5 text-sm font-medium uppercase tracking-[0.14em] text-cream transition-colors duration-300 hover:bg-gold-deep hover:text-royal"
                                >
                                    Back to quotation
                                </Link>
                            ) : null}
                            <Link
                                to="/"
                                className="text-sm text-royal underline decoration-gold-deep underline-offset-4"
                            >
                                Home
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
            {site ? <Footer site={site} /> : null}
        </div>
    )
}
