import {useEffect, useState} from 'react';
import {api} from '../services/api';
import {useAuth} from '../context/AuthContext';
import './Users.css';

type UserRole='ADMIN'|'MANAGER'|'STAFF';

interface User{
    id:string;
    name:string;
    email:string;
    role:UserRole;
    isActive:boolean;
    CreatedAt:string;
    updatedAt:string;
}

interface UsersResponse{
    data:User[];
    meta:{
        total:number;
        page:number;
        limit:number;
        totalPages:number;
    };
}

function Users(){
    const {user:currentUser}=useAuth();
    const [users, setUsers]=useState<User[]>([]);
    const [loading, setLoading]=useState(true);
    const [error, setError]=useState('');
    const [success, setSuccess]=useState('');
    const [page, setPage]=useState(1);
    const [totalPages, setTotalPages]=useState(1);
    const [totalUsers, setTotalUsers]=useState(0);
    const [updatingUser, setUpdatingUser]=useState('');
    const [limit]=useState(10);

    const fetchUsers= async()=>{
        try{
            setLoading(true);
            setError('');

            const response= await api.get<UsersResponse>('/users',{
                params:{page,limit},
            });

            setUsers(response.data.data);
            setTotalPages(response.data.meta.totalPages);
            setTotalUsers(response.data.meta.total);
        } catch (err:any){
            setError(err.response?.data?.message||'Failed to load users.');
        }finally{
            setLoading(false);
        }
    };

    useEffect(()=>{
        fetchUsers();
    },[page]);

    useEffect(()=>{
        if (!success) return;
        const timeout=setTimeout(()=>setSuccess(''),3000);
        return()=>clearTimeout(timeout);
    },[success]);

    const handleRoleChange=async(
        userId:string,
        role:UserRole
    )=>{
        try{
            setUpdatingUser(userId);
            setError('');
            setSuccess('');

            await api.patch(`/users/${userId}/role`,{role});

            setSuccess('User role updated successfully.');
            await fetchUsers();
        } catch (err:any) {
            setError(err.response?.data?.message||'Failed to update user role.');
        } finally{
            setUpdatingUser('');
        }
    };

    const handleStatusChange=async (
        userId:string,
        isActive:boolean
    )=>{
        try{
            setUpdatingUser(userId);
            setError('');
            setSuccess('');
            await api.patch(`/users/${userId}/status`,{isActive});
        setSuccess(`User ${isActive?'activated':'deactivated'} successfully.`);
        await fetchUsers();
        } catch (err:any){
            setError(err.response?.data?.message||'Failed to update user status.');
        } finally{
            setUpdatingUser('');
        }
    };

    const activeUsers=users.filter(user=>user.isActive).length;
    const inactiveUsers=users.filter(user=>!user.isActive).length;

    const formatDate=(date:string)=>
        new Date(date).toLocaleDateString('en-KE',{
            day:'numeric',
            month:'short',
            year:'numeric',
        });

    return(
        <div className="users-page">
            <div className="users-header">
                <div>
                    <h1>User Management</h1>
                    <p>Manage StockPilot users, roles and account access.</p>
                </div>
            </div>

            {error&&<div className="users-alert error">{error}</div>}
            {success&& <div className="users-alert success">{success}</div>}

            <div className="users-stats">
                <div className="user-stat-card">
                    <span>Total Users</span>
                    <h2>{totalUsers}</h2>
                </div>

                <div className="user-stat-card">
                    <span>Active on This Page</span>
                    <h2>{activeUsers}</h2>
                </div>

                <div className="user-stat-card">
                    <span>Inactive on This Page</span>
                    <h2>{inactiveUsers}</h2>
                </div>
            </div>

            <div className="users-table-container">
                <div className="users-table-header">
                    <div>
                        <h2>All Users</h2>
                        <p>{totalUsers} registered users</p>
                    </div>
                </div>

                {loading?(
                    <div className="users-loading">Loading users...</div>
                ):error&& users.length===0?(
                    <div className="users-empty">{error}</div>
                ):users.length===0?(
                    <div className="users-empty">No users found.</div>
                ):(
                    <div className="users-table-scroll">
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Date Joined</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users.map((item)=>{
                                    const isSelf=item.id===currentUser?.id;
                                    const isUpdating=updatingUser===item.id;
                                    return(
                                        <tr key={item.id}>
                                            <td className="user-name">{item.name}</td>
                                            <td>{item.email}</td>
                                            <td>{item.role}</td>

                                            <td>
                                                <span className={`user-status ${item.isActive ? 'active' : 'inactive'}`}>
                                                    {item.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>

                                            <td>{formatDate(item.CreatedAt)}</td>

                                            <td>
                                                <select
                                                    className="role-select"
                                                    value={item.role}
                                                    disabled={isSelf || isUpdating}
                                                    onChange={(e) =>
                                                        handleRoleChange(
                                                            item.id,
                                                            e.target.value as UserRole
                                                        )
                                                    }
                                                >
                                                    <option value="ADMIN">ADMIN</option>
                                                    <option value="MANAGER">MANAGER</option>
                                                    <option value="STAFF">STAFF</option>
                                                </select>
                                                <button
                                                    className={`status-button ${item.isActive ? 'deactivate' : 'activate'}`}
                                                    disabled={isSelf || isUpdating}
                                                    onClick={() =>
                                                        handleStatusChange(
                                                            item.id,
                                                            !item.isActive
                                                        )
                                                    }
                                                >
                                                    {isUpdating
                                                        ? 'Updating...'
                                                        : item.isActive
                                                            ? 'Deactivate'
                                                            : 'Activate'}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="users-pagination">
                    <span>
                        Page {page} of {totalPages}
                    </span>

                    <div>
                        <button
                            disabled={page === 1 || loading}
                            onClick={() => setPage(prev => prev - 1)}
                        >
                            Previous
                        </button>

                        <button
                            disabled={page >= totalPages || loading}
                            onClick={() => setPage(prev => prev + 1)}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Users;
