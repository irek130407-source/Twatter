import { useEffect, useState } from "react";
import { axiosinstance } from "../shared/axiosInstance/axiosInstance";

export default function PostsPages(){
    const [posts, setPosts] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchPosts = async () => {
        try{
            setLoading(true)
            const res = await axiosinstance.get('/api/posts')
            setPosts(res.data)
        } catch (error){
            console.error(error)
        }
        finally{
            setLoading(false)
        }
    }
    useEffect(()=>{
        fetchPosts()
    },[])

    if(loading){
        return <p>Загрузка....</p>
    }
    return(
        <>
        <div>
            <h2>Лента</h2>
            <button onClick={fetchPosts}>↻</button>
        </div>
        </>


    )
}