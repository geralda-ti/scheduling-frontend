import api from '@/service/AxiosInterceptor';

const REST_API_BASE = '/schedules';

export const getSchedules = async () => {
    return api.get(`${REST_API_BASE}/run`);
};
