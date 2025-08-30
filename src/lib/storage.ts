

import type { UserRequest, VerificationLog, User, NotificationItem, Student, Staff, LoginHistoryEntry, Incident, FeedbackSurvey, FeedbackSubmission, BrandingSettings, EmailSettings, Role, PublicNotification, GrievanceType, GrievanceSubmission, Versioned, StudentProfile, StaffProfile, FaqItem } from './data';
import type { Workflow } from '@/app/developer/workflow-configurator';
import { roleDetails } from '@/components/user-nav';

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
const FACULTY_MAPPING_KEY = 'netlink_faculty_mapping';
const BRANDING_KEY = 'netlink_branding';
const EMAIL_SETTINGS_KEY = 'netlink_email_settings';
const PUBLIC_NOTIFICATIONS_KEY = 'netlink_public_notifications';
const GRIEVANCE_TYPES_KEY = 'netlink_grievance_types';
const GRIEVANCE_SUBMISSIONS_KEY = 'netlink_grievance_submissions';
const WORKFLOWS_KEY = 'appWorkflows';
const FAQ_KB_KEY = 'netlink_faq_kb';


// Super-simple proof-of-concept encryption.
// In a real application, this would be a major security risk.
// A proper implementation would use a robust library like CryptoJS
// and would manage keys securely, likely involving a backend service.
const ENCRYPTION_KEY = 'SECRET_PROTOTYPE_KEY';

const encrypt = (text: string): string => {
  try {
    if (typeof btoa === 'undefined') {
      // Basic implementation for Node.js environment (server-side)
      return Buffer.from(text).toString('base64');
    }
    // Browser environment
    return btoa(text);
  } catch (e) {
    console.error("Encryption failed", e);
    return text; // Fallback to plain text
  }
};

const decrypt = (encryptedText: string): string => {
  try {
    if (typeof atob === 'undefined') {
       // Basic implementation for Node.js environment (server-side)
      return Buffer.from(encryptedText, 'base64').toString('utf8');
    }
    // Browser environment
    return atob(encryptedText);
  } catch (e) {
    // This handles legacy unencrypted data.
    return encryptedText;
  }
};


// === Generic Storage Functions ===
const getItem = <T>(key: string, defaultValue: T): T => {
    if (typeof window === 'undefined') return defaultValue;
    const storedValue = localStorage.getItem(key);
    if (!storedValue) return defaultValue;
    
    try {
        const decryptedValue = decrypt(storedValue);
        // Added check to prevent parsing "undefined" or null
        if (decryptedValue === "undefined" || decryptedValue === null) {
            return defaultValue;
        }
        return JSON.parse(decryptedValue);
    } catch (e) {
        try {
            // This is the fallback for handling legacy unencrypted data.
            return JSON.parse(storedValue);
        } catch (jsonError) {
             console.error(`Failed to parse stored value for key "${key}"`, jsonError);
             return defaultValue;
        }
    }
};

const setItem = <T>(key: string, value: T) => {
    if (typeof window === 'undefined') return;
    try {
        const stringifiedValue = JSON.stringify(value);
        const encryptedValue = encrypt(stringifiedValue);
        localStorage.setItem(key, encryptedValue);
    } catch (e) {
        console.error(`Failed to encrypt and set item for key "${key}"`, e);
    }
};

// === FAQ Knowledge Base Functions ===
const initializeDefaultFaq = (): FaqItem[] => {
    const defaultFaq: FaqItem[] = [
        {
            id: 'faq-1',
            question: "How do I log in?",
            keywords: ["login", "log in", "signin", "sign in"],
            answer: "On the login page, you can select your user profile from the dropdown list. This is a simplified login for this prototype version of the application. In a real application, you would use a username and password."
        },
        {
            id: 'faq-2',
            question: "How do I submit a service request?",
            keywords: ["request", "submit", "apply", "leave", "bonafide"],
            answer: "After logging in, go to 'Service Requests' > 'New Request'. Fill out the form for the type of request you need (like leave, bonafide certificates, etc.). You can even use an AI assistant to help you proofread it before submitting."
        },
        {
            id: 'faq-3',
            question: "How can I track my request status?",
            keywords: ["track", "status"],
            answer: "You can track the status of your submissions by navigating to 'Service Requests' > 'My Requests' after you log in."
        },
        {
            id: 'faq-4',
            question: "How can I report a security incident?",
            keywords: ["security", "history", "unauthorized", "incident"],
            answer: "You can view your recent login activity on the 'Login History' page. If you see a login attempt you don't recognize, you can click the 'Investigate' button and then 'Report this Log' to create a security incident."
        },
        {
            id: 'faq-5',
            question: "Where can I change my password?",
            keywords: ["password", "reset"],
            answer: "You can change your password by logging in and going to the 'Profile' page. You'll find a 'Change Password' button there."
        },
        {
            id: 'faq-6',
            question: "Who do I contact for help?",
            keywords: ["support", "contact", "help"],
            answer: "For technical support with the NetLink portal, please email support@netlink.edu."
        }
    ];
    setItem(FAQ_KB_KEY, defaultFaq);
    localStorage.setItem('faq_initialized', 'true');
    return defaultFaq;
};

export const getFaqKnowledgeBase = (): FaqItem[] => {
    if (typeof window === 'undefined') return [];
    let faq = getItem<FaqItem[]>(FAQ_KB_KEY, []);
    if (faq.length === 0 && !localStorage.getItem('faq_initialized')) {
        return initializeDefaultFaq();
    }
    return faq;
};

export const saveFaqKnowledgeBase = (faq: FaqItem[]) => {
    setItem(FAQ_KB_KEY, faq);
};


// === Workflow Functions ===
export const getWorkflows = (): Workflow[] => {
    const initialWorkflows: Workflow[] = [
        { id: 'leave', title: "Leave Request Workflow", steps: ['Faculty Advisor', 'Head of Department', 'Admin'], sla: 5 },
        { id: 'medical', title: "Medical Claim Workflow", steps: ['Admin', 'Accounts Department'], sla: 3 },
        { id: 'on-duty', title: "On-Duty Request Workflow", steps: ['Faculty Advisor', 'HOD'], sla: 2 },
        { id: 'bonafide', title: "Bonafide Certificate Workflow", steps: ['Certification Officer'], sla: 7 },
        { id: 'grievance', title: "Grievance Redressal Workflow", steps: ['Faculty Advisor', 'HOD', 'Dean'], sla: 14 },
        { id: 'other', title: "Other Request Workflow", steps: ['Admin'], sla: 7 }
    ];
    return getItem<Workflow[]>(WORKFLOWS_KEY, initialWorkflows);
};


// === Grievance Functions ===
const initializeDefaultGrievanceTypes = (): GrievanceType[] => {
    const defaultTypes: GrievanceType[] = [
        {
            id: 'service_request_issue',
            name: 'Issue with a Service Request',
            severity: 'medium',
            fields: [
                { id: 'service_request_id', label: 'Reference Service Request ID', type: 'service_request_picker', required: true, options: [] },
                { id: 'issue_description', label: 'Description of Issue', type: 'textarea', required: true, options: [] }
            ]
        },
        {
            id: 'faculty_complaint',
            name: 'Complaint about a Faculty Member',
            severity: 'high',
            fields: [
                { id: 'faculty_name', label: 'Name of Faculty Member', type: 'text', required: true, options: [] },
                { id: 'complaint_details', label: 'Detailed Complaint', type: 'textarea', required: true, options: [] }
            ]
        },
        {
            id: 'miscellaneous',
            name: 'Miscellaneous',
            severity: 'high',
            fields: [
                 { id: 'grievance_details', label: 'Detailed Grievance Description', type: 'textarea', required: true, options: [] }
            ]
        }
    ];
    setItem(GRIEVANCE_TYPES_KEY, defaultTypes);
    localStorage.setItem('grievance_types_initialized', 'true');
    return defaultTypes;
}

export const getGrievanceTypes = (): GrievanceType[] => {
    if (typeof window === 'undefined') return [];
    let types = getItem<GrievanceType[]>(GRIEVANCE_TYPES_KEY, []);
    if (types.length === 0 && !localStorage.getItem('grievance_types_initialized')) {
        return initializeDefaultGrievanceTypes();
    }
    return types;
}

export const saveGrievanceTypes = (types: GrievanceType[]) => {
    setItem(GRIEVANCE_TYPES_KEY, types);
};

export const saveGrievance = (submission: GrievanceSubmission) => {
    const submissions = getItem<GrievanceSubmission[]>(GRIEVANCE_SUBMISSIONS_KEY, []);
    submissions.push(submission);
    setItem(GRIEVANCE_SUBMISSIONS_KEY, submissions);
};

export const getAllGrievances = (): GrievanceSubmission[] => {
    return getItem<GrievanceSubmission[]>(GRIEVANCE_SUBMISSIONS_KEY, []);
};


// === Public Notification Functions ===

export const getPublicNotifications = (): PublicNotification[] => {
    const notifications = getItem<PublicNotification[]>(PUBLIC_NOTIFICATIONS_KEY, []);
    return notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const savePublicNotification = (notification: Omit<PublicNotification, 'id' | 'createdAt'>) => {
    const notifications = getPublicNotifications();
    const newNotification: PublicNotification = {
        ...notification,
        id: `PUB-${Date.now()}`,
        createdAt: new Date().toISOString(),
    };
    notifications.unshift(newNotification);
    setItem(PUBLIC_NOTIFICATIONS_KEY, notifications);
};

export const deletePublicNotification = (id: string) => {
    let notifications = getPublicNotifications();
    notifications = notifications.filter(n => n.id !== id);
    setItem(PUBLIC_NOTIFICATIONS_KEY, notifications);
};


// === User Functions ===

const initializeDefaultUsers = (): User[] => {
    const developerRole: Role = 'developer';
    const adminRole: Role = 'admin';
    const certOfficerRole: Role = 'certification_officer';
    const devDetails = roleDetails[developerRole];
    const adminDetails = roleDetails[adminRole];
    const certDetails = roleDetails[certOfficerRole];
    
    const defaultUsers: User[] = [
      {
        name: devDetails.name,
        userId: devDetails.email,
        email: devDetails.email,
        password: "123",
        role: developerRole,
        defaultRole: developerRole,
        allowedRoles: Object.keys(roleDetails) as Role[]
      },
       {
        name: adminDetails.name,
        userId: adminDetails.email,
        email: adminDetails.email,
        password: "123",
        role: adminRole,
        defaultRole: adminRole,
        allowedRoles: [adminRole, 'student', 'faculty']
      },
      {
        name: certDetails.name,
        userId: certDetails.email,
        email: certDetails.email,
        password: "123",
        role: certOfficerRole,
        defaultRole: certOfficerRole,
        allowedRoles: [certOfficerRole]
      }
    ];

    defaultUsers.forEach(user => saveUser(user)); // Use saveUser to ensure profiles are created

    localStorage.setItem('users_initialized_v17', 'true');
    return getAllUsers();
};

export const getAllUsers = (): User[] => {
    if (typeof window === 'undefined') return [];
    let users = getItem<User[]>(USERS_KEY, []);
    if (users.length === 0 && !localStorage.getItem('users_initialized_v17')) {
        users = initializeDefaultUsers();
    }
    return users;
};

export const getUserById = (userId: string): User | null => {
    const users = getAllUsers();
    return users.find(u => u && u.userId && u.userId.toLowerCase() === userId.toLowerCase()) || null;
}

export const getUserByEmail = (email: string): User | null => {
    const users = getAllUsers();
    return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
};

export const saveUser = (userToSave: User) => {
    let users = getItem<User[]>(USERS_KEY, []);
    const existingUserIndex = users.findIndex(u => u.email === userToSave.email);

    if (existingUserIndex > -1) {
        const existingUser = users[existingUserIndex];
        const { versions: _versions, ...dataToVersion } = existingUser;

        const newVersion = {
            timestamp: new Date().toISOString(),
            data: dataToVersion,
        };
        const updatedVersions = [newVersion];
        
        users[existingUserIndex] = { ...userToSave, versions: updatedVersions };
    } else {
        users.push({ ...userToSave, versions: [] });
    }

    setItem(USERS_KEY, users);

    // If the user is a staff member (not a student) and doesn't have a staff profile, create a default one.
    if (userToSave.role !== 'student' && !getStaffByEmail(userToSave.email)) {
        const defaultStaffProfile: Staff = {
            email: userToSave.email,
            current: {
                name: userToSave.name,
                empCode: `EMP-${Date.now().toString().slice(-4)}`,
                designation: userToSave.role.replace(/_/g, ' '),
                department: userToSave.department || 'general',
                school: 'NetLink University',
                accommodation: 'outside',
                dob: new Date().toISOString().split('T')[0],
                phone: '0000000000',
                gender: 'other',
            },
            versions: [],
        };
        saveStaff(defaultStaffProfile);
    }
};


export const deleteUser = (email: string) => {
    let users = getAllUsers();
    users = users.filter(u => u.email !== email);
    setItem(USERS_KEY, users);

    // Also remove from student/staff lists if they exist there
    let students = getAllStudents();
    students = students.filter(s => s.email !== email);
    setItem(STUDENTS_KEY, students);

    let staff = getAllStaff();
    staff = staff.filter(s => s.email !== email);
    setItem(STAFF_KEY, staff);
};


// === Email Settings Functions ===
export const getEmailSettings = (): EmailSettings => {
    return getItem<EmailSettings>(EMAIL_SETTINGS_KEY, {
        serviceType: 'app_password',
        email: 'your-email@gmail.com',
        passcode: '',
        smtpServer: 'smtp.gmail.com',
        smtpPort: 587,
        encryption: 'starttls',
    });
};

export const saveEmailSettings = (settings: EmailSettings) => {
    setItem(EMAIL_SETTINGS_KEY, settings);
};


// === Branding Functions ===
export const getBranding = (): BrandingSettings => {
    return getItem<BrandingSettings>(BRANDING_KEY, {
        name: 'NetLink',
        headerText: 'NetLink University',
        headerImageUrl: '',
        footerText: `© ${new Date().getFullYear()} NetLink University. All Rights Reserved.`,
    });
};

export const saveBranding = (settings: BrandingSettings) => {
    setItem(BRANDING_KEY, settings);
};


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
    setItem(FEEDBACK_SURVEYS_KEY, defaultSurveys);
    localStorage.setItem('surveys_initialized', 'true');
    return defaultSurveys;
};

export const getFeedbackSurveys = (): FeedbackSurvey[] => {
    if (typeof window === 'undefined') return [];
    let surveys = getItem<FeedbackSurvey[]>(FEEDBACK_SURVEYS_KEY, []);
    if (surveys.length === 0 && !localStorage.getItem('surveys_initialized')) {
        return initializeDefaultSurveys();
    }
    return surveys;
};

export const saveFeedbackSurvey = (surveyToSave: FeedbackSurvey) => {
    const surveys = getFeedbackSurveys();
    const existingIndex = surveys.findIndex(s => s.id === surveyToSave.id);
    if (existingIndex > -1) {
        surveys[existingIndex] = surveyToSave;
    } else {
        surveys.push(surveyToSave);
    }
    setItem(FEEDBACK_SURVEYS_KEY, surveys);
};


export const getSurveyById = (id: string): FeedbackSurvey | null => {
    const surveys = getFeedbackSurveys();
    return surveys.find(s => s.id === id) || null;
};

export const saveFeedbackSubmission = (submission: FeedbackSubmission) => {
    const submissions = getAllFeedbackSubmissions();
    submissions.push(submission);
    setItem(FEEDBACK_SUBMISSIONS_KEY, submissions);
};

export const getAllFeedbackSubmissions = (): FeedbackSubmission[] => {
    return getItem<FeedbackSubmission[]>(FEEDBACK_SUBMISSIONS_KEY, []);
};

export const getSubmissionsByUserId = (userId: string): FeedbackSubmission[] => {
    const allSubmissions = getAllFeedbackSubmissions();
    return allSubmissions.filter(sub => sub.userId === userId);
};


// === Incident Functions ===

export const getAllIncidents = (): { [key: string]: Incident } => {
    return getItem<{ [key: string]: Incident }>(INCIDENTS_KEY, {});
};

export const getIncidentById = (id: string): Incident | null => {
    const allIncidents = getAllIncidents();
    const incident = Object.values(allIncidents).find(inc => inc.incidentId === id);
    return incident || null;
};

// === Login History Functions ===

export const getLoginHistory = (): LoginHistoryEntry[] => {
    const history = getItem<LoginHistoryEntry[]>(LOGIN_HISTORY_KEY, []);
    return history.sort((a,b) => new Date(b.time).getTime() - new Date(a.time).getTime());
};

export const saveLoginHistory = (entry: Omit<LoginHistoryEntry, 'id'| 'time'>) => {
    const history = getLoginHistory();
    const newEntry: LoginHistoryEntry = {
        ...entry,
        id: `LOG-${Date.now().toString().slice(-6)}`,
        time: new Date().toLocaleString(),
    };
    history.unshift(newEntry);
    setItem(LOGIN_HISTORY_KEY, history);
};


// === Request Functions ===

export const getAllRequests = (): UserRequest[] => {
  return getItem<UserRequest[]>(REQUESTS_KEY, []);
};

export const getUserRequests = (userEmail: string): UserRequest[] => {
    const allRequests = getAllRequests();
    return allRequests.filter(req => req.studentId === userEmail);
}

export const getCertificateRequests = (): UserRequest[] => {
    const allRequests = getAllRequests();
    return allRequests.filter(req => req.requestType === 'bonafide');
};


export const getRequestById = (id: string): UserRequest | null => {
  const requests = getAllRequests();
  return requests.find(req => req.id === id) || null;
};

export const saveRequest = (newRequest: UserRequest) => {
  const requests = getAllRequests();
  requests.unshift(newRequest);
  setItem(REQUESTS_KEY, requests);
};

export const updateRequest = (updatedRequest: UserRequest) => {
  let requests = getAllRequests();
  requests = requests.map(req => (req.id === updatedRequest.id ? updatedRequest : req));
  setItem(REQUESTS_KEY, requests);
};


// === Verification Log Functions ===

export const getVerificationLogs = (): VerificationLog[] => {
    return getItem<VerificationLog[]>(VERIFICATION_LOG_KEY, []);
}

export const saveVerificationLog = (log: VerificationLog) => {
    const logs = getVerificationLogs();
    logs.unshift(log); // Add to the beginning
    setItem(VERIFICATION_LOG_KEY, logs);
}


// === Notification Functions ===

export const getAllNotifications = (): NotificationItem[] => {
    return getItem<NotificationItem[]>(NOTIFICATIONS_KEY, []);
}

export const saveNotification = (notification: Omit<NotificationItem, 'id' | 'timestamp' | 'read' | 'type'> & {type?: NotificationItem['type']}) => {
    const notifications = getAllNotifications();
    const newNotification: NotificationItem = {
        id: `NOTIF-${Date.now()}`,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'general', // Default type
        ...notification,
    };
    notifications.unshift(newNotification); // Add new notifications to the top
    setItem(NOTIFICATIONS_KEY, notifications);
}

export const saveNotifications = (notificationsToSave: (Omit<NotificationItem, 'id' | 'timestamp' | 'read' | 'type'> & {type?: NotificationItem['type']})[]) => {
    const existingNotifications = getAllNotifications();
    const newNotifications: NotificationItem[] = notificationsToSave.map(n => ({
        id: `NOTIF-${Date.now()}-${Math.random()}`,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'general',
        ...n,
    }));
    const allNotifications = [...newNotifications, ...existingNotifications];
    setItem(NOTIFICATIONS_KEY, allNotifications);
};

export const getNotificationsForUser = (userEmail: string): NotificationItem[] => {
    const allNotifications = getAllNotifications();
    const user = getUserByEmail(userEmail);
    if (!user) return [];

    return allNotifications.filter(notif => {
        if (notif.targetUser === userEmail) return true;
        if (!notif.targetRole && !notif.targetBatch && !notif.targetDepartment && !notif.targetSection && !notif.targetUser) return true;
        if (notif.targetRole && notif.targetRole === user.role) return true;
        
        if (user.role === 'student' && user.batch && user.section && user.department) {
             if (notif.targetBatch && notif.targetBatch === user.batch) return true;
             if (notif.targetSection && notif.targetSection === user.section) return true;
             if (notif.targetDepartment && notif.targetDepartment === user.department) return true;
        }

        return false;
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const markNotificationAsRead = (notificationId: string) => {
    let notifications = getAllNotifications();
    const index = notifications.findIndex(n => n.id === notificationId);
    if (index > -1) {
        notifications[index].read = true;
        setItem(NOTIFICATIONS_KEY, notifications);
    }
};


// === Student and Staff Onboarding Data Functions ===

export const getAllStudents = (): Student[] => {
    return getItem<Student[]>(STUDENTS_KEY, []);
};

export const getStudentByEmail = (email: string): Student | null => {
    const students = getAllStudents();
    return students.find(s => s.email.toLowerCase() === email.toLowerCase()) || null;
}

export const saveStudent = (studentToSave: Student) => {
    const students = getAllStudents();
    const existingIndex = students.findIndex(s => s.email === studentToSave.email);
    
    if (existingIndex > -1) {
        const existingStudent = students[existingIndex];
        // Create a new version entry from the *current* state before updating
        const newVersion = {
            timestamp: new Date().toISOString(),
            data: { ...existingStudent.current }
        };
        // Ensure versions array exists and add the new version, keeping only the most recent one
        const updatedVersions = [newVersion];
        
        students[existingIndex] = { ...studentToSave, versions: updatedVersions };
    } else {
        students.push(studentToSave);
    }
    setItem(STUDENTS_KEY, students);
};

export const getAllStaff = (): Staff[] => {
    return getItem<Staff[]>(STAFF_KEY, []);
};

export const getStaffByEmail = (email: string): Staff | null => {
    const staff = getAllStaff();
    return staff.find(s => s.email.toLowerCase() === email.toLowerCase()) || null;
};

export const saveStaff = (staffToSave: Staff) => {
    const staffList = getAllStaff();
    const existingIndex = staffList.findIndex(s => s.email === staffToSave.email);

    if (existingIndex > -1) {
        const existingStaff = staffList[existingIndex];
         // Create a new version entry from the *current* state before updating
        const newVersion = {
            timestamp: new Date().toISOString(),
            data: { ...existingStaff.current }
        };
        // Ensure versions array exists and add the new version, keeping only the most recent one
        const updatedVersions = [newVersion];
        
        staffList[existingIndex] = { ...staffToSave, versions: updatedVersions };
    } else {
        staffList.push(staffToSave);
    }
    setItem(STAFF_KEY, staffList);
};

// === Faculty Mapping Functions ===
export interface FacultyMapping {
    [key: string]: { // key is `dept-section`, e.g., 'cse-A1'
        facultyId: string; // email of faculty
    }
}

export const getFacultyMappings = (): FacultyMapping => {
    return getItem<FacultyMapping>(FACULTY_MAPPING_KEY, {});
};

export const saveFacultyMappings = (mappings: FacultyMapping) => {
    setItem(FACULTY_MAPPING_KEY, mappings);
};
