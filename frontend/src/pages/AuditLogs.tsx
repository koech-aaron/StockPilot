import {useEffect, useState} from 'react';
import { api } from '../services/api';
import './AuditLogs.css';

interface AuditUser{
    id:string;
    name:string;
    email:string;
    role:string;
}
interface AuditLog{
    id:string;
    userId:string;
    action:string;
    entity:string;
    entityId:string;
    details:string;
    CreatedAt:string;
    user:AuditUser|null;
}
interface AuditResponse{
    data:AuditLog[];
    meta:{
        total:number;
        page:number;
        limit:number;
        totalPages:number;
    };
}

function AuditLogs(){
    const [logs, setLogs]=useState<AuditLog[]>([]);
    const [loading, setLoading]=useState(true);
    const [error, setError]=useState('');
    const [page, setPage]=useState(1);
    const [totalPages, setTotalPages]=useState(1);
    const [totalLogs, setTotalLogs]=useState(0);

    const limit=10;

    const fetchLogs=async ()=>{
        try{
            setLoading(true);
            setError('');

            const response=await api.get<AuditResponse>('/audit',{
                params:{page,limit}
            });

            setLogs(response.data.data);
            setTotalPages(response.data.meta.totalPages);
            setTotalLogs(response.data.meta.total);
        } catch (err:any){
            setError(err.response?.data?.message||'Failed to load Audit Logs.');
        } finally{
            setLoading(false);
        }
    };

    useEffect(()=>{
        fetchLogs();
    },[page]);

    const formatDate=(date:string)=> new Date(date).toLocaleString('en-KE',{
        day:'numeric',
        month:'short',
        year:'numeric',
        hour:'2-digit',
        minute:'2-digit',
    });

    const formatDetails=(details:any)=>{
        if (!details) return 'No additional details';
        if (typeof details==='string') return details;
        return JSON.stringify(details, null, 2);
    };

    return(
        <div className="audit-page">
            <div className="audit-header">
                <div>
                    <h1>Audit Logs</h1>
                    <p>Track user activities and system changes.</p>
                </div>
            </div>

            {error&&(
                <div className="audit-alert">
                    {error}
                </div>
            )}
            <div className="audit-stats">
                <div className="audit-stat-card">
                    <span>Total Activities</span>
                    <h2>{totalLogs}</h2>
                </div>

                <div className="audit-stat-card">
                    <span>Current Page</span>
                    <h2>{page}</h2>
                </div>

                <div className="audit-stat-card">
                    <span>Total Pages</span>
                    <h2>{totalPages}</h2>
                </div>
            </div>

            <div className="audit-table-container">
                <div className="audit-table-header">
                    <div>
                       <h2>Acitvity History</h2>
                       <p>Latest recorded system activities.</p>
                    </div>
                </div>

                {loading?(
                    <div className="audit-loading">
                        Loading audit logs...
                    </div>
                ): logs.length===0?(
                    <div className="audit-empty">
                        No audit activities found.
                    </div>
                ):(
                    <div className="audit-table-scroll">
                        <table className="audit-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Action</th>
                                    <th>Entity</th>
                                    <th>Entity ID</th>
                                    <th>Details</th>
                                    <th>Date & Time</th>
                                </tr>
                            </thead>

                            <tbody>
                                {logs.map(log=>(
                                    <tr key={log.id}>
                                        <td>
                                            <div className="audit-user">
                                                <strong>
                                                    {log.user?.name||'Unknown User'}
                                                </strong>
                                                <small>
                                                    {log.user?.email||'N/A'}
                                                </small>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="audit-action">
                                                {log.action}
                                            </span>
                                        </td>
                                        <td>{log.entity}</td>
                                        <td className="audit.id">
                                            {log.entityId?log.entityId.slice(0,8):'N/A'}
                                        </td>
                                        <td>
                                            <pre className="audit-details">
                                                {formatDetails(log.details)}
                                            </pre>
                                        </td>
                                        <td>{formatDate(log.CreatedAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="audit-pagination">
                    <span>
                        Showing {logs.length} of {totalLogs} activities
                    </span>

                    <div>
                        <button disabled={page===1||loading}
                        onClick={()=>setPage(prev=>prev-1)}>
                            Previous
                        </button>

                        <button
                        disabled={page>=totalPages||loading}
                        onClick={()=>setPage(prev=>prev +1)}>
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AuditLogs;