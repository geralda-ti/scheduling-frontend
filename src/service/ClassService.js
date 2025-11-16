import api from '@/service/AxiosInterceptor';

const REST_API_BASE = '/classes';

export const getClasses = async () => {
    return api.get(REST_API_BASE);
};

export const createClass = async (kelas) => {
    return api.post(REST_API_BASE, JSON.stringify(kelas));
};

export const getClass = async (classId) => {
    return api.get(REST_API_BASE + '/' + classId);
};

export const updateClass = async (classId, kelas) => {
    return api.put(REST_API_BASE + '/' + classId, kelas, {
        headers: {
            'Content-Type': 'application/json'
        }
    });
};

export const deletedClass = async (classId) => {
    return api.delete(REST_API_BASE + '/' + classId);
};
