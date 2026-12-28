import ProfileComponent from '@/components/Profile/ProfileComponent';
export function generateMetadata({ params }) {
    const username = decodeURIComponent(params.username)
    const title = `${username} | CodeQueryFire`
    const description = `View ${username}'s developer profile, posts, and coding activity on CodeQueryFire.`

    return {
        title,
        description,
        alternates: {
            canonical: `/profile/${encodeURIComponent(username)}`,
        },
        openGraph: {
            title,
            description,
            type: "profile",
            url: `/profile/${encodeURIComponent(username)}`,
        },
        twitter: {
            card: "summary",
            title,
            description,
        },
    }
}
const page = () => {
    return (
        <div className="h-full w-full">
            <ProfileComponent ></ProfileComponent>
        </div>
    );
};

export default page;
