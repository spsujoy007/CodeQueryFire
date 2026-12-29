export async function fetchProfile(username, signal) {
    if (!username) return { status: 401 }

    const query = new URLSearchParams({ username })
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER}/users/user_profile?${query}`, {
            cache: 'no-store',
            signal,
        })
        if (response.status === 404) return { status: 404 }
        if (!response.ok) return { status: 502 }

        const { data } = await response.json()
        if (data?.username !== username.toLowerCase()) return { status: 502 }
        return { status: 200, profile: data }
    } catch {
        return { status: 502 }
    }
}
