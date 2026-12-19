import {
    createContext,
    useContext,
    useState,
    type ReactNode,
} from 'react';
import { api } from '../services/api';

interface User{
    id:string;
    name:string;
    email:string;
    role:'ADMIN'|'MANAGER'|'STAFF';
}

interface LoginResponse{
    message:string;
    accessToken:string;
    user:User;
}

interface AuthContextType{
    user:User|null;
    login:(email:string, password:string)=> Promise<void>;
    logout:()=>void;
}

const AuthContext=createContext<AuthContextType|null>(null);
export function AuthProvider({children}:
{children:ReactNode}) {
    const [user, setUser]=useState<User|null>(()=>{
        const storedUser=sessionStorage.getItem('user');
        return storedUser?JSON.parse(storedUser) as
        User:null;
    });


    async function login(email:string, password:string){
        const response=await api.post<LoginResponse>('/auth/login',{
            email, password,
        });

        const {accessToken, user}=response.data;
        sessionStorage.setItem('accessToken', accessToken);
        sessionStorage.setItem('user', JSON.stringify(user));

        api.defaults.headers.common.Authorization=
        `Bearer ${accessToken}`;

        setUser(user);
    }

    function logout(){
        sessionStorage.removeItem('accessToken');
        sessionStorage.removeItem('user');

        delete
        api.defaults.headers.common.Authorization;
        setUser(null)
    }

    return(
        <AuthContext.Provider value={{user,login,logout}}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(){
    const context=useContext(AuthContext);

    if (!context) {
        throw new Error ('useAuth must be used within an AuthProvider');
    }

    return context;
}