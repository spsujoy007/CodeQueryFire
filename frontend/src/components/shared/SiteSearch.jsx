'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowUpRight, BookOpen, LoaderCircle, MessageSquare, Search, UserRound, X } from 'lucide-react'
import axios from 'axios'
import { articles } from '@/app/articles/articles.mjs'
import { postHref } from '@/components/Posts/postDetails.mjs'

const SEARCH_PAUSE_MS = 600

function searchResults(query, { posts, users }) {
    return [
        ...posts.map(post => ({
            type: 'Post', icon: MessageSquare, label: post.title, href: postHref(post.title, post._id),
        })),
        ...users.map(user => ({
            type: 'Profile', icon: UserRound,
            label: `${user.full_name || ''} @${user.username}`,
            href: `/profile/${encodeURIComponent(user.username)}`,
        })),
        ...articles.filter(({ title, topic, body }) =>
            `${title} ${topic} ${body}`.toLowerCase().includes(query.toLowerCase())
        ).map(({ topic, title }) => ({
            type: 'Article', icon: BookOpen, label: title, href: `/articles#${topic.toLowerCase()}`,
        })),
    ]
}

export default function SiteSearch() {
    const router = useRouter()
    const input = useRef(null)
    const container = useRef(null)
    const pendingEnter = useRef(false)
    const [open, setOpen] = useState(false)
    const [value, setValue] = useState('')
    const [composing, setComposing] = useState(false)
    const [active, setActive] = useState(0)
    const [response, setResponse] = useState(null)
    const query = value.trim()
    const loading = response?.loading
    const results = response?.results ?? []
    const waiting = query.length >= 2 && !response

    const select = useCallback(result => {
        setOpen(false)
        setValue('')
        setActive(0)
        input.current.blur()
        // Let the browser resolve the fragment after the article cards mount.
        if (result.type === 'Article') window.location.assign(result.href)
        else router.push(result.href)
    }, [router])

    useEffect(() => {
        function shortcut(event) {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault()
                setOpen(true)
                input.current.focus()
            }
        }
        document.addEventListener('keydown', shortcut)
        return () => document.removeEventListener('keydown', shortcut)
    }, [])

    useEffect(() => {
        function dismiss(event) {
            if (!container.current.contains(event.target)) setOpen(false)
        }
        if (!open) return
        input.current.focus()
        document.addEventListener('pointerdown', dismiss)
        return () => document.removeEventListener('pointerdown', dismiss)
    }, [open])

    useEffect(() => {
        pendingEnter.current = false
        if (!open || composing) {
            setResponse(null)
            return
        }
        // Restart on every edit, including spaces, but send only trimmed text.
        const query = value.trim()
        if (query.length < 2) return
        const controller = new AbortController()
        const timer = setTimeout(async () => {
            setResponse({ loading: true })
            try {
                const { data } = await axios.get(`${process.env.NEXT_PUBLIC_SERVER}/search`, {
                    params: { q: query }, signal: controller.signal, timeout: 5000,
                })
                if (controller.signal.aborted) return
                const matches = searchResults(query, data.data)
                setActive(0)
                setResponse({ results: matches })
                if (pendingEnter.current && matches.length) select(matches[0])
            } catch {
                if (!controller.signal.aborted) {
                    setActive(0)
                    setResponse({ results: searchResults(query, { posts: [], users: [] }), error: true })
                }
            }
        }, SEARCH_PAUSE_MS)
        return () => {
            clearTimeout(timer)
            controller.abort()
        }
    }, [open, value, composing, select])

    function handleKey(event) {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'Escape') {
            setOpen(false)
            input.current.blur()
            return
        }
        if (event.key === 'Enter' && (waiting || loading)) pendingEnter.current = true
        if (!results.length) return
        if (event.key === 'Enter') select(results[active])
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            const next = (active + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length
            setActive(next)
            document.getElementById(`search-option-${next}`).scrollIntoView({ block: 'nearest' })
        }
    }

    let message = ''
    if (query.length < 2) message = 'Type at least 2 characters to search.'
    else if (waiting) message = 'Pause typing to see results.'
    else if (loading) message = 'Searching…'
    else if (response?.error) message = 'Posts and profiles are temporarily unavailable.'
    else if (!results.length) message = 'No matches. Try a different name, title, or topic.'

    return (
        <div ref={container} className="md:relative md:min-w-0 md:flex-1"
            onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
            }}>
            <button type="button" aria-label="Open search" className="grid size-10 place-items-center rounded-full bg-[#f5f5f5] md:hidden"
                onClick={() => setOpen(true)}>
                <Search size={19} />
            </button>
            <div role="search" className={`${open ? 'block' : 'hidden'} absolute inset-x-0 top-0 z-10 bg-white p-3 md:static md:block md:bg-transparent md:p-0`}>
                <div className="flex h-10 items-center gap-2.5 rounded-xl border border-[#d7dae0] bg-[#f7f8fa] px-3 text-[#616875] transition focus-within:border-primary focus-within:bg-white focus-within:ring-[3px] focus-within:ring-orange-100">
                    {loading && open ? <LoaderCircle size={18} className="shrink-0 animate-spin" /> : <Search size={18} className="shrink-0" />}
                    <input ref={input} role="combobox" aria-label="Search posts, profiles and articles"
                        aria-expanded={open} aria-controls="search-results" aria-autocomplete="list"
                        aria-activedescendant={open && results[active] ? `search-option-${active}` : undefined}
                        className="min-w-0 flex-1 bg-transparent font-sans text-base text-[#242930] outline-none placeholder:text-[#68717e] md:text-sm"
                        placeholder="Search posts, profiles, articles…" autoComplete="off" maxLength={80} aria-keyshortcuts="Control+k Meta+k"
                        value={value} onFocus={() => setOpen(true)} onKeyDown={handleKey}
                        onCompositionStart={() => setComposing(true)}
                        onCompositionEnd={() => setComposing(false)}
                        onChange={event => {
                            setValue(event.target.value)
                            setResponse(null)
                            setActive(0)
                            setOpen(true)
                        }} />
                    {!open && !value && <kbd aria-hidden="true" className="hidden rounded border border-gray-300 bg-white px-1.5 py-0.5 font-sans text-xs lg:block">Ctrl K</kbd>}
                    <button type="button" aria-label={value ? 'Clear search' : 'Close search'}
                        className={`rounded p-1 hover:bg-gray-200 ${!value && !open ? 'hidden' : ''}`}
                        onMouseDown={event => event.preventDefault()}
                        onClick={() => {
                            if (!value) { setOpen(false); input.current.blur(); return }
                            setValue('')
                            setResponse(null)
                            setActive(0)
                            input.current.focus()
                        }}>
                        <X size={16} />
                    </button>
                </div>
                {open && (
                    <div className="absolute inset-x-3 top-full max-h-[65dvh] overflow-y-auto rounded-xl border border-[#e1e3e7] bg-white p-1.5 text-sm shadow-xl md:inset-x-0 md:mt-2">
                        <p role="status" className={message ? 'p-3 font-sans text-[#555e69]' : 'sr-only'}>
                            {message || `${results.length} results`}
                        </p>
                        <ul id="search-results" role="listbox" aria-label="Search results">
                            {results.map(({ icon: Icon, href, label, type }, index) => (
                                <li key={href} id={`search-option-${index}`} role="option" aria-selected={active === index}
                                    onMouseDown={event => event.preventDefault()} onMouseMove={() => setActive(index)}
                                    onClick={() => select(results[index])}
                                    className="flex cursor-pointer items-center gap-3 rounded-lg p-2.5 text-[#242930] aria-selected:bg-[#fff3e7]">
                                    <Icon size={17} className="shrink-0 text-[#a94408]" />
                                    <span className="min-w-0 flex-1 truncate font-sans font-medium">{label}</span>
                                    <span className="font-sans text-xs text-[#606975]">{type}</span>
                                    <ArrowUpRight size={15} className="shrink-0 text-[#717782]" />
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    )
}
