
import type { UserRequest, VerificationLog, User } from './data';

const REQUESTS_KEY = 'netlink_requests';
const VERIFICATION_LOG_KEY = 'netlink_verification_log';
const USERS_KEY = 'netlink_users';


// === User Management Functions ===

export const getAllUsers = (): User[] => {
    if (typeof window === 'undefined') return [];
    const usersJson = localStorage.getItem(USERS_KEY);
    return usersJson ? JSON.parse(usersJson) : [];
}

export const getUserByEmail = (email: string): User | null => {
    const users = getAllUsers();
    return users.find(u => u.email === email) || null;
}

export const saveUser = (newUser: User) => {
    const users = getAllUsers();
    // Check if user already exists and update, otherwise add
    const existingUserIndex = users.findIndex(u => u.email === newUser.email);
    if (existingUserIndex > -1) {
        users[existingUserIndex] = newUser;
    } else {
        users.push(newUser);
    }
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}


// === Request Functions ===

// Function to get all requests from localStorage
export const getAllRequests = (): UserRequest[] => {
  if (typeof window === 'undefined') return [];
  const requestsJson = localStorage.getItem(REQUESTS_KEY);
  return requestsJson ? JSON.parse(requestsJson) : [];
};

// Function to get a single request by ID
export const getRequestById = (id: string): UserRequest | null => {
  const requests = getAllRequests();
  return requests.find(req => req.id === id) || null;
};

// Function to save a new request
export const saveRequest = (newRequest: Omit<UserRequest, 'studentId' | 'studentName' | 'status' | 'createdAt' | 'updatedAt'> & { studentId: string; studentName: string; status: 'Pending'; createdAt: string; updatedAt: string; }) => {
  const requests = getAllRequests();
  requests.push(newRequest as UserRequest);
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
};

// Function to update an existing request
export const updateRequest = (updatedRequest: UserRequest) => {
  let requests = getAllRequests();
  requests = requests.map(req => (req.id === updatedRequest.id ? updatedRequest : req));
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
};


// === Verification Log Functions ===

// Function to get all verification logs
export const getVerificationLogs = (): VerificationLog[] => {
    if (typeof window === 'undefined') return [];
    const logsJson = localStorage.getItem(VERIFICATION_LOG_KEY);
    return logsJson ? JSON.parse(logsJson) : [];
}

// Function to save a new verification log
export const saveVerificationLog = (log: VerificationLog) => {
    const logs = getVerificationLogs();
    logs.unshift(log); // Add to the beginning
    localStorage.setItem(VERIFICATION_LOG_KEY, JSON.stringify(logs));
}
