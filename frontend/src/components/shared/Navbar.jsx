"use client"
import Link from 'next/link';
import { useState } from 'react';
import SiteSearch from './SiteSearch';
import ContainMargin from './ContainMargin';
import { usePathname } from 'next/navigation';
import useAuthenticated from '@/Hooks/useAuthenticated';
import Image from 'next/image';
import axios from 'axios';
const null_avatar = '/images/null_avatar.jpeg'

const Navbar = () => {
    const {isLoggedIn, user, loading} = useAuthenticated()
    const [drawer, setDrawer] = useState(false)

    // console.log("is logged in: ", isLoggedIn)
    

    const pathname = usePathname()
    const navmenu = [
        {
            title: "Home",
            url: '/',
        },
        {
            title: "Login",
            url: '/login',
        },
        {
            title: "Signup",
            url: '/signup',
        }
    ]

    const loggedInMenuItems = [
        {
            title: "Home",
            url: '/',
        },
        {
            title: "Profile",
            url: `/profile/${user?.username}`,
        }
    ]

    const handleLogoutUser = async () => {
        await axios({
            method: 'GET',
            url: `${process.env.NEXT_PUBLIC_SERVER}/users/logout_user`,
            withCredentials: true
        })
        .then(data => {
            console.log(data)
            if(data){
                location.reload()
            }
        })
        .catch(e => {
            location.reload()
        })
    }

    if(loading){
        return <></>
    }

    return (
        <div  className='bg-[#ffffffbf] backdrop-blur-md fixed top-0 w-full border-b-[1px] z-30 border-gray-300'>
            <ContainMargin box_width={'md'}>
            <div className='flex h-16 items-center gap-3 sm:gap-6 lg:gap-12'>
                <div>
                    <Link href={'/'}><h3 className='text-base sm:text-2xl font-bold select-none'><span className='text-primary'>Code</span>QueryFire</h3></Link>
                </div>
                <div className='flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-5'>
                    <ul className='flex items-center gap-2 text-xs sm:gap-5 sm:text-sm md:mr-auto'>
                        {(isLoggedIn ? loggedInMenuItems : navmenu).map(item => (
                            <li key={item.url} className={item.url === '/' ? 'hidden sm:block' : ''}>
                                <Link href={item.url} className={pathname === item.url ? 'text-active' : 'hover:text-primary'}>{item.title}</Link>
                            </li>
                        ))}
                    </ul>

                    <div className='flex items-center gap-2 md:min-w-0 md:w-full md:max-w-xl md:gap-5'>
                        <SiteSearch key={pathname} />

                        {
                            isLoggedIn &&
                            <div onMouseOver={() => setDrawer(true)} className='relative shrink-0'>
                                <div className='flex items-center gap-2 cursor-pointer'>
                                    {/* <p>{user && user.first_name}</p> */}
                                    <div className='w-[35px] h-[35px]'>
                                        <Image className='w-full h-full object-cover rounded-full ring-[1px] ring-primary border-2 border-white' width={35} height={35} src={user?.avatar ? user.avatar?.url : null_avatar} alt='profile_pic'></Image>
                                    </div>
                                </div>

                                {
                                    drawer &&
                                    <div onMouseLeave={() => setDrawer(false)} className='absolute top-10 -right-4 w-[200px] rounded-md border-[1px] border-gray-300  bg-white backdrop-blur-md p-2'>
                                        <Link href={`/profile/${user?.username}`}>
                                            <button className='mt-2 mb-1 w-full py-2 border-[1px] border-gray-300 hover:bg-gray-200 duration-300 rounded-md'>Profile</button>
                                        </Link>
                                        <button onClick={handleLogoutUser} className='w-full py-2 border-[1px] border-gray-300 hover:bg-gray-200 duration-300 rounded-md'>Logout</button>
                                    </div>
                                }
                            </div>
                        }
                    </div>

                </div>
                
            </div>
            </ContainMargin>
        </div>
    );
};

export default Navbar;
