import api from '@/service/AxiosInterceptor';

const REST_API_BASE = '/export';

export const exportScheduleToExcel = async (scheduleList) => {
    return api.post(`${REST_API_BASE}/excel`, scheduleList, {
        headers: {
            'Content-Type': 'application/json'
        },
        responseType: 'blob' // penting untuk menerima file biner (Excel)
    });
};
