import api from '@/service/AxiosInterceptor';

const REST_API_BASE = '/teachers';

export const getTeachers = async () => {
    return api.get(REST_API_BASE);
};

export const createTeacher = async (teacher) => {
    return api.post(REST_API_BASE, JSON.stringify(teacher), {
        headers: {
            'Content-Type': 'application/json'
        }
    });
};

export const getTeacher = async (teacherCode) => {
    return api.get(REST_API_BASE + '/' + teacherCode);
};

export const updateTeacher = async (teacherCode, teacher) => {
    return api.put(REST_API_BASE + '/' + teacherCode, teacher, {
        headers: {
            'Content-Type': 'application/json'
        }
    });
};

export const deletedTeacher = async (teacherCode) => {
    return api.delete(REST_API_BASE + '/' + teacherCode);
};
