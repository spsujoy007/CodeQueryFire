"use client"
import Image from "next/image";
import Link from "next/link";
import { postHref } from "@/components/Posts/postDetails.mjs";
// import { AiOutlineEye } from "react-icons/ai";
// import { BiDislike, BiLike } from "react-icons/bi";
// import { LuExternalLink } from "react-icons/lu";
// import { MdBookmarkBorder } from "react-icons/md";
// import { FaCode } from "react-icons/fa6";
import { useState } from "react";
import moment from "moment";
import { HiDotsVertical } from "react-icons/hi";
import { useHandleDeletePost } from "@/components/Posts/PostControllers/useHandleDeletePost";
import useAuthenticated from "@/Hooks/useAuthenticated";
import SaveButton from "@/components/Saved/SaveButton";
import useGlobalFetch from "@/Hooks/useGlobalPostFetch";
const null_avatar = '/images/null_avatar.jpeg'

const SingleCard = ({post, profile, index, refetch, setDataFetched}) => {
    const {user, loading} = useAuthenticated()
    const{
        _id,
        title,
        topics,
        createdAt,
        updatedAt,
        author
    } = post;

    const FormatedTime = moment(createdAt).local().startOf('hour').fromNow(); // format the time for UX

    // const likeNumberChecker = (num)=>{
    //     if (num >= 1000000) {
    //         return (num / 1000000).toFixed(1) + 'M';
    //       }
    //       else if (num >= 1000) {
    //         return (num / 1000).toFixed(1) + 'k';
    //       }
    //       else {
    //         return num.toString();
    //       }
    // }

    const [menuDrawer, setMenuDrawer] = useState(false)

    const {deletePost} = useHandleDeletePost()

    const handleDeletePost = async() => {
        const res = await deletePost(_id)
        useGlobalFetch.getState().refetchDatas?.()
        if(res){
            setDataFetched(false)
            // refetch()
        }
    }

    // console.log(author.email, profile, user.email);
    return (
        <div onMouseLeave={() => setMenuDrawer(false)} className={`w-full px-3 pt-3 pb-3 relative ${index !== 0 && 'border-t-[1px] border-primary'}`}>
            {/* navigate details page  */}
            <div>
                    <h3 className='text-md text-black '> 
                        <Link className="hover:text-primary duration-100 hover:underline" href={postHref(title, _id)}>
                            {title}
                        </Link>
                    </h3>
                
                <div className="flex flex-wrap gap-2 mt-2">
                    {
                        topics?.map(topic => <span title={`topic: ${topic.name}`} key={topic.name} className=" text-primary hover:underline cursor-pointer font-semibold mr-1 rounded-md text-xs">#{topic.name}</span>)
                    }
                </div>
            </div>
            

            <>
                <div className="absolute right-5 top-[44%]">
                    <div className="relative">
                        <button aria-label="Post actions" aria-expanded={menuDrawer} onClick={() =>{setMenuDrawer(false)
                            setMenuDrawer(!menuDrawer)}}>
                            <HiDotsVertical />
                        </button>

                        {
                            menuDrawer &&
                            <div className="w-[160px] flex flex-col bg-gray-100 p-2 z-[1000] absolute -left-[160px] -top-[50px] rounded-lg space-y-1 border-[1px] border-gray-200">
                                <>
                                {
                                    (author?.email === user?.email || profile?.email === user?.email) &&
                                    <button onClick={handleDeletePost} className="border-[1px] bg-white border-gray-400 rounded-md py-2 ">Delete</button>
                                }
                                <SaveButton username={user?.username} loading={loading} post={post}
                                    onChange={() => setMenuDrawer(false)}
                                    className="flex items-center justify-center gap-1 border bg-white border-gray-400 rounded-md py-2" />
                                </>
                            </div>
                        }
                    </div>
                </div>
            
            </>


            {/* <div className="mt-4 flex items-center gap-2">
                <button title="likes" className="text-2xl w-[120px] flex justify-center items-center bg-gray-100 hover:bg-gray-200 duration-100 py-1 rounded-md text-gray-500 gap-2">
                    <BiLike /> <span className="text-sm">0</span>
                </button>

                <button title="views" className="text-2xl w-[120px] flex justify-center items-center bg-gray-100 hover:bg-gray-200 duration-100 py-1 rounded-md text-gray-500 gap-2">
                    <AiOutlineEye /> <span className="text-sm font-semibold">0</span>
                </button>

                <button title="bookmark" className="text-2xl w-[80px] flex justify-center items-center bg-gray-100 hover:bg-gray-200 duration-100 py-1 rounded-md text-gray-500 gap-2">
                    <MdBookmarkBorder />
                </button>

                <Link className="" href={`post/${title.split(/[\\/]+/).join(' ')}?id=${_id}`}>
                    <button title="view post" className="text-xl w-[120px] flex justify-center items-center border-[1px] border-black bg-black hover:bg-background text-white duration-200 py-1 rounded-md hover:text-black gap-2">
                        <LuExternalLink /> <span className="text-sm">view post</span>
                    </button>
                </Link>
            </div> */}

            <div className="pt-2 mt-3 inline-flex items-center gap-2 relative group transition-all duration-700">
                {/* <div className="w-[35px] h-[35px] rounded-full">
                    <Image alt="avatar" src={author?.avatar ?  author?.avatar?.url : null_avatar} width={35} height={35} className="rounded-full bg-gray-200 w-full h-full object-cover"></Image>
                </div> */}
                <div>
                    <h6 className="text-xs select-none font-semibold">{author? `${author?.full_name}` : `${profile?.full_name}`}</h6>
                    <p className="text-xs select-none">{FormatedTime}</p>
                </div>

                {/* // hovered profile info */}
                <div className="w-[400px] absolute -top-[125px] drop-shadow-lg shadow-gray-400 
               opacity-0 group-hover:opacity-100 
               scale-100 group-hover:scale-100 
               pointer-events-none group-hover:pointer-events-auto 
               transition-all duration-500 hover:duration-75
               bg-gray-100 border border-gray-300 
               p-2 rounded-md z-50">
                    <section className="flex items-start gap-2">
                        <div>
                            <div className="w-[35px] h-[35px] rounded-full">
                                <Image alt="avatar" src={author?.avatar || profile?.avatar ?  `${author?.avatar ? `${author?.avatar?.url}` : `${profile?.avatar?.url}`}` : null_avatar} width={35} height={35} className="rounded-full bg-gray-200 w-full h-full object-cover"></Image>
                            </div>
                        </div>
                        <div>
                            <h5 className="text-sm font-bold"> {author? `${author?.full_name}` : `${profile?.full_name}`} </h5>
                            <p className="text-sm">{author?.bio ? `${author?.bio.slice(0, 35)}` : `${profile?.bio.slice(0, 35)}`}...</p>
                            <div className="text-sm mt-2 flex gap-2">
                                <p>Followers: <span className="font-bold text-primary">0</span></p>
                                |
                                <p>Following: <span className="font-bold text-primary">0</span></p>
                            </div>
                        </div>
                    </section>
                    <Link href={`/profile/${author? author?.username : profile?.username}`}>
                        <button className="w-full mt-2 bg-gray-300 text-black border-[1px] border-white rounded-md py-1">View Profile</button>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default SingleCard;
