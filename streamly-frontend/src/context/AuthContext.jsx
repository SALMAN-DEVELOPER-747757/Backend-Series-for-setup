import React,{createContext,useContext,useEffect,useState} from "react";
import api,{payload} from "../api/client";
const AuthContext=createContext(null);
export function AuthProvider({children}){
 const [user,setUser]=useState(null),[loading,setLoading]=useState(true);
 useEffect(()=>{const token=localStorage.getItem("streamly_access_token");if(!token){setLoading(false);return;}
 api.get("/users/current-user").then(r=>setUser(payload(r))).catch(()=>{localStorage.removeItem("streamly_access_token");setUser(null)}).finally(()=>setLoading(false));
 },[]);
 const login=async(credentials)=>{const d=payload(await api.post("/users/login",credentials));const token=d?.accessToken;if(token)localStorage.setItem("streamly_access_token",token);setUser(d?.user||null);return d;};
 const register=async(form)=>payload(await api.post("/users/register",form,{headers:{"Content-Type":"multipart/form-data"}}));
 const logout=async()=>{try{await api.post("/users/logout")}finally{localStorage.removeItem("streamly_access_token");setUser(null)}};
 const refresh=async()=>{const d=payload(await api.post("/users/refresh-token"));if(d?.accessToken)localStorage.setItem("streamly_access_token",d.accessToken);return d;};
 return <AuthContext.Provider value={{user,setUser,loading,login,register,logout,refresh}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);