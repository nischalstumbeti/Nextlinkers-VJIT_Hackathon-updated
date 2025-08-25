
import type { UserRequest, VerificationLog, User, NotificationItem, Student, Staff, LoginHistoryEntry, Incident, FeedbackSurvey, FeedbackSubmission } from './data';

const REQUESTS_KEY = 'netlink_requests';
const VERIFICATION_LOG_KEY = 'netlink_verification_log';
const USERS_KEY = 'netlink_users';
const NOTIFICATIONS_KEY = 'netlink_notifications';
const STUDENTS_KEY = 'netlink_students';
const STAFF_KEY = 'netlink_staff';
const LOGIN_HISTORY_KEY = 'netlink_login_history';
const INCIDENTS_KEY = 'reportedIncidents';
const FEEDBACK_SURVEYS_KEY = 'netlink_feedback_surveys';
const FEEDBACK_SUBMISSIONS_KEY = 'netlink_feedback_submissions';


// === Feedback Functions ===

const initializeDefaultSurveys = () => {
    const defaultSurveys: FeedbackSurvey[] = [
        {
            id: 'course-feedback-2024',
            title: 'Course Feedback - Fall 2024',
            description: 'Please provide your feedback on the courses you have taken this semester.',
            questions: [
                { id: 'q1', text: 'How would you rate the overall quality of the course content?', type: 'rating' },
                { id: 'q2', text: 'Was the instructor effective in teaching the material?', type: 'rating' },
                { id: 'q3', text: 'What aspects of the course did you find most valuable?', type: 'text' },
                { id: 'q4', text: 'What suggestions do you have for improving this course?', type: 'text' },
            ],
        },
        {
            id: 'infra-feedback-2024',
            title: 'Campus Infrastructure Feedback',
            description: 'Let us know your thoughts on the campus facilities and infrastructure.',
            questions: [
                { id: 'i1', text: 'Rate the cleanliness of the campus.', type: 'rating' },
                { id: 'i2', text: 'How would you rate the classroom facilities (desks, projectors, etc.)?', type: 'rating' },
                { id: 'i3', text: 'How satisfied are you with the library resources?', type: 'rating' },
                { id: 'i4', text: 'Are there any specific infrastructure areas that need improvement?', type: 'text' },
                { id: 'i5', text: 'Which facility do you use the most?', type: 'select', options: ['Library', 'Sports Complex', 'Cafeteria', 'Labs'] },
            ],
        },
    ];
    localStorage.setItem(FEEDBACK_SURVEYS_KEY, JSON.stringify(defaultSurveys));
    localStorage.setItem('surveys_initialized', 'true');
    return defaultSurveys;
};

export const getFeedbackSurveys = (): FeedbackSurvey[] => {
    if (typeof window === 'undefined') return [];
    let surveysJson = localStorage.getItem(FEEDBACK_SURVEYS_KEY);
    if (!surveysJson && !localStorage.getItem('surveys_initialized')) {
        return initializeDefaultSurveys();
    }
    return surveysJson ? JSON.parse(surveysJson) : [];
};

export const getSurveyById = (id: string): FeedbackSurvey | null => {
    const surveys = getFeedbackSurveys();
    return surveys.find(s => s.id === id) || null;
};

export const saveFeedbackSubmission = (submission: FeedbackSubmission) => {
    if (typeof window === 'undefined') return;
    const submissions = getAllFeedbackSubmissions();
    submissions.push(submission);
    localStorage.setItem(FEEDBACK_SUBMISSIONS_KEY, JSON.stringify(submissions));
};

export const getAllFeedbackSubmissions = (): FeedbackSubmission[] => {
    if (typeof window === 'undefined') return [];
    const submissionsJson = localStorage.getItem(FEEDBACK_SUBMISSIONS_KEY);
    return submissionsJson ? JSON.parse(submissionsJson) : [];
};

export const getSubmissionsByUserId = (userId: string): FeedbackSubmission[] => {
    if (typeof window === 'undefined') return [];
    const allSubmissions = getAllFeedbackSubmissions();
    return allSubmissions.filter(sub => sub.userId === userId);
};


// === Incident Functions ===

export const getAllIncidents = (): { [key: string]: Incident } => {
    if (typeof window === 'undefined') return {};
    const incidentsJson = localStorage.getItem(INCIDENTS_KEY);
    return incidentsJson ? JSON.parse(incidentsJson) : {};
};

export const getIncidentById = (id: string): Incident | null => {
    const allIncidents = getAllIncidents();
    // This needs to search by incidentId, not the key (which is logId)
    const incident = Object.values(allIncidents).find(inc => inc.incidentId === id);
    return incident || null;
};


// === User Functions ===

// Function to get all users from localStorage
export const getAllUsers = (): User[] => {
    if (typeof window === 'undefined') return [];
    const usersJson = localStorage.getItem(USERS_KEY);
    return usersJson ? JSON.parse(usersJson) : [];
}

// Function to get a single user by email
export const getUserByEmail = (email: string): User | null => {
    const users = getAllUsers();
    return users.find(u => u.email === email) || null;
}

// Function to save a user (create or update)
export const saveUser = (user: User) => {
    let users = getAllUsers();
    const existingUserIndex = users.findIndex(u => u.email === user.email);

    if (existingUserIndex > -1) {
        // Update existing user
        const existingUser = users[existingUserIndex];
        users[existingUserIndex] = { ...existingUser, ...user };
    } else {
        // Add new user
        users.push(user);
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


// === Notification Functions ===

// Function to get all notifications
export const getAllNotifications = (): NotificationItem[] => {
    if (typeof window === 'undefined') return [];
    const notificationsJson = localStorage.getItem(NOTIFICATIONS_KEY);
    return notificationsJson ? JSON.parse(notificationsJson) : [];
}

// Function to save a new notification
export const saveNotification = (notification: Omit<NotificationItem, 'id' | 'timestamp' | 'read' | 'type'>) => {
    const notifications = getAllNotifications();
    const newNotification: NotificationItem = {
        ...notification,
        id: `NOTIF-${Date.now()}`,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'general', // Default type
    };
    notifications.unshift(newNotification); // Add new notifications to the top
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
}

// Function to get notifications for a specific user
export const getNotificationsForUser = (userEmail: string): NotificationItem[] => {
    const allNotifications = getAllNotifications();
    const user = getUserByEmail(userEmail);
    if (!user) return [];

    return allNotifications.filter(notif => {
        // Direct message to user
        if (notif.targetUser === userEmail) return true;
        // Message to all users
        if (!notif.targetRole && !notif.targetBatch && !notif.targetDepartment && !notif.targetSection && !notif.targetUser) return true;
        // Message to role
        if (notif.targetRole && notif.targetRole === user.role) return true;
        
        // Add more complex logic for batch, department etc. if user profiles are extended
        if (user.role === 'student') {
             if (notif.targetBatch && notif.targetBatch === user.batch) return true;
             if (notif.targetSection && notif.targetSection === user.section) return true;
             if (notif.targetDepartment && notif.targetDepartment === user.department) return true;
        }

        return false;
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

// === Student and Staff Onboarding Data Functions ===

// Function to get all students
export const getAllStudents = (): Student[] => {
    if (typeof window === 'undefined') return [];
    const studentsJson = localStorage.getItem(STUDENTS_KEY);
    return studentsJson ? JSON.parse(studentsJson) : [];
};

// Function to save a new student
export const saveStudent = (newStudent: Omit<Student, 'photoUrl'> & { photoUrl?: string }) => {
  const students = getAllStudents();
  students.push(newStudent as Student);
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
};

// Function to get all staff
export const getAllStaff = (): Staff[] => {
    if (typeof window === 'undefined') return [];
    const staffJson = localStorage.getItem(STAFF_KEY);
    return staffJson ? JSON.parse(staffJson) : [];
};

// Function to save a new staff member
export const saveStaff = (newStaff: Omit<Staff, 'photoUrl'> & { photoUrl?: string }) => {
  const staff = getAllStaff();
  staff.push(newStaff as Staff);
  localStorage.setItem(STAFF_KEY, JSON.stringify(staff));
};


// === Login History Functions ===

// Function to get all login history
export const getLoginHistory = (): LoginHistoryEntry[] => {
    if (typeof window === 'undefined') return [];
    const historyJson = localStorage.getItem(LOGIN_HISTORY_KEY);
    return historyJson ? JSON.parse(historyJson) : [];
};

// Function to save a new login history entry
export const saveLoginHistory = (entry: Omit<LoginHistoryEntry, 'id'| 'time'>) => {
    const history = getLoginHistory();
    const newEntry: LoginHistoryEntry = {
        ...entry,
        id: `LOG-${Date.now().toString().slice(-6)}`,
        time: new Date().toLocaleString(),
    };
    history.unshift(newEntry);
    localStorage.setItem(LOGIN_HISTORY_KEY, JSON.stringify(history));
};
