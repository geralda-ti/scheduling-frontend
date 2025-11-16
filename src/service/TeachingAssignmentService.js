import api from '@/service/AxiosInterceptor';

const REST_API_BASE = '/teachment';

export const getTeachingAssignments = async () => {
    return api.get(REST_API_BASE);
};

export const createTeachingAssignment = async (teaching_assignment) => {
    return api.post(REST_API_BASE, JSON.stringify(teaching_assignment), {
        headers: {
            'Content-Type': 'application/json'
        }
    });
};

export const getTeachingAssignment = async (teachmentId) => {
    return api.get(REST_API_BASE + '/' + teachmentId);
};

export const updateTeachingAssignment = async (teachmentId, teaching_assignment) => {
    return api.put(REST_API_BASE + '/' + teachmentId, teaching_assignment, {
        headers: {
            'Content-Type': 'application/json'
        }
    });
};

export const deletedTeachingAssignment = async (teacherSubjectCode) => {
    return api.delete(REST_API_BASE + '/' + teacherSubjectCode);
};
