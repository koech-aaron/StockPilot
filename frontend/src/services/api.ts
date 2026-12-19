import axios from 'axios';

const accessToken= sessionStorage.getItem('accessToken');

export const api=axios.create({
    baseURL:'http://localhost:3000',
    headers:{
        'Content-Type':'application/json',
        ...(accessToken
            ?{Authorization:`Bearer ${accessToken}`}
            :{}
        ),
    },
});