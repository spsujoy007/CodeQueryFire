import useAuthenticated from '@/Hooks/useAuthenticated'
import axios from 'axios';
import { useRouter } from 'next/navigation';
import React, { use, useEffect, useState } from 'react'
import { FaCheck, FaCode, FaCross, FaFacebook, FaHackerrank, FaInstagram, FaLinkedinIn, FaPlus, FaReddit, FaSnapchat, FaTelegram, FaTwitter, FaWhatsapp, FaX, FaXTwitter, FaYoutube } from 'react-icons/fa6';
import { AiOutlineCloseCircle } from "react-icons/ai";
import { FaGithub, FaInstagramSquare } from 'react-icons/fa';
import useHandleModal from '@/Hooks/useHandleModal';

export default function EditProfile({modal, refetch: FetchProfileData}) {
  const router = useRouter()
  const {user, loading} = useAuthenticated()

  const {setCloseModalHook} = useHandleModal()


  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    bio: "",
  })

  const [dataBeforeSaved, setDataBeforeSaved] = useState(null);
  const [errorMsg, setErrorMsg] = useState()

  // set by default profile infos
  useEffect(() => {
    if (!loading && user) {
      const initialData = {
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        bio: user.bio || "",
      }

      setFormData(initialData)
      setDataBeforeSaved(initialData)
    }
  }, [loading, user]); 



  // push datas in formData when change
  const handleOnChange = (e) => {
    e.preventDefault()

    const {name, value} = e.target;
    setFormData((data) => ({
      ...data,
      [name]: value
    }))
  }


  const [isActiveSocial, setIsActiveSocial] = useState(false)
  const [selectLink, setSelectLink] = useState(false)
  const [tempUsername, setTempUsername] = useState("")
  const [savedLinks, setSavedLinks] = useState(null);
  const [savingLink, setSavingLink] = useState(false);
  const socialLinks = savedLinks ?? user?.social_links ?? [];

  const handleTryToaddSocialLink = () => {
    setIsActiveSocial(true)
  }

  const handleAddSocialLink = async() => {
    if (savingLink) return;
    const platform = document.getElementById("social_links").value;
    const username = tempUsername.trim();
    if (!platform || !username) {
      setErrorMsg("Select a platform and enter a username.");
      return;
    }
    setSavingLink(true);
    try {
      const result = await axios.post(
        '/users/add_social_link',
        {platform, username},
        {baseURL: process.env.NEXT_PUBLIC_SERVER, withCredentials: true}
      );
      setSavedLinks(result.data.data.updatedProfile.social_links);
      setIsActiveSocial(false);
      setSelectLink(false);
      setTempUsername("");
      setErrorMsg("");
      FetchProfileData();
    } catch (error) {
      setErrorMsg(error.response?.data?.message ?? "Could not add social link.");
    } finally {
      setSavingLink(false);
    }
  }

  const handleRemoveSocialLink = async (platform) => {
    if (savingLink) return;
    setSavingLink(true);
    try {
      const result = await axios.delete('/users/remove_social_link', {
        baseURL: process.env.NEXT_PUBLIC_SERVER,
        data: {platform},
        withCredentials: true
      });
      setSavedLinks(result.data.data.updatedProfile.social_links);
      setErrorMsg("");
      FetchProfileData();
    } catch (error) {
      setErrorMsg(error.response?.data?.message ?? "Could not remove social link.");
    } finally {
      setSavingLink(false);
    }
  }
  const [saveLoading, setSaveLoading] = useState(false)
  const hasProfileChanges = dataBeforeSaved !== null &&
    Object.keys(formData).some(field => formData[field] !== dataBeforeSaved[field]);

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!hasProfileChanges || saveLoading) return;
    setSaveLoading(true);

    await axios({
      method: "POST",
      url: `${process.env.NEXT_PUBLIC_SERVER}/users/edit_profile`,
      data: formData,
      withCredentials: true
    })
    .then(data => {
      setErrorMsg(false)
      setSaveLoading(false)
      FetchProfileData()
      modal(false)
        setCloseModalHook()

    })
    .catch(e => {
      setSaveLoading(false)
      location.reload()
    })
  }

  const platform_lists = [
    { platform: "facebook", label: "Facebook", icon: <FaFacebook/> },
    { platform: "whatsapp", label: "WhatsApp", icon: <FaWhatsapp/> },
    { platform: "twitter", label: "Twitter (X)", icon: <FaXTwitter/> },
    { platform: "instagram", label: "Instagram", icon: <FaInstagram/> },
    { platform: "linkedin", label: "LinkedIn", icon: <FaLinkedinIn/> },
    { platform: "snapchat", label: "Snapchat", icon: <FaSnapchat/> },
    { platform: "youtube", label: "YouTube", icon: <FaYoutube/> },
    { platform: "telegram", label: "Telegram", icon: <FaTelegram/> },
    { platform: "reddit", label: "Reddit", icon: <FaReddit/> },
    { platform: "hackerrank", label: "HackerRank", icon: <FaHackerrank/> },
    { platform: "leetcode", label: "LeetCode", icon: <FaCode/> },
    { platform: "codeforces", label: "Codeforces", icon: <FaCode/> },
    { platform: "codechef", label: "CodeChef", icon: <FaCode/> },
    { platform: "github", label: "GitHub", icon: <FaGithub/> }
  ];

  const usedPlatforms = new Set(socialLinks.map(link => link.platform));
  const filteredPlatformListOptions = platform_lists.filter(item => !usedPlatforms.has(item.platform));
  const filteredPlatformListAlreadyUsed = platform_lists.filter(item => usedPlatforms.has(item.platform));
  // designs 
  const label_design = `text-sm ml-2 mt-4 text-primary`
  return (
    <div className='max-h-[60vh] pr-2 overflow-y-auto
  [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100
  [&::-webkit-scrollbar-thumb]:bg-gray-300
  dark:[&::-webkit-scrollbar-track]:bg-neutral-700
  dark:[&::-webkit-scrollbar-thumb]:bg-neutral-500'>
      {
        loading ?
        <div className="pt-5 rounded-xl w-full space-y-4">
          <div className="flex gap-4">
            <div className="w-1/2 h-10 bg-gray-300 rounded animate-pulse duration-[100ms]"></div>
            <div className="w-1/2 h-10 bg-gray-300 rounded animate-pulse duration-[120ms]"></div>
          </div>
          <div className="h-24 bg-gray-300 rounded animate-pulse duration-[140ms]"></div>
          <div className="text-right">
            <div className="inline-block w-16 h-6 bg-gray-400 rounded animate-pulse duration-[150ms]"></div>
          </div>
        </div>
        :
        <form id='editprofileform' onSubmit={handleSaveProfile} className='w-full'>
          {/* user name inputs  */}
          <div className='flex gap-2 w-full'>
              <div className='md:w-[50%]'>
                  <label htmlFor="first_name" className={label_design}>First name</label>
                  <input 
                    onChange={handleOnChange}
                    id='first_name' 
                    name='first_name'
                    value={formData.first_name}
                    className='border-[1px] border-gray-200 focus:border-primary rounded-md w-full py-2 px-3 outline-none placeholder:text-sm' placeholder='type your first name...' 
                    type="text" />
              </div>
              <div className='md:w-[50%]'>
                  <label htmlFor="last_name" className={label_design}>Last name</label>
                  <input 
                    onChange={handleOnChange}
                    id='last_name' 
                    name='last_name' 
                    value={formData.last_name} 
                    className='border-[1px] border-gray-200 rounded-md w-full py-2 px-3 outline-none placeholder:text-sm focus:border-primary' placeholder='type your last name...' 
                    type="text" />
              </div>
          </div>

          <div className='mt-2'>
            <label htmlFor="bio" className={label_design}>Bio</label>
            <textarea 
              onChange={handleOnChange}
              id="bio"
              name="bio" 
              value={formData.bio} 
              className=' border-[1px] border-gray-200 rounded-md w-full max-h-[100px] min-h-[100px] p-2 outline-none placeholder:text-sm focus:border-primary' 
              placeholder='something about your self...' 
            ></textarea>
          </div>

          <div className='my-1'>
            <p htmlFor="social" className={label_design}>Social accounts</p>
            {
              !isActiveSocial ?
              <button onClick={handleTryToaddSocialLink} type='button' className='px-5 py-2 border-[1px]  border-gray-200 hover:border-primary rounded-lg capitalize flex items-center gap-2'><FaPlus className='text-primary' /> add social links</button>
              :
              <div className='flex items-center gap-1 mx-0'>
                  <select name="social_links" id="social_links" className='border-none outline-none bg-gray-200 px-5 py-[10px] rounded-md'>
                    <option value="" selected disabled>Select Platform</option>
                    {
                      filteredPlatformListOptions.map(({platform, label}, i) => <option key={i} value={platform}>{label}</option>)
                    }
                  </select>

                  <input 
                    id='social_username'
                    name='social_username'
                    onKeyDown={(e) => {
                      setErrorMsg("")
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSocialLink();
                      }
                    }}
                    onChange={(e) => {
                      e.target.value.length > 0 ? setSelectLink(true) : setSelectLink(false)
                      setTempUsername(e.target.value)
                    }}
                    className='border-[1px] border-gray-200 rounded-md w-full py-2 px-3 outline-none placeholder:text-sm focus:border-primary' placeholder='username' 
                    type="text" />

                  {
                    selectLink && <button disabled={savingLink} onClick={handleAddSocialLink} type='button' className={`px-4 text-white bg-primary py-[13px] rounded-md`}><FaCheck /></button>
                  }
              </div>
            }

            {/* exist social medias  */}
            <div className='grid grid-cols-4 gap-1 mt-1 '>
              {
                filteredPlatformListAlreadyUsed?.map(({platform, username, icon}, i) => 
                  <div key={i} className='bg-gray-100 px-2 py-2 rounded-lg border-[1px] border-gray-300 overflow-hidden group flex justify-center items-center duration-300'>
                    <button disabled={savingLink} onClick={()=> handleRemoveSocialLink(platform)} className='group-hover:block hidden group-hover:duration-300 text-black text-xl' type='button'> <AiOutlineCloseCircle /> </button>
                    <p className='group-hover:hidden group-hover:duration-300 text-sm capitalize flex gap-2 items-center' title={username}>{icon} {platform}</p>
                  </div>
                )
              }
            </div>
          </div>

          {
            errorMsg && <p className='text-sm text-red-500 ml-2'>{errorMsg}</p>
          }
          {hasProfileChanges && <div className='flex justify-end mt-2'>
            {
              saveLoading ?
              <button type='submit' disabled className='w-[150px] py-2 rounded-md bg-black hover:bg-gray-800 text-white animate-pulse duration-200'>Saving...</button>
              :
              <button type='submit' className='w-[150px] py-2 rounded-md bg-primary hover:bg-gray-800 text-white'>Save</button>
            }
          </div>}
        </form> 
      }
    </div>
  )
}
