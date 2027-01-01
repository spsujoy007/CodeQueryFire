'use client'

import Image from "next/image";
import ContainMargin from "../shared/ContainMargin";
import LoadingPage from "@/app/loading";
import { HiOutlineDotsHorizontal } from "react-icons/hi";
import Link from "next/link";
import SingleCard from "../Home/HomePosts/SingleCard";
import { FaCode, FaFacebook, FaGithub, FaHackerrank, FaInstagram, FaLinkedinIn, FaReddit, FaSnapchat, FaTelegram, FaWhatsapp, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { useEffect, useState } from "react";
import { fetchProfile } from "./profile.mjs";
import Modal from "../shared/Modal/Modal";
import EditProfile from "../Editable_Components/Profile/EditProfile";
import useAuthenticated from "@/Hooks/useAuthenticated";
import UpdateAvatarModal from "../Editable_Components/Profile/UpdateAvatarModal";
import useHandleModal from "@/Hooks/useHandleModal";
const null_avatar = '/images/null_avatar.jpeg'

const demoBlogs = [
    {
        topic: "React",
        title: "When a Save button should appear",
        body: "A form can change and then change back. Instead of setting a flag on the first keystroke, compare each field with its saved value. If someone types a new bio and then undoes the edit, the Save button disappears automatically.",
    },
    {
        topic: "JavaScript",
        title: "Why a new post looked an hour old",
        body: "Imagine posting at 10:58 and checking the feed at 11:01. Rounding the timestamp down to 10:00 makes a three-minute-old post look an hour old. Use the original timestamp to calculate elapsed time, then round only the number you display.",
    },
    {
        topic: "Web APIs",
        title: "Zero and unavailable mean different things",
        body: "A developer with no public repositories has a count of zero. A failed GitHub request tells you nothing about that count. Show a loading message while the request runs, keep zero when the API returns it, and show an unavailable message if the request fails.",
    },
]

function GitHubStats({ username }) {
    const [stats, setStats] = useState(null)
    useEffect(() => {
        const controller = new AbortController()
        async function loadCount() {
            try {
                const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { signal: controller.signal })
                if (!response.ok) throw new Error("GitHub profile unavailable")
                const { public_repos, followers } = await response.json()
                if (!Number.isInteger(public_repos)) throw new Error("Repository count unavailable")
                if (!controller.signal.aborted) setStats({ repos: public_repos, followers })
            } catch {
                if (!controller.signal.aborted) setStats({ repos: null })
            }
        }
        loadCount()
        return () => controller.abort()
    }, [username])

    if (stats?.repos == null) {
        return <p role="status" className="py-4 text-center text-sm text-gray-800 sm:col-span-2">
            {stats ? "GitHub stats unavailable" : "Loading GitHub stats…"}
        </p>
    }

    const metrics = [
        { tab: "repositories", label: "Public repositories", value: stats.repos },
        { tab: "followers", label: "GitHub followers", value: stats.followers },
    ]
    return metrics.map(({ tab, label, value }) => Number.isInteger(value) && (
        <a key={tab} href={`https://github.com/${encodeURIComponent(username)}?tab=${tab}`}
            target="_blank" rel="noopener noreferrer"
            className="group flex flex-col items-center gap-2 py-3 text-center text-black focus-visible:outline-primary">
            <strong className="text-primary text-4xl font-bold tracking-tight tabular-nums sm:text-5xl lg:text-6xl">
                {value.toLocaleString()}
            </strong>
            <span className="flex items-center gap-2 text-sm text-gray-800 group-hover:underline">
                <FaGithub className="shrink-0 text-base" aria-hidden="true" />{label}
            </span>
        </a>
    ))
}

const ProfileComponent = ({ username: routeUsername }) => {
    const {user, loading, error, refetch} = useAuthenticated()
    const username = routeUsername ?? user?.username

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [])
    
    const [editProfileModal, setEditProfile] = useState(false)
    const [avatarModal, setAvatarModel] = useState(false)

    const {setOpenModalHook, setCloseModalHook} = useHandleModal()

    const handleAvatarModal = () => {
        if( editProfileModal ) {
            setAvatarModel(false)
        };
        setAvatarModel(true)
        setOpenModalHook()
    }


    const [result, setResult] = useState(null)
    const [revision, setRevision] = useState(0)
    const fetchUserProfile = () => setRevision(value => value + 1)

    useEffect(() => {
        if (loading) return
        const controller = new AbortController()
        fetchProfile(username, controller.signal).then(response => {
            if (!controller.signal.aborted) setResult({ ...response, username })
        })
        return () => controller.abort()
    }, [username, loading, revision])

    if (loading || !result || result.username !== username) {
        return <section className="h-[80vh] m-auto"><LoadingPage /></section>
    }

    if (result.status === 401 && (!error || error.response?.status === 401)) {
        return <p className="mt-20 text-center"><Link className="underline" href="/login?page=/profile">Log in</Link> to view your profile.</p>
    }

    if (result.status === 404) {
        return <p className="mt-20 text-center">Profile not found. <Link className="underline" href="/">Back to home</Link></p>
    }

    if (!result.profile) {
        return (
            <div className="mt-20 text-center" role="alert">
                <p>Could not load this profile.</p>
                <button className="mt-3 underline" onClick={username ? fetchUserProfile : refetch}>Try again</button>
            </div>
        )
    }

    const { profile } = result
    const avatar = profile.avatar?.url || null_avatar

    const handleEditProfileModal = () => {
        setOpenModalHook()
        if(user?.username !== profile?.username){
            location.reload()
        }
        if( avatarModal ) setAvatarModel(false);

        setEditProfile(true)
    }
    
    // linked social media formula ***************
    const styleForIcon = "text-lg"
    const platform_lists = [
        { platform: "facebook", label: "Facebook", icon: <FaFacebook className={styleForIcon}/>, url: "https://www.facebook.com/" },
        { platform: "whatsapp", label: "WhatsApp", icon: <FaWhatsapp className={styleForIcon}/>, url: "https://wa.me/" },
        { platform: "twitter", label: "Twitter (X)", icon: <FaXTwitter className={styleForIcon}/>, url: "https://twitter.com/" },
        { platform: "instagram", label: "Instagram", icon: <FaInstagram className={styleForIcon}/>, url: "https://www.instagram.com/" },
        { platform: "linkedin", label: "LinkedIn", icon: <FaLinkedinIn className={styleForIcon}/>, url: "https://www.linkedin.com/in/" },
        { platform: "snapchat", label: "Snapchat", icon: <FaSnapchat className={styleForIcon}/>, url: "https://www.snapchat.com/add/" },
        { platform: "youtube", label: "YouTube", icon: <FaYoutube className={styleForIcon}/>, url: "https://www.youtube.com/" },
        { platform: "telegram", label: "Telegram", icon: <FaTelegram className={styleForIcon}/>, url: "https://t.me/" },
        { platform: "reddit", label: "Reddit", icon: <FaReddit className={styleForIcon}/>, url: "https://www.reddit.com/user/" },
        { platform: "hackerrank", label: "HackerRank", icon: <FaHackerrank className={styleForIcon}/>, url: "https://www.hackerrank.com/" },
        { platform: "leetcode", label: "LeetCode", icon: <FaCode className={styleForIcon}/>, url: "https://leetcode.com/" },
        { platform: "codeforces", label: "Codeforces", icon: <FaCode className={styleForIcon}/>, url: "https://codeforces.com/profile/" },
        { platform: "codechef", label: "CodeChef", icon: <FaCode className={styleForIcon}/>, url: "https://www.codechef.com/users/" },
        { platform: "github", label: "GitHub", icon: <FaGithub className={styleForIcon}/>, url: "https://github.com/" }
    ];
    
    const match_link_by_platform = (platform_name) =>{
        return platform_lists.find((p) => p.platform === platform_name)
    }
    const socialLinks = (profile.social_links ?? []).filter(item => match_link_by_platform(item?.platform))
    const githubUsername = socialLinks.find(link => link.platform === "github")?.username?.trim()
    // linked social media formula ***************


    function ProfilePicture() {
        return <section className="z-20">
            <div className="h-[250px] w-[250px] rounded-full bg-gray-300">
                {
                    profile?.username === user?.username ?
                    <Image priority onClick={handleAvatarModal} className="  rounded-full object-cover h-full w-full cursor-pointer hover:brightness-90 duration-150 ring-2 ring-black border-4 border-white" width={250} height={250} src={avatar} alt={profile.full_name || username} />
                    :
                    <Image priority className="rounded-full object-cover h-full w-full ring-2 ring-primary border-4 border-white" width={250} height={250} src={avatar} alt={profile.full_name || username} />
                }
            </div>
        </section>
    }

    return (
        <div className={`${editProfileModal || avatarModal && "h-[80vh] overflow-hidden"}`}>
            <main className="pb-10 min-h-screen bg-background">
                    <section>
                        <section className="relative pb-10">
                        <ContainMargin box_width={"md"}>
                            <div className="flex gap-10 items-center pt-10">
                                <div
                                    className="absolute inset-0 backdrop-blur-xl"
                                    style={{
                                        backgroundImage: `
                                        linear-gradient(180deg, rgb(245, 245, 245, 0.30), rgb(245, 245, 245)),
                                        url(${avatar})
                                      `,
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                    backgroundRepeat: "no-repeat",
                                    zIndex: 0,
                                    }}
                                />
                                <div
                                    className="absolute inset-0 bg-white/20 backdrop-blur-xl z-10"
                                    style={{
                                        backdropFilter: 'blur(25px)',
                                    }}
                                />
                                <ProfilePicture></ProfilePicture>
                                <div className="w-full z-20">
                                    <h1 className="text-2xl font-bold text-black">{profile.full_name}</h1>
                                    <p className="text-sm mt-1 w-[600px]  whitespace-pre-wrap">{profile?.bio && profile.bio}</p>


                                    {/* some followers pic  */}
                                    {
                                        profile.followers &&
                                        <div className="mt-2 flex -space-x-3">
                                            <Image className="rounded-full border-2 border-white" width={35} height={35} src={null_avatar} alt=""></Image>
                                            <Image className="rounded-full border-2 border-white" width={35} height={35} src={null_avatar} alt=""></Image>
                                            <Image className="rounded-full border-2 border-white" width={35} height={35} src={null_avatar} alt=""></Image>
                                            <div className="bg-gray-200 w-[35px] h-[35px] border-2 border-gray-400 rounded-full flex justify-center items-center text-gray-400">
                                                <HiOutlineDotsHorizontal />
                                            </div>
                                        </div>
                                    }

                                    <div className="mt-2">
                                        <p className="font-semibold text-sm"> <Link className="hover:underline" href={''}>Followers: <span className="text-primary">{profile?.followers ? profile?.followers : 0}</span></Link>   |  <Link className="hover:underline" href={''}>Following: <span className="text-primary">{profile?.following ? profile?.following : 0}</span></Link> </p>
                                    </div>

                                    {
                                        profile?.username === user?.username &&
                                        <div className="mt-4 space-x-2">
                                            {/* <button className="border-[1px] border-black w-[150px] rounded-md py-[3px]">Follow</button> */}
                                            <button onClick={handleEditProfileModal} className="border-[1px] border-black bg-black text-white w-[155px] rounded-md py-[3px]">Edit Profile</button>
                                        </div>
                                    }

                                </div>
                            </div>
                        </ContainMargin>
                        </section>

                        {/*
                            ╔══════════════════════════════════════════════════════════════════════════╗
                            ║ 🌐 SOCIAL LINKS SECTION - CONNECT WITH THE WORLD 🚀                     ║
                            ╠══════════════════════════════════════════════════════════════════════════╣
                        */}
                        <ContainMargin box_width={'md'}>
                            {
                                socialLinks.length > 0 &&
                                <section className="bg-white p-5 text-black">
                                    <div className={githubUsername ? "grid grid-cols-2 items-center gap-4 sm:grid-cols-3" : undefined}>
                                        <div className="col-span-2 flex min-w-0 flex-col items-start gap-3 sm:col-span-1">
                                            <h2 className="text-sm font-semibold">Social links</h2>
                                            {/* maping social links ================ */}
                                            {
                                                socialLinks.map(({platform, username}, i) =>
                                                    <Link href={`${match_link_by_platform(platform).url}${username}`} target="_blank" key={i} className="flex max-w-full items-center gap-2 hover:underline cursor-pointer hover:text-primary">
                                                        {match_link_by_platform(platform).icon} <span className="truncate">{username}</span>
                                                    </Link>
                                                )
                                            }
                                        </div>
                                        {githubUsername && <GitHubStats key={githubUsername} username={githubUsername} />}
                                    </div>
                                </section>
                            }
                        </ContainMargin>
                        {/* 
                            ╔══════════════════════════════════════════════════════════════════════════╗
                            ║ 🎯 CODE END                                                              ║
                            ╠══════════════════════════════════════════════════════════════════════════╣
                        */}

                        {/* post and blogs section  */}
                        <ContainMargin box_width={'md'}>
                            <section className="mt-10 grid gap-2 md:grid-cols-[7fr_3fr]">
                                <div className="min-w-0 bg-white rounded-b-xl">
                                <div className="w-full bg-black text-white font-bold py-1 pl-5 rounded-t-xl" ><p>Posts: </p></div>
                                {
                                    profile?.posts?.length > 0 ?
                                    <>
                                        {
                                            profile.posts?.map((post, idx) => 
                                            <SingleCard 
                                                key={post._id} 
                                                post={post} 
                                                profile={profile} 
                                                index={idx}
                                                refetch={fetchUserProfile}>
                                            </SingleCard>)
                                        }
                                    </>
                                    :
                                    <div>
                                        <p className="text-center py-5">No posts yet...</p>
                                    </div>
                                }
                                </div>
                                <aside className="min-w-0 self-start bg-white">
                                    <h2 className="flex items-center justify-between rounded-t-xl bg-black px-5 py-1 font-bold text-white">
                                        Blogs <span className="text-xs text-primary">Demo</span>
                                    </h2>
                                    <div className="divide-y divide-gray-200 px-5">
                                        {demoBlogs.map(({ topic, title, body }) => (
                                            <details key={title} className="group py-4">
                                                <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                                                    <span>
                                                        <span className="block text-xs text-gray-700">{topic}</span>
                                                        <span className="mt-1 block text-sm font-semibold leading-5 group-hover:underline">{title}</span>
                                                    </span>
                                                    <span aria-hidden="true" className="text-xl text-primary group-open:rotate-45">+</span>
                                                </summary>
                                                <p className="mt-3 text-sm leading-6 text-gray-800">{body}</p>
                                            </details>
                                        ))}
                                    </div>
                                </aside>
                            </section>
                        </ContainMargin>

                    </section>
            </main>



            {/* Editable modals //////////////////////////////////////////////// */}

            {/* edit profile details  */}
            <section>
                {
                    editProfileModal &&
                    <Modal handleCloseModal={() => {
                            setEditProfile()
                            setCloseModalHook()
                        }}>
                        <EditProfile modal={setEditProfile} refetch={fetchUserProfile}></EditProfile>
                    </Modal>
                }

                {/* update avatar  */}
                {
                    avatarModal &&
                    <Modal size="25" handleCloseModal={ () => {
                        setAvatarModel()
                        setCloseModalHook()
                        }}>
                        <UpdateAvatarModal refetch={fetchUserProfile} setAvatarModel={setAvatarModel}></UpdateAvatarModal>
                    </Modal> 
                }
            </section>
        </div>
    );
};

export default ProfileComponent;
