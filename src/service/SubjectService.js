import api from '@/service/AxiosInterceptor';

const REST_API_BASE = '/subjects';

export const getSubjects = async () => {
    return api.get(REST_API_BASE);
};

export const createSubject = async (subject) => {
    return api.post(REST_API_BASE, JSON.stringify(subject), {
        headers: {
            'Content-Type': 'application/json'
        }
    });
};

export const getSubject = async (subjectCode) => {
    return api.get(REST_API_BASE + '/' + subjectCode);
};

export const updateSubject = async (subjectCode, subject) => {
    return api.put(REST_API_BASE + '/' + subjectCode, subject, {
        headers: {
            'Content-Type': 'application/json'
        }
    });
};

export const deletedSubject = async (subjectCode) => {
    return api.delete(REST_API_BASE + '/' + subjectCode);
};
