import SavedPosts from "@/components/Saved/SavedPosts";

export function generateMetadata () {
    return {
        title: 'Saved'
    }
}

export default function SavedPage() {
    return <SavedPosts />;
}
